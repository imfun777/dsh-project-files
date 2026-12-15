/**
 * Host half of Project files.
 *
 * The browser reaches owner-only operations through a dedicated Connection
 * RPC channel:
 *
 * - `list` reads the workspace registry, the session persistence catalog, and
 *   the per-session projection-cache filesystem layout.
 * - `delete` removes one project's DSH data: workspace registration, its
 *   accounted session logs, session cache files, and empty project log
 *   directories. The user's project folder is removed only when
 *   `deleteDirectory` is true and the exact path was confirmed; that is the
 *   last step. Its traversal deletes only entries currently inside that
 *   folder and never follows symbolic links or junctions, so files moved out
 *   beforehand are untouched.
 * - `delete-session` removes one session from its workspace accounts, drops
 *   its archive/pin references, and deletes that session's log directory and
 *   projection-cache record. It never deletes the project folder or other
 *   sessions.
 *
 * DSH has no session-deletion or cache-eviction API, so this plugin performs
 * the filesystem cleanup itself under strict path checks. Workspace changes
 * go through the official workspace registry; archive and pin references are
 * removed through its public methods. File cleanup starts only after every
 * target session has no live session or reported background activity.
 *
 * @module dsh-project-files
 */
import { promises as fs } from 'node:fs'
import path from 'node:path'
import os from 'node:os'

/** Cordis plugin name. */
export const name = 'project-files'

/** Required Host services. */
export const inject = ['connection', 'workspaceRegistry', 'sessionPersistence', 'sessions']

const CHANNEL = '/dsh-project-files'
const SAFE_SESSION_ID = /^[A-Za-z0-9_-]+$/
const FS_RETRY_LIMIT = 5
const FS_RETRY_DELAY_MS = 100
const RETRYABLE_FS_ERRORS = new Set(['EBUSY', 'ENOTEMPTY', 'EPERM', 'EMFILE', 'ENFILE', 'EAGAIN'])

class ProjectFilesError extends Error {
  /**
   * @param {string} code - stable error code the browser maps to localized copy.
   * @param {string} message - diagnostic message.
   * @param {Record<string, unknown>} [details] - structured context.
   */
  constructor(code, message, details = {}) {
    super(message)
    this.name = 'ProjectFilesError'
    this.code = code
    this.details = details
  }
}

/** @param {unknown} value */
function success(value) {
  return { ok: true, value }
}

/** @param {{ code?: string, message?: string, details?: Record<string, unknown> }} error */
function failure(error) {
  return {
    ok: false,
    error: {
      code: error.code ?? 'project-files/internal',
      message: error.message ?? 'Project files operation failed.',
      details: error.details ?? {},
    },
  }
}

/**
 * Register this plugin with the Host. The RPC channel is an effect, so
 * disabling the bundle unregisters the route immediately.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 */
export function apply(ctx) {
  ctx.effect(
    () => ctx.connection.rpc.handle(
      CHANNEL,
      (endpoint, payload, signal, peer) => dispatch(ctx, endpoint, payload, signal, peer),
    ),
    'project-files: authenticated RPC channel',
  )
}

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {string} endpoint
 * @param {unknown} payload
 * @param {AbortSignal | undefined} signal
 * @param {{ principal?: { kind?: string } } | undefined} peer
 */
async function dispatch(ctx, endpoint, payload, signal, peer) {
  // The channel itself requires an authenticated Peer. Destructive project
  // and session cleanup is additionally restricted to the owner's browser.
  if (peer?.principal?.kind !== 'owner') {
    return failure({
      code: 'project-files/forbidden',
      message: 'Project files can only be managed by the Host owner.',
    })
  }

  try {
    if (endpoint === 'list') return success(await listProjects(ctx, signal))
    if (endpoint === 'delete') return success(await deleteProject(ctx, payload, signal))
    if (endpoint === 'delete-session') return success(await deleteSession(ctx, payload, signal))
    throw new ProjectFilesError('project-files/not-found', `Unknown project-files endpoint: ${endpoint}`)
  } catch (error) {
    if (error instanceof ProjectFilesError) return failure(error)
    if (signal?.aborted) {
      return failure({ code: 'project-files/cancelled', message: 'The operation was cancelled.' })
    }
    ctx.logger?.error?.('[project-files] unexpected failure:', error)
    return failure({
      code: 'project-files/internal',
      message: error instanceof Error ? error.message : String(error),
    })
  }
}

