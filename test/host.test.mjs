import test from 'node:test'
import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { apply } from '../index.js'

const OWNER = { principal: { kind: 'owner' } }

async function createFixture(t, options = {}) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-project-files-test-'))
  const previousHome = process.env.DSH_HOME
  const dshHome = options.dshHome ?? path.join(root, '.dsh')
  const projectPath = options.projectPath ?? path.join(root, 'project-a')
  const literalSessionId = options.sessionId ?? 'session-test-1'
  const sessionDirectoryName = options.sessionDirectoryName ?? literalSessionId
  const sessionDirectory = path.join(dshHome, 'sessions', '--project-a--', sessionDirectoryName)
  const logPath = path.join(sessionDirectory, 'session.v4.jsonl.zstd')
  const cachePath = path.join(dshHome, 'storages', 'session_projcache', 'sessions', `${literalSessionId}.json`)

  process.env.DSH_HOME = dshHome
  await fs.mkdir(projectPath, { recursive: true })
  await fs.writeFile(path.join(projectPath, 'keep-me.txt'), 'user data')
  await fs.mkdir(sessionDirectory, { recursive: true })
  await fs.writeFile(logPath, Buffer.alloc(128, 7))
  await fs.mkdir(path.dirname(cachePath), { recursive: true })
  await fs.writeFile(cachePath, '{"checkpoint":true}')

  const workspace = {
    id: 'ws-test-1',
    path: projectPath,
    title: 'Test project',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
    sessionIds: [literalSessionId],
    status: async () => 'ok',
    detachSession: async (sessionId) => {
      const index = workspace.sessionIds.indexOf(sessionId)
      if (index >= 0) workspace.sessionIds.splice(index, 1)
    },
  }
  const workspaces = [workspace]
  const snapshots = options.snapshots ?? [{
    header: { id: literalSessionId, cwd: projectPath, createdAt: 1 },
    location: { kind: 'jsonl', path: logPath },
    sizeBytes: 128,
  }]
  const titles = options.titles ?? { 'session-test-1': 'CFD report review' }
  const liveSessions = new Set()
  const activity = {}
  let handler

  const ctx = {
    logger: { error: () => {} },
    get: (service) => service === 'sessionQuery'
      ? {
          readTitleSnapshots: async (sessionIds) => sessionIds.map(sessionId => ({
            sessionId,
            status: 'fulfilled',
            value: {
              session: { id: sessionId },
              ...(typeof titles[sessionId] === 'string'
                ? { title: { title: titles[sessionId] } }
                : {}),
            },
          })),
        }
      : undefined,
    effect: (callback) => {
      callback()
      return () => {}
    },
    connection: {
      rpc: {
        handle: (channel, candidate) => {
          assert.equal(channel, '/dsh-project-files')
          handler = candidate
          return async () => {}
        },
      },
    },
    workspaceRegistry: {
      list: () => workspaces,
      get: id => workspaces.find(item => item.id === id),
      delete: async (id) => {
        const index = workspaces.findIndex(item => item.id === id)
        if (index < 0) return false
        workspaces.splice(index, 1)
        return true
      },
      unarchiveSession: async () => {},
      unpinSession: async () => {},
    },
    sessionPersistence: {
      list: async () => snapshots,
    },
    sessions: {
      list: () => [...liveSessions].map(id => ({ id })),
    },
    waterfall: async (_name, request, next) => {
      const value = activity[request.sessionId]
      return value === undefined ? await next() : value
    },
  }

  apply(ctx)

  t.after(async () => {
    if (previousHome === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previousHome
    await fs.rm(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  })

  return {
    root,
    dshHome,
    projectPath,
    cachePath,
    sessionDirectory,
    logPath,
    workspace,
    workspaces,
    snapshots,
    liveSessions,
    activity,
    call: (endpoint, payload = {}) => handler(endpoint, payload, undefined, OWNER),
    rawCall: (endpoint, payload, peer = OWNER) => handler(endpoint, payload, undefined, peer),
  }
}

test('list returns project folders, session logs, cache files, and storage roots', async (t) => {
  const fixture = await createFixture(t)
  const result = await fixture.call('list')

  assert.equal(result.ok, true)
  assert.equal(result.value.projects.length, 1)
  const project = result.value.projects[0]
  assert.equal(project.path, fixture.projectPath)
  assert.equal(project.sessionCount, 1)
  assert.equal(project.logBytes, 128)
  assert.equal(project.blockedSessionCount, 0)
  assert.equal(result.value.sessions.length, 1)
  assert.equal(result.value.sessions[0].logPath, fixture.logPath)
  assert.equal(result.value.sessions[0].cachePath, fixture.cachePath)
  assert.equal(result.value.sessions[0].sessionDirectory, fixture.sessionDirectory)
  assert.equal(result.value.sessions[0].title, 'CFD report review')
  assert.equal(typeof result.value.sessions[0].updatedAt, 'number')
  assert.equal(result.value.sessions[0].projectId, fixture.workspace.id)
  assert.equal(result.value.sessions[0].active, false)
  assert.equal(result.value.sessions[0].blocked, false)
  assert.equal(result.value.global.dshHome, fixture.dshHome)
  assert.equal(result.value.global.workspaceRegistryPath, path.join(fixture.dshHome, 'storages', 'workspace.json'))
  assert.equal(result.value.global.sessionsRoot, path.join(fixture.dshHome, 'sessions'))
})

test('only the owner Peer can list or delete', async (t) => {
  const fixture = await createFixture(t)
  const result = await fixture.rawCall('list', {}, { principal: { kind: 'guest' } })
  assert.equal(result.ok, false)
  assert.equal(result.error.code, 'project-files/forbidden')
  assert.equal(fixture.workspaces.length, 1)
})

test('delete cleans DSH data but keeps the project folder by default', async (t) => {
  const fixture = await createFixture(t)
  const result = await fixture.call('delete', {
    workspaceId: fixture.workspace.id,
    deleteDirectory: false,
  })

  assert.equal(result.ok, true)
  assert.equal(result.value.removedWorkspace, true)
  assert.equal(result.value.removedDirectory, false)
  assert.deepEqual(result.value.removedSessionIds, ['session-test-1'])
  assert.deepEqual(result.value.removedSessionDirectories, [fixture.sessionDirectory])
  await assert.rejects(fs.access(fixture.sessionDirectory))
  await assert.rejects(fs.access(fixture.cachePath))
  assert.equal((await fs.stat(path.join(fixture.projectPath, 'keep-me.txt'))).isFile(), true)
  assert.equal(fixture.workspaces.length, 0)
  assert.deepEqual(result.value.removedLogDirectories, [
    path.join(fixture.dshHome, 'sessions', '--project-a--'),
  ])
})

test('delete removes the project folder only after a matching confirmation', async (t) => {
  const fixture = await createFixture(t)
  const result = await fixture.call('delete', {
    workspaceId: fixture.workspace.id,
    deleteDirectory: true,
    confirmPath: fixture.projectPath,
  })

  assert.equal(result.ok, true)
  assert.equal(result.value.removedWorkspace, true)
  assert.equal(result.value.removedDirectory, true)
  await assert.rejects(fs.access(fixture.projectPath))
  await assert.rejects(fs.access(fixture.sessionDirectory))
  await assert.rejects(fs.access(fixture.cachePath))
  assert.equal(fixture.workspaces.length, 0)
})

test('delete keeps files that were moved out of the project folder', async (t) => {
  const fixture = await createFixture(t)
  const movedPath = path.join(fixture.root, 'moved-out.txt')
  await fs.rename(path.join(fixture.projectPath, 'keep-me.txt'), movedPath)

  const result = await fixture.call('delete', {
    workspaceId: fixture.workspace.id,
    deleteDirectory: true,
    confirmPath: fixture.projectPath,
  })

  assert.equal(result.ok, true)
  assert.equal(result.value.removedDirectory, true)
  await assert.rejects(fs.access(fixture.projectPath))
  assert.equal(await fs.readFile(movedPath, 'utf8'), 'user data')
})

test('delete removes a nested folder link without touching the linked target', async (t) => {
  const fixture = await createFixture(t)
  const targetDirectory = path.join(fixture.root, 'outside-project-target')
  const targetFile = path.join(targetDirectory, 'keep-outside.txt')
  await fs.mkdir(targetDirectory, { recursive: true })
  await fs.writeFile(targetFile, 'outside data')

  const nestedDirectory = path.join(fixture.projectPath, 'nested')
  await fs.mkdir(nestedDirectory, { recursive: true })
  const linkPath = path.join(nestedDirectory, 'outside-link')
  try {
    await fs.symlink(targetDirectory, linkPath, process.platform === 'win32' ? 'junction' : 'dir')
  } catch (error) {
    if (error?.code === 'EPERM' || error?.code === 'EACCES') {
      t.skip('Creating links is not permitted in this environment.')
      return
    }
    throw error
  }

  const result = await fixture.call('delete', {
    workspaceId: fixture.workspace.id,
    deleteDirectory: true,
    confirmPath: fixture.projectPath,
  })

  assert.equal(result.ok, true)
  await assert.rejects(fs.access(fixture.projectPath))
  assert.equal(await fs.readFile(targetFile, 'utf8'), 'outside data')
})

test('a mismatched confirmation path stops the delete before any project data changes', async (t) => {
  const fixture = await createFixture(t)
  const result = await fixture.call('delete', {
    workspaceId: fixture.workspace.id,
    deleteDirectory: true,
    confirmPath: path.join(fixture.root, 'wrong-folder'),
  })

  assert.equal(result.ok, false)
  assert.equal(result.error.code, 'project-files/confirm-path')
  assert.equal(fixture.workspaces.length, 1)
  assert.equal((await fs.stat(fixture.projectPath)).isDirectory(), true)
  assert.equal((await fs.stat(fixture.sessionDirectory)).isDirectory(), true)
})

test('active sessions stop the delete and leave the project intact', async (t) => {
  const fixture = await createFixture(t)
  fixture.liveSessions.add('session-test-1')
  const result = await fixture.call('delete', {
    workspaceId: fixture.workspace.id,
    deleteDirectory: false,
  })

  assert.equal(result.ok, false)
  assert.equal(result.error.code, 'project-files/active-sessions')
  assert.equal(fixture.workspaces.length, 1)
  assert.equal((await fs.stat(fixture.sessionDirectory)).isDirectory(), true)
})

test('reported background activity also stops the delete', async (t) => {
  const fixture = await createFixture(t)
  fixture.activity['session-test-1'] = [{ kind: 'schedule', items: [{ id: 'reminder-1' }] }]
  const result = await fixture.call('delete', {
    workspaceId: fixture.workspace.id,
    deleteDirectory: false,
  })

  assert.equal(result.ok, false)
  assert.equal(result.error.code, 'project-files/active-sessions')
  assert.equal(fixture.workspaces.length, 1)
  assert.equal((await fs.stat(fixture.sessionDirectory)).isDirectory(), true)
})

test('a folder containing DSH data is refused as a recursive delete target', async (t) => {
  const previousHome = process.env.DSH_HOME
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'dsh-project-files-unsafe-'))
  const container = path.join(root, 'container')
  const dshHome = path.join(container, '.dsh')
  const projectPath = container
  const sessionId = 'session-unsafe-1'
  const sessionDirectory = path.join(dshHome, 'sessions', '--container--', sessionId)
  const logPath = path.join(sessionDirectory, 'session.v4.jsonl.zstd')
  const workspace = {
    id: 'ws-unsafe',
    path: projectPath,
    title: 'Container',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
    sessionIds: [sessionId],
    status: async () => 'ok',
  }
  const workspaces = [workspace]
  let handler
  let cleanupHome = false

  try {
    process.env.DSH_HOME = dshHome
    cleanupHome = true
    await fs.mkdir(sessionDirectory, { recursive: true })
    await fs.writeFile(logPath, 'log')
    apply({
      logger: { error: () => {} },
      effect: (callback) => {
        callback()
        return () => {}
      },
      connection: {
        rpc: {
          handle: (_channel, candidate) => {
            handler = candidate
            return async () => {}
          },
        },
      },
      workspaceRegistry: {
        list: () => workspaces,
        get: id => workspaces.find(item => item.id === id),
        delete: async () => true,
        unarchiveSession: async () => {},
        unpinSession: async () => {},
      },
      sessionPersistence: {
        list: async () => [{
          header: { id: sessionId, cwd: projectPath, createdAt: 1 },
          location: { kind: 'jsonl', path: logPath },
          sizeBytes: 3,
        }],
      },
      sessions: { list: () => [] },
      waterfall: async (_name, _request, next) => await next(),
    })

    const result = await handler('delete', {
      workspaceId: workspace.id,
      deleteDirectory: true,
      confirmPath: projectPath,
    }, undefined, OWNER)

    assert.equal(result.ok, false)
    assert.equal(result.error.code, 'project-files/unsafe-directory')
    assert.equal(workspaces.length, 1)
    assert.equal((await fs.stat(container)).isDirectory(), true)
    assert.equal((await fs.stat(sessionDirectory)).isDirectory(), true)
  } finally {
    if (previousHome === undefined && cleanupHome) delete process.env.DSH_HOME
    else if (previousHome !== undefined) process.env.DSH_HOME = previousHome
    await fs.rm(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
  }
})