/**
 * Project and session projection, including every file path this plugin knows
 * how to clean. A project owns exactly the session ids in its workspace
 * account; other stored or live sessions appear in the global session list
 * as ungrouped, matching DSH's workspace grouping.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {AbortSignal | undefined} signal
 */
async function listProjects(ctx, signal) {
  const snapshots = await ctx.sessionPersistence.list(signal === undefined ? {} : { signal })
  const snapshotById = new Map(snapshots.map(snapshot => [String(snapshot.header.id), snapshot]))
  const liveSessions = ctx.sessions.list()
  const liveById = new Map(liveSessions.map(session => [String(session.id), session]))
  const workspaces = ctx.workspaceRegistry.list()

  const workspaceByMember = new Map()
  for (const workspace of workspaces) {
    for (const id of workspace.sessionIds) {
      const key = String(id)
      if (!workspaceByMember.has(key)) workspaceByMember.set(key, workspace)
    }
  }

  const sessionIds = new Set([
    ...snapshotById.keys(),
    ...liveById.keys(),
    ...workspaceByMember.keys(),
  ])
  const titleById = await readSessionTitles(ctx, [...sessionIds], signal)
  const allSessions = []
  for (const sessionId of sessionIds) {
    if (signal?.aborted) {
      throw new ProjectFilesError('project-files/cancelled', 'The operation was cancelled.')
    }
    allSessions.push(await sessionView(
      ctx,
      sessionId,
      snapshotById.get(sessionId),
      liveById.get(sessionId),
      workspaceByMember.get(sessionId),
      titleById.get(sessionId) ?? null,
    ))
  }
  allSessions.sort(compareSessions)

  const projects = []
  for (const workspace of workspaces) {
    if (signal?.aborted) {
      throw new ProjectFilesError('project-files/cancelled', 'The operation was cancelled.')
    }

    const projectId = String(workspace.id)
    const projectSessions = allSessions.filter(session => session.projectId === projectId)
    const logDirectories = new Set()
    let logBytes = 0
    let cacheBytes = 0
    for (const session of projectSessions) {
      logBytes += session.logBytes
      cacheBytes += session.cacheBytes
      if (session.sessionDirectory !== null) logDirectories.add(path.dirname(session.sessionDirectory))
    }

    let status = 'ok'
    try {
      status = await workspace.status()
    } catch {
      status = 'missing-dir'
    }

    projects.push({
      id: projectId,
      title: workspace.title,
      path: workspace.path,
      createdAt: workspace.createdAt,
      updatedAt: workspace.updatedAt,
      status,
      sessionCount: projectSessions.length,
      activeSessionCount: projectSessions.filter(session => session.active).length,
      blockedSessionCount: projectSessions.filter(session => session.blocked).length,
      logBytes,
      cacheBytes,
      logDirectory: logDirectories.size === 1 ? [...logDirectories][0] : null,
    })
  }

  const dshHome = process.env.DSH_HOME
  const sessionsRoot = inferSessionsRoot(snapshots)

  return {
    projects,
    sessions: allSessions,
    global: {
      dshHome: typeof dshHome === 'string' && dshHome !== '' ? dshHome : null,
      workspaceRegistryPath: typeof dshHome === 'string' && dshHome !== ''
        ? path.join(dshHome, 'storages', 'workspace.json')
        : null,
      sessionsRoot: sessionsRoot ?? (typeof dshHome === 'string' && dshHome !== ''
        ? path.join(dshHome, 'sessions')
        : null),
      projectionCacheDirectory: typeof dshHome === 'string' && dshHome !== ''
        ? path.join(dshHome, 'storages', 'session_projcache', 'sessions')
        : null,
      home: os.homedir(),
      platform: process.platform,
    },
    refreshedAt: Date.now(),
  }
}

/**
 * Build one session row. Missing log locations are legal: a live session may
 * not be materialized yet, and the projection cache can exist independently.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {string} sessionId
 * @param {any} snapshot
 * @param {any} liveSession
 * @param {any} workspace
 * @param {string | null} title
 */
async function sessionView(ctx, sessionId, snapshot, liveSession, workspace, title) {
  const header = snapshot?.header ?? liveSession?.header
  const logPath = typeof snapshot?.location?.path === 'string' ? snapshot.location.path : null
  const sessionDirectory = logPath === null ? null : path.dirname(logPath)
  const cachePath = projectionCachePath(sessionId)
  const cacheBytes = cachePath === null ? 0 : await fileSize(cachePath)
  const updatedAt = logPath === null ? null : await fileMtime(logPath)
  const activity = await sessionActivity(ctx, sessionId, liveSession)

  return {
    id: sessionId,
    title,
    active: liveSession !== undefined,
    blocked: activity.length > 0,
    createdAt: header?.createdAt ?? null,
    updatedAt,
    origin: header?.origin ?? null,
    logPath,
    sessionDirectory,
    logBytes: typeof snapshot?.sizeBytes === 'number' ? snapshot.sizeBytes : 0,
    cachePath,
    cacheBytes,
    projectId: workspace === undefined ? null : String(workspace.id),
    projectTitle: workspace === undefined ? null : workspace.title,
    projectPath: workspace === undefined ? null : workspace.path,
  }
}

/**
 * Read the latest log-backed titles for a batch of sessions. DSH records a
 * session's existing work name as a `session/title` event; the query service
 * folds the latest one for each live or cold session. A deployment without a
 * session-query backend still gets the rest of the plugin, with a fallback
 * label in the browser.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {readonly string[]} sessionIds
 * @param {AbortSignal | undefined} signal
 */
async function readSessionTitles(ctx, sessionIds, signal) {
  const sessionQuery = typeof ctx.get === 'function' ? ctx.get('sessionQuery') : undefined
  if (sessionQuery === undefined || typeof sessionQuery.readTitleSnapshots !== 'function') {
    return new Map()
  }

  try {
    const results = await sessionQuery.readTitleSnapshots(sessionIds, signal)
    const titles = new Map()
    if (!Array.isArray(results)) return titles
    for (const result of results) {
      if (result?.status !== 'fulfilled') continue
      const title = result.value?.title?.title
      if (typeof title === 'string' && title.trim() !== '') {
        titles.set(String(result.sessionId), title)
      }
    }
    return titles
  } catch (error) {
    if (signal?.aborted) {
      throw new ProjectFilesError('project-files/cancelled', 'The operation was cancelled.')
    }
    ctx.logger?.warn?.('[project-files] could not read session titles:', error)
    return new Map()
  }
}

/** @param {any} left @param {any} right */
function compareSessions(left, right) {
  return (right.updatedAt ?? right.createdAt ?? 0) - (left.updatedAt ?? left.createdAt ?? 0)
    || String(left.id).localeCompare(String(right.id))
}

/**
 * Remove one project's DSH-owned data, optionally its directory.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {unknown} payload
 * @param {AbortSignal | undefined} signal
 */