test('an unexpected session log directory keeps the project for a safe retry', async (t) => {
  const fixture = await createFixture(t, { sessionDirectoryName: 'not-the-session-id' })
  const result = await fixture.call('delete', {
    workspaceId: fixture.workspace.id,
    deleteDirectory: false,
  })

  assert.equal(result.ok, false)
  assert.equal(result.error.code, 'project-files/partial-cleanup')
  assert.equal(fixture.workspaces.length, 1)
  assert.equal((await fs.stat(fixture.sessionDirectory)).isDirectory(), true)
})

test('delete-session removes one session, its log, cache, and workspace membership', async (t) => {
  const fixture = await createFixture(t)
  const result = await fixture.call('delete-session', { sessionId: 'session-test-1' })

  assert.equal(result.ok, true)
  assert.deepEqual(result.value.session, {
    id: 'session-test-1',
    projectId: fixture.workspace.id,
    projectTitle: fixture.workspace.title,
    projectPath: fixture.projectPath,
  })
  assert.deepEqual(result.value.removedSessionDirectories, [fixture.sessionDirectory])
  assert.deepEqual(result.value.removedCacheFiles, [fixture.cachePath])
  assert.deepEqual(result.value.removedLogDirectories, [
    path.join(fixture.dshHome, 'sessions', '--project-a--'),
  ])
  await assert.rejects(fs.access(fixture.sessionDirectory))
  await assert.rejects(fs.access(fixture.cachePath))
  assert.equal(fixture.workspaces.length, 1)
  assert.deepEqual(fixture.workspace.sessionIds, [])
  assert.equal((await fs.stat(fixture.projectPath)).isDirectory(), true)
  assert.equal((await fs.stat(path.join(fixture.projectPath, 'keep-me.txt'))).isFile(), true)
})