async function deleteProject(ctx, payload, signal) {
  if (signal?.aborted) {
    throw new ProjectFilesError('project-files/cancelled', 'The operation was cancelled.')
  }
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ProjectFilesError('project-files/bad-request', 'A delete request object is required.')
  }

  const request = /** @type {Record<string, unknown>} */ (payload)
  const workspaceId = request.workspaceId
  if (typeof workspaceId !== 'string' || workspaceId === '') {
    throw new ProjectFilesError('project-files/bad-request', 'workspaceId must be a non-empty string.')
  }

  const workspace = ctx.workspaceRegistry.get(workspaceId)
  if (workspace === undefined) {
    throw new ProjectFilesError('project-files/not-found', 'The project no longer exists.')
  }

  const deleteDirectory = request.deleteDirectory === true
  const confirmPath = typeof request.confirmPath === 'string' ? request.confirmPath : ''
  if (deleteDirectory && (!path.isAbsolute(confirmPath) || !samePath(confirmPath, workspace.path))) {
    throw new ProjectFilesError(
      'project-files/confirm-path',
      'The confirmation path does not match the project folder.',
    )
  }

  const snapshots = await ctx.sessionPersistence.list()
  const snapshotById = new Map(snapshots.map(snapshot => [String(snapshot.header.id), snapshot]))
  const liveSessions = ctx.sessions.list()
  const liveById = new Map(liveSessions.map(session => [String(session.id), session]))
  const sessionIds = new Set([...workspace.sessionIds].map(String))
  const active = []

  for (const sessionId of sessionIds) {
    const activity = await sessionActivity(ctx, sessionId, liveById.get(sessionId))
    if (activity.length > 0) active.push({ sessionId, activity })
  }

  // Removing the folder can break an ungrouped session that still runs in
  // that directory, so any work in any same-directory session blocks that
  // option, even when the session is not part of this project's account.
  if (deleteDirectory) {
    const workspacePath = comparisonPath(workspace.path)
    const folderSessionIds = new Set()
    for (const snapshot of snapshots) {
      const cwd = snapshot.header.cwd
      if (typeof cwd === 'string' && comparisonPath(cwd) === workspacePath) {
        folderSessionIds.add(String(snapshot.header.id))
      }
    }
    for (const liveSession of liveSessions) {
      const cwd = liveSession.header?.cwd
      if (typeof cwd === 'string' && comparisonPath(cwd) === workspacePath) {
        folderSessionIds.add(String(liveSession.id))
      }
    }
    for (const sessionId of folderSessionIds) {
      if (sessionIds.has(sessionId)) continue
      const activity = await sessionActivity(ctx, sessionId, liveById.get(sessionId))
      if (activity.length > 0) {
        active.push({ sessionId, activity })
      }
    }
  }

  if (active.length > 0) {
    throw new ProjectFilesError(
      'project-files/active-sessions',
      'This project still has active sessions or background work.',
      { active },
    )
  }

  // Validate the directory before touching any project data, so a refused
  // directory deletion leaves the whole project intact for the user to retry.
  let directoryTarget = null
  if (deleteDirectory) directoryTarget = await validateDirectoryDeletion(workspace.path)

  const warnings = []
  const removedSessionDirectories = []
  const removedCacheFiles = []
  const removedLogDirectories = []
  const errors = []
  const projectLogDirectories = new Set()

  for (const sessionId of sessionIds) {
    const removal = await removeSessionFiles(sessionId, snapshotById.get(sessionId))
    removedSessionDirectories.push(...removal.removedSessionDirectories)
    removedCacheFiles.push(...removal.removedCacheFiles)
    warnings.push(...removal.warnings)
    errors.push(...removal.errors)
    for (const directory of removal.parentDirectories) projectLogDirectories.add(directory)
  }

  if (errors.length > 0) {
    // Keep the workspace registration so the user can close open handles and
    // retry. The returned details name what was already removed.
    throw new ProjectFilesError(
      'project-files/partial-cleanup',
      'Some session files could not be removed; the project registration was kept.',
      { errors, removedSessionDirectories, removedCacheFiles },
    )
  }

  // Remove the project's ids from the registry-global archive and pin sets
  // only after its session files are gone. Both operations are idempotent.
  try {
    for (const sessionId of sessionIds) {
      await ctx.workspaceRegistry.unarchiveSession(sessionId)
      await ctx.workspaceRegistry.unpinSession(sessionId)
    }
  } catch (error) {
    throw new ProjectFilesError(
      'project-files/delete-failed',
      'The project indexing metadata could not be updated.',
      { cause: errorMessage(error) },
    )
  }

  for (const directory of projectLogDirectories) {
    try {
      await fs.rmdir(directory)
      removedLogDirectories.push(directory)
    } catch (error) {
      if (!isMissingOrNotEmpty(error)) warnings.push({ path: directory, message: errorMessage(error) })
    }
  }

  let removedDirectory = false
  if (directoryTarget !== null) {
    try {
      if (directoryTarget.missing) {
        removedDirectory = true
      } else {
        await removeTreeNoFollow(directoryTarget.path)
        removedDirectory = true
      }
    } catch (error) {
      // Keep the workspace registration while its folder still exists so the
      // user can close handles and retry rather than losing the delete entry.
      throw new ProjectFilesError(
        'project-files/folder-delete-failed',
        'The project folder could not be deleted; the project registration was kept.',
        {
          path: workspace.path,
          cause: errorMessage(error),
          removedSessionIds: [...sessionIds].sort(),
          removedSessionDirectories,
          removedCacheFiles,
          removedLogDirectories,
          warnings,
        },
      )
    }
  }

  let removedWorkspace = false
  try {
    removedWorkspace = await ctx.workspaceRegistry.delete(workspace.id)
  } catch (error) {
    throw new ProjectFilesError(
      'project-files/delete-failed',
      'The project registration could not be removed.',
      { cause: errorMessage(error) },
    )
  }
  if (!removedWorkspace && ctx.workspaceRegistry.get(workspace.id) !== undefined) {
    throw new ProjectFilesError(
      'project-files/delete-failed',
      'The project registration could not be removed.',
    )
  }

  return {
    project: { id: String(workspace.id), title: workspace.title, path: workspace.path },
    removedWorkspace: removedWorkspace || ctx.workspaceRegistry.get(workspace.id) === undefined,
    removedSessionIds: [...sessionIds].sort(),
    removedSessionDirectories,
    removedCacheFiles,
    removedLogDirectories,
    removedDirectory,
    directoryRequested: deleteDirectory,
    warnings,
  }
}