test('delete-session removes a session-folder link without touching its target', async (t) => {
  const fixture = await createFixture(t)
  const targetDirectory = path.join(fixture.root, 'outside-session-target')
  const targetFile = path.join(targetDirectory, 'keep-outside.txt')
  await fs.mkdir(targetDirectory, { recursive: true })
  await fs.writeFile(targetFile, 'outside session data')

  const nestedDirectory = path.join(fixture.sessionDirectory, 'nested')
  await fs.mkdir(nestedDirectory, { recursive: true })
  const linkPath = path.join(nestedDirectory, 'outside-link')
  try {
    await fs.symlink(targetDirectory, linkPath, process.platform === 'win32' ? 'junction' : 'dir')
  } catch (error) {
    if (error?.code === 'EPERM' || error?.code === 'EACCES') {
      t.skip('Creating links is not permitted in this environment.')
      return
    }
    throw error
  }

  const result = await fixture.call('delete-session', { sessionId: 'session-test-1' })

  assert.equal(result.ok, true)
  await assert.rejects(fs.access(fixture.sessionDirectory))
  assert.equal(await fs.readFile(targetFile, 'utf8'), 'outside session data')
})

test('delete-session refuses a live session', async (t) => {
  const fixture = await createFixture(t)
  fixture.liveSessions.add('session-test-1')
  const result = await fixture.call('delete-session', { sessionId: 'session-test-1' })

  assert.equal(result.ok, false)
  assert.equal(result.error.code, 'project-files/session-active')
  assert.deepEqual(fixture.workspace.sessionIds, ['session-test-1'])
  assert.equal((await fs.stat(fixture.sessionDirectory)).isDirectory(), true)
})