/**
 * Remove one session's DSH-owned data. The workspace registration stays; the
 * session is detached from every account that contains it, and only its own
 * log directory/cache are removed.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {unknown} payload
 * @param {AbortSignal | undefined} signal
 */
async function deleteSession(ctx, payload, signal) {
  if (signal?.aborted) {
    throw new ProjectFilesError('project-files/cancelled', 'The operation was cancelled.')
  }
  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ProjectFilesError('project-files/bad-request', 'A session delete request object is required.')
  }

  const request = /** @type {Record<string, unknown>} */ (payload)
  const sessionId = request.sessionId
  if (typeof sessionId !== 'string' || sessionId === '') {
    throw new ProjectFilesError('project-files/bad-request', 'sessionId must be a non-empty string.')
  }

  const snapshots = await ctx.sessionPersistence.list()
  const snapshotById = new Map(snapshots.map(snapshot => [String(snapshot.header.id), snapshot]))
  const liveSessions = ctx.sessions.list()
  const liveById = new Map(liveSessions.map(session => [String(session.id), session]))
  const workspaces = ctx.workspaceRegistry.list()
  const owningWorkspaces = workspaces.filter(workspace =>
    [...workspace.sessionIds].some(id => String(id) === sessionId))
  const snapshot = snapshotById.get(sessionId)
  const liveSession = liveById.get(sessionId)

  if (snapshot === undefined && liveSession === undefined && owningWorkspaces.length === 0) {
    throw new ProjectFilesError('project-files/session-not-found', 'The session no longer exists.')
  }

  const activity = await sessionActivity(ctx, sessionId, liveSession)
  if (activity.length > 0) {
    throw new ProjectFilesError(
      'project-files/session-active',
      'This session still has active or queued work.',
      { sessionId, activity },
    )
  }

  const removal = await removeSessionFiles(sessionId, snapshot)
  if (removal.errors.length > 0) {
    throw new ProjectFilesError(
      'project-files/session-partial-cleanup',
      'Some session files could not be removed.',
      {
        from: [...removal.parentDirectories],
        errors: removal.errors,
        removedSessionDirectories: removal.removedSessionDirectories,
        removedCacheFiles: removal.removedCacheFiles,
      },
    )
  }

  const removedLogDirectories = []
  for (const directory of removal.parentDirectories) {
    try {
      await fs.rmdir(directory)
      removedLogDirectories.push(directory)
    } catch (error) {
      if (!isMissingOrNotEmpty(error)) removal.warnings.push({ path: directory, message: errorMessage(error) })
    }
  }

  // Drop every metadata reference only after the session files are gone, so
  // a failed filesystem cleanup leaves the session in its project for retry.
  try {
    await ctx.workspaceRegistry.unarchiveSession(sessionId)
    await ctx.workspaceRegistry.unpinSession(sessionId)
    for (const workspace of workspaces) await workspace.detachSession(sessionId)
  } catch (error) {
    throw new ProjectFilesError(
      'project-files/session-delete-failed',
      'The session indexing metadata could not be updated.',
      {
        cause: errorMessage(error),
        removedSessionDirectories: removal.removedSessionDirectories,
        removedCacheFiles: removal.removedCacheFiles,
      },
    )
  }

  const workspace = owningWorkspaces[0]
  return {
    session: {
      id: sessionId,
      projectId: workspace === undefined ? null : String(workspace.id),
      projectTitle: workspace === undefined ? null : workspace.title,
      projectPath: workspace === undefined ? null : workspace.path,
    },
    removedSessionDirectories: removal.removedSessionDirectories,
    removedCacheFiles: removal.removedCacheFiles,
    removedLogDirectories,
    warnings: removal.warnings,
  }
}