test('delete-session refuses a session whose background work is still active', async (t) => {
  const fixture = await createFixture(t)
  fixture.activity['session-test-1'] = [{ kind: 'subagent', items: [{ id: 'child-1' }] }]
  const result = await fixture.call('delete-session', { sessionId: 'session-test-1' })

  assert.equal(result.ok, false)
  assert.equal(result.error.code, 'project-files/session-active')
  assert.deepEqual(fixture.workspace.sessionIds, ['session-test-1'])
  assert.equal((await fs.stat(fixture.sessionDirectory)).isDirectory(), true)
})

test('delete-session reports a missing session', async (t) => {
  const fixture = await createFixture(t)
  const result = await fixture.call('delete-session', { sessionId: 'session-missing' })
  assert.equal(result.ok, false)
  assert.equal(result.error.code, 'project-files/session-not-found')
})

test('a project only owns its workspace account, not same-directory ungrouped sessions', async (t) => {
  const fixture = await createFixture(t)
  const otherId = 'session-other-1'
  const otherDirectory = path.join(fixture.dshHome, 'sessions', '--project-a--', otherId)
  const otherLog = path.join(otherDirectory, 'session.v4.jsonl.zstd')
  const otherCache = path.join(
    fixture.dshHome, 'storages', 'session_projcache', 'sessions', `${otherId}.json`,
  )
  await fs.mkdir(otherDirectory, { recursive: true })
  await fs.writeFile(otherLog, 'other')
  await fs.writeFile(otherCache, '{"other":true}')
  fixture.snapshots.push({
    header: { id: otherId, cwd: fixture.projectPath, createdAt: 2 },
    location: { kind: 'jsonl', path: otherLog },
    sizeBytes: 5,
  })

  const before = await fixture.call('list')
  assert.equal(before.ok, true)
  const ungrouped = before.value.sessions.find(session => session.id === otherId)
  assert.equal(ungrouped.projectId, null)
  assert.equal(before.value.sessions.length, 2)

  const result = await fixture.call('delete', {
    workspaceId: fixture.workspace.id,
    deleteDirectory: false,
  })

  assert.equal(result.ok, true)
  assert.deepEqual(result.value.removedSessionIds, ['session-test-1'])
  await assert.rejects(fs.access(fixture.sessionDirectory))
  assert.equal((await fs.stat(otherDirectory)).isDirectory(), true)
  assert.equal((await fs.stat(otherCache)).isFile(), true)
  assert.equal(fixture.workspaces.length, 0)
})

test('folder deletion is refused while an ungrouped session in that folder has active work', async (t) => {
  const fixture = await createFixture(t)
  const otherId = 'session-other-active'
  const otherDirectory = path.join(fixture.dshHome, 'sessions', '--project-a--', otherId)
  const otherLog = path.join(otherDirectory, 'session.v4.jsonl.zstd')
  const otherCache = path.join(
    fixture.dshHome, 'storages', 'session_projcache', 'sessions', `${otherId}.json`,
  )
  await fs.mkdir(otherDirectory, { recursive: true })
  await fs.writeFile(otherLog, 'other')
  await fs.writeFile(otherCache, '{"other":true}')
  fixture.snapshots.push({
    header: { id: otherId, cwd: fixture.projectPath, createdAt: 2 },
    location: { kind: 'jsonl', path: otherLog },
    sizeBytes: 5,
  })
  fixture.activity[otherId] = [{ kind: 'schedule', items: [{ id: 'reminder-1' }] }]

  const result = await fixture.call('delete', {
    workspaceId: fixture.workspace.id,
    deleteDirectory: true,
    confirmPath: fixture.projectPath,
  })

  assert.equal(result.ok, false)
  assert.equal(result.error.code, 'project-files/active-sessions')
  assert.equal(fixture.workspaces.length, 1)
  assert.equal((await fs.stat(fixture.projectPath)).isDirectory(), true)
  assert.equal((await fs.stat(fixture.sessionDirectory)).isDirectory(), true)
  assert.equal((await fs.stat(otherDirectory)).isDirectory(), true)
})