/**
 * Ask the live-session and background-work providers whether a session still
 * runs. A live Session is reported as a turn; a provider failure is treated
 * as active so a deletion never proceeds under unknown work.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {string} sessionId
 * @param {any} liveSession
 */
async function sessionActivity(ctx, sessionId, liveSession) {
  if (liveSession !== undefined) return [{ kind: 'turn' }]
  try {
    const activity = await ctx.waterfall(
      'workspace/session-activity',
      { sessionId },
      () => Promise.resolve([]),
    )
    return Array.isArray(activity) ? activity : []
  } catch (error) {
    return [{
      kind: 'unknown',
      items: [{ id: sessionId, label: errorMessage(error) }],
    }]
  }
}

/**
 * Delete one session's owned log directory and projection-cache record. The
 * caller updates workspace membership and the registry-global sets.
 * @param {string} sessionId
 * @param {any} snapshot
 */
async function removeSessionFiles(sessionId, snapshot) {
  const removedSessionDirectories = []
  const removedCacheFiles = []
  const parentDirectories = new Set()
  const errors = []
  const warnings = []

  const logPath = typeof snapshot?.location?.path === 'string' ? snapshot.location.path : null
  if (logPath !== null) {
    const sessionDirectory = path.dirname(logPath)
    if (path.basename(sessionDirectory) !== sessionId) {
      errors.push({
        sessionId,
        path: sessionDirectory,
        message: 'The session log directory does not match its session id; refusing to remove it.',
      })
    } else {
      try {
        await removeTreeNoFollow(sessionDirectory)
        removedSessionDirectories.push(sessionDirectory)
        parentDirectories.add(path.dirname(sessionDirectory))
      } catch (error) {
        errors.push({ sessionId, path: sessionDirectory, message: errorMessage(error) })
      }
    }
  }

  const cachePath = projectionCachePath(sessionId)
  if (cachePath !== null) {
    try {
      await fs.rm(cachePath, { force: true, maxRetries: 5, retryDelay: 120 })
      removedCacheFiles.push(cachePath)
    } catch (error) {
      warnings.push({ path: cachePath, message: errorMessage(error) })
    }
  }

  return {
    removedSessionDirectories,
    removedCacheFiles,
    parentDirectories,
    errors,
    warnings,
  }
}

/**
 * Recursively remove one directory tree without ever following a symbolic
 * link or junction. The root itself must be a real directory. Only entries
 * currently inside the root are visited: linked targets and files that were
 * already moved outside the tree are never touched.
 * @param {string} rootPath
 * @returns {Promise<boolean>} false when the root does not exist.
 */
async function removeTreeNoFollow(rootPath) {
  let rootInfo
  try {
    rootInfo = await fs.lstat(rootPath)
  } catch (error) {
    if (error?.code === 'ENOENT') return false
    throw error
  }

  if (rootInfo.isSymbolicLink()) {
    throw new ProjectFilesError(
      'project-files/unsafe-directory',
      'The folder to remove is a symbolic link; refusing to follow it.',
      { reason: 'symlink', path: rootPath },
    )
  }
  if (!rootInfo.isDirectory()) {
    throw new ProjectFilesError(
      'project-files/unsafe-directory',
      'The path to remove is not a directory.',
      { reason: 'not-directory', path: rootPath },
    )
  }

  const rootRealPath = await fs.realpath(rootPath)
  await removeDirectoryContentsNoFollow(rootRealPath, rootRealPath)
  await withFsRetries(() => fs.rmdir(rootRealPath), { ignoreMissing: true })
  return true
}

/**
 * Depth-first removal rooted at `rootRealPath`. A link entry is always removed
 * as a link; a directory is entered only after its real path is confirmed to
 * stay below the root.
 * @param {string} directoryPath
 * @param {string} rootRealPath
 */
async function removeDirectoryContentsNoFollow(directoryPath, rootRealPath) {
  let entries
  try {
    entries = await fs.readdir(directoryPath)
  } catch (error) {
    if (error?.code === 'ENOENT') return
    throw error
  }

  for (const name of entries) {
    const entryPath = path.join(directoryPath, name)
    let entryInfo
    try {
      entryInfo = await fs.lstat(entryPath)
    } catch (error) {
      if (error?.code === 'ENOENT') continue
      throw error
    }

    if (entryInfo.isSymbolicLink()) {
      await fs.rm(entryPath, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
      continue
    }

    if (entryInfo.isDirectory()) {
      const entryRealPath = await fs.realpath(entryPath)
      if (!containsPath(rootRealPath, entryRealPath)) {
        throw new ProjectFilesError(
          'project-files/unsafe-directory',
          'A nested directory resolves outside the folder being removed; refusing to follow it.',
          { reason: 'nested-link', path: entryPath, target: entryRealPath },
        )
      }
      await removeDirectoryContentsNoFollow(entryPath, rootRealPath)
      await withFsRetries(() => fs.rmdir(entryPath), { ignoreMissing: true })
      continue
    }

    await withFsRetries(() => fs.unlink(entryPath), { ignoreMissing: true })
  }
}

/**
 * Retry transient filesystem contention errors. A missing entry is treated as
 * already removed when requested.
 * @param {() => Promise<void>} operation
 * @param {{ ignoreMissing?: boolean }} [options]
 */
async function withFsRetries(operation, { ignoreMissing = false } = {}) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await operation()
    } catch (error) {
      if (ignoreMissing && error?.code === 'ENOENT') return undefined
      if (attempt >= FS_RETRY_LIMIT || !RETRYABLE_FS_ERRORS.has(error?.code)) throw error
      await new Promise(resolve => setTimeout(resolve, FS_RETRY_DELAY_MS * (attempt + 1)))
    }
  }
}

/**
 * Confirm that an existing project directory is safe to remove recursively.
 * Missing directories are reported as already absent. The caller deletes the
 * returned canonical path, never a symlink target.
 * @param {string} projectPath
 * @returns {Promise<{ missing: boolean, path?: string }>}
 */
async function validateDirectoryDeletion(projectPath) {
  if (!path.isAbsolute(projectPath)) {
    throw new ProjectFilesError(
      'project-files/unsafe-directory',
      'The project path is not absolute.',
      { reason: 'not-absolute' },
    )
  }

  let entry
  try {
    entry = await fs.lstat(projectPath)
  } catch (error) {
    if (error?.code === 'ENOENT') return { missing: true }
    throw error
  }

  if (entry.isSymbolicLink()) {
    throw new ProjectFilesError(
      'project-files/unsafe-directory',
      'The project folder is a symbolic link; refusing to remove it recursively.',
      { reason: 'symlink' },
    )
  }
  if (!entry.isDirectory()) {
    throw new ProjectFilesError(
      'project-files/unsafe-directory',
      'The project path is not a directory.',
      { reason: 'not-directory' },
    )
  }

  const realPath = await fs.realpath(projectPath)
  const root = path.parse(realPath).root
  if (samePath(realPath, root)) {
    throw new ProjectFilesError(
      'project-files/unsafe-directory',
      'Refusing to remove a filesystem root.',
      { reason: 'root' },
    )
  }

  const ancestorOnly = homeAncestorRoots()
  const strict = strictProtectedRoots()

  for (const protectedPath of ancestorOnly) {
    if (containsPath(realPath, protectedPath)) {
      throw new ProjectFilesError(
        'project-files/unsafe-directory',
        'Refusing to remove a home or standard user folder.',
        { reason: 'protected-user-folder', protectedPath },
      )
    }
  }

  for (const protectedPath of strict) {
    if (containsPath(realPath, protectedPath) || containsPath(protectedPath, realPath)) {
      throw new ProjectFilesError(
        'project-files/unsafe-directory',
        'Refusing to remove a folder that contains or belongs to DSH or the operating system.',
        { reason: 'protected-system-folder', protectedPath },
      )
    }
  }

  return { missing: false, path: realPath }
}