test('list exposes sessions with background work and their project count', async (t) => {
  const fixture = await createFixture(t)
  fixture.activity['session-test-1'] = [{ kind: 'schedule', items: [{ id: 'reminder-1' }] }]

  const result = await fixture.call('list')
  assert.equal(result.ok, true)
  assert.equal(result.value.sessions[0].blocked, true)
  assert.equal(result.value.projects[0].blockedSessionCount, 1)
})

test('a session without a title is listed with a null title for the UI fallback', async (t) => {
  const fixture = await createFixture(t, { titles: {} })
  const result = await fixture.call('list')
  assert.equal(result.ok, true)
  assert.equal(result.value.sessions[0].title, null)
})

test('sessions are ordered by last-modified time, newest first', async (t) => {
  const fixture = await createFixture(t)
  const oldTime = new Date('2025-01-01T00:00:00.000Z')
  const newTime = new Date('2025-02-01T00:00:00.000Z')
  await fs.utimes(fixture.logPath, oldTime, oldTime)

  const newerId = 'session-newer'
  const newerDirectory = path.join(fixture.dshHome, 'sessions', '--project-a--', newerId)
  const newerLog = path.join(newerDirectory, 'session.v4.jsonl.zstd')
  await fs.mkdir(newerDirectory, { recursive: true })
  await fs.writeFile(newerLog, 'newer log')
  await fs.utimes(newerLog, newTime, newTime)
  fixture.snapshots.push({
    header: { id: newerId, cwd: fixture.projectPath, createdAt: 2 },
    location: { kind: 'jsonl', path: newerLog },
    sizeBytes: 9,
  })

  const result = await fixture.call('list')
  assert.equal(result.ok, true)
  assert.equal(result.value.sessions[0].id, newerId)
  assert.equal(result.value.sessions[1].id, 'session-test-1')
})

test('a failed folder removal keeps the project registration and can be retried', async (t) => {
  const fixture = await createFixture(t)
  const originalRmdir = fs.rmdir
  const comparable = value => process.platform === 'win32'
    ? path.resolve(value).toLowerCase()
    : path.resolve(value)
  let firstResult

  fs.rmdir = async (target, options) => {
    if (typeof target === 'string' && comparable(target) === comparable(fixture.projectPath)) {
      const error = new Error('simulated busy folder')
      error.code = 'EBUSY'
      throw error
    }
    return originalRmdir.call(fs, target, options)
  }
  try {
    firstResult = await fixture.call('delete', {
      workspaceId: fixture.workspace.id,
      deleteDirectory: true,
      confirmPath: fixture.projectPath,
    })
  } finally {
    fs.rmdir = originalRmdir
  }

  assert.equal(firstResult.ok, false)
  assert.equal(firstResult.error.code, 'project-files/folder-delete-failed')
  assert.equal(fixture.workspaces.length, 1)
  assert.equal((await fs.stat(fixture.projectPath)).isDirectory(), true)
  await assert.rejects(fs.access(fixture.sessionDirectory))
  await assert.rejects(fs.access(fixture.cachePath))

  const retry = await fixture.call('delete', {
    workspaceId: fixture.workspace.id,
    deleteDirectory: true,
    confirmPath: fixture.projectPath,
  })
  assert.equal(retry.ok, true)
  assert.equal(fixture.workspaces.length, 0)
  await assert.rejects(fs.access(fixture.projectPath))
})