/** Home and standard user folders may not be deleted themselves or have an ancestor deleted. */
function homeAncestorRoots() {
  const home = os.homedir()
  const paths = [home]
  for (const name of ['Desktop', 'Documents', 'Downloads', 'Pictures', 'Music', 'Videos']) {
    paths.push(path.join(home, name))
  }
  return uniqueResolved(paths)
}

/** DSH, the app installation, and operating-system folders may not overlap the delete target. */
function strictProtectedRoots() {
  const paths = []
  const push = (value) => {
    if (typeof value === 'string' && value.trim() !== '') paths.push(value)
  }

  push(process.env.DSH_HOME)
  push(process.env.DSH_PROFILE_DIR)
  push(process.env.DSH_INSTALL_DIR)
  push(path.dirname(process.execPath))

  if (process.platform === 'win32') {
    push(process.env.SystemRoot)
    push(process.env.windir)
    push(process.env.ProgramFiles)
    push(process.env['ProgramFiles(x86)'])
    push(process.env.ProgramData)
  } else {
    for (const value of ['/etc', '/usr', '/bin', '/sbin', '/lib', '/lib64', '/boot', '/dev', '/proc', '/sys', '/var', '/opt']) {
      paths.push(value)
    }
  }

  return uniqueResolved(paths)
}

/** @param {readonly string[]} paths */
function uniqueResolved(paths) {
  const seen = new Set()
  const result = []
  for (const value of paths) {
    const resolved = path.resolve(value)
    const key = process.platform === 'win32' ? resolved.toLowerCase() : resolved
    if (seen.has(key)) continue
    seen.add(key)
    result.push(resolved)
  }
  return result
}

/** @param {string} left @param {string} right */
function samePath(left, right) {
  return comparisonPath(left) === comparisonPath(right)
}

/**
 * Whether `child` is `parent` itself or lies below it.
 * @param {string} parent
 * @param {string} child
 */
function containsPath(parent, child) {
  const relative = path.relative(comparisonPath(parent), comparisonPath(child))
  return relative === ''
    || (!path.isAbsolute(relative) && relative !== '..' && !relative.startsWith(`..${path.sep}`))
}

/** @param {string} value */
function comparisonPath(value) {
  const resolved = path.resolve(value)
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved
}

/**
 * Path of a session's projection-cache record when the default JSON storage
 * layout is in use. The cache is derived data; the session log remains the
 * source of truth.
 * @param {string} sessionId
 */
function projectionCachePath(sessionId) {
  const dshHome = process.env.DSH_HOME
  if (typeof dshHome !== 'string' || dshHome === '' || !SAFE_SESSION_ID.test(sessionId)) return null
  return path.join(dshHome, 'storages', 'session_projcache', 'sessions', `${sessionId}.json`)
}

/** @param {readonly any[]} snapshots */
function inferSessionsRoot(snapshots) {
  const counts = new Map()
  for (const snapshot of snapshots) {
    const location = snapshot.location?.path
    if (typeof location !== 'string' || location === '') continue
    // <root>/<project>/<session>/<log file>
    const root = path.dirname(path.dirname(path.dirname(location)))
    counts.set(root, (counts.get(root) ?? 0) + 1)
  }
  if (counts.size === 0) return null
  return [...counts.entries()].sort((left, right) => right[1] - left[1])[0][0]
}

/** @param {string} target */
async function fileSize(target) {
  try {
    const info = await fs.stat(target)
    return info.isFile() ? info.size : 0
  } catch {
    return 0
  }
}

/** @param {string} target */
async function fileMtime(target) {
  try {
    const info = await fs.stat(target)
    return info.isFile() ? info.mtimeMs : null
  } catch {
    return null
  }
}

/** @param {unknown} error */
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error)
}

/** @param {unknown} error */
function isMissingOrNotEmpty(error) {
  return error?.code === 'ENOENT' || error?.code === 'ENOTEMPTY' || error?.code === 'EEXIST'
}
