window.__ModuleLoader__.load({
  id: 'dsh-project-files',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useRef, useState } = React

    const CHANNEL = '/dsh-project-files'
    const NS = 'projectFiles'

    const zh = {
      nav: '项目文件',
      title: '项目文件',
      subtitle: '查看项目与会话的保存路径，按需清理项目、会话及其相关数据。',
      refresh: '刷新',
      refreshing: '刷新中…',
      loading: '正在读取项目与会话…',
      loadFailed: '无法读取项目与会话列表。',
      retry: '重试',
      summary: '项目：{projects} · 会话：{sessions} · DSH 会话文件：{size}',
      viewSwitchLabel: '内容视图',
      tabProjects: '项目',
      tabSessions: '会话',
      emptyTitle: '还没有已登记的项目',
      emptyBody: '在左侧添加工作区后，这里会显示它的文件夹路径和 DSH 文件位置。',
      emptySessionsTitle: '还没有会话文件',
      emptySessionsBody: '开始会话后，这里会显示每个会话的日志、缓存路径和所属项目。',
      projectFolder: '项目文件夹',
      copyPath: '复制项目文件夹路径',
      copyLabel: '复制路径',
      copied: '已复制路径',
      copyFailed: '复制失败，请手动选择路径。',
      statusMissing: '文件夹缺失',
      blockedSessions: '有运行中的工作：{n}',
      backgroundWork: '后台工作',
      sessionsCount: '会话：{n}',
      dshSize: 'DSH 文件：{size}',
      updated: '更新于 {date}',
      sessionUpdated: '最近修改：{date}',
      lastModified: '最近修改',
      fileDetails: '文件明细',
      hideFileDetails: '收起文件明细',
      dshFiles: 'DSH 相关文件',
      registryEntry: '项目登记',
      registryId: '项目 ID：{id}',
      sessionFiles: '会话文件',
      noSessions: '尚未发现已保存的会话文件。',
      active: '活动中',
      sessionLog: '日志',
      sessionLogDirectory: '会话文件夹',
      sessionCache: '缓存',
      notOnDisk: '尚未写入磁盘',
      storageTitle: 'DSH 存储位置',
      dshHome: 'DSH 数据目录',
      sessionsRoot: '会话日志根目录',
      workspaceRegistry: '项目登记文件',
      projectionCache: '会话缓存目录',
      deleteProject: '删除项目',
      deleteSession: '删除会话',
      modalTitle: '删除项目“{name}”？',
      modalTitleSession: '删除会话“{name}”？',
      modalIntro: '请确认要删除的内容。此操作不可撤销。',
      modalSummary: '将清理：',
      removeRegistry: 'DSH 项目登记',
      removeSessions: '会话日志：{n} 个会话',
      removeCaches: '会话投影缓存',
      removeFolderOptional: '项目文件夹（仅在勾选后）',
      removeSessionFromProject: '从项目中移除该会话',
      removeSessionLogs: '会话文件夹及其中当前内容',
      removeSessionCache: '会话投影缓存',
      removeSessionEmptyLogDir: '变空的会话日志目录',
      removeArchivePin: '相关会话的归档与置顶记录',
      sessionIdLabel: '会话 ID',
      sessionName: '会话名称',
      untitledSession: '未命名会话',
      projectLabel: '项目',
      ungrouped: '未分组',
      defaultWorkspace: '默认工作区',
      folderAlreadyMissing: '项目文件夹已不存在',
      deleteFolderLabel: '同时删除磁盘上的项目文件夹',
      deleteFolderWarning: '将永久删除该文件夹及其中当前存在的所有文件和子文件夹：{path}',
      folderScopeNote: '只删除该文件夹中当前存在的文件和子文件夹；已经移出该文件夹的文件不会删除。符号链接或目录联接只删除链接本身，不会删除它指向的目标。',
      confirmFolderLabel: '输入项目文件夹的完整路径以确认',
      confirmFolderPlaceholder: '粘贴或输入完整路径',
      confirmMismatch: '输入的路径与项目文件夹不一致。',
      activeBlockedNote: '该项目仍有正在运行或排队的工作。删除前请先停止并关闭相关会话。',
      sessionActiveBlockedNote: '该会话仍有正在运行或排队的工作。先停止并关闭它，再删除。',
      projectDeleteNote: '不会删除共享附件、worktree、定时任务或其他工具保存的文件；未归入本项目的同目录会话也不会被清理。',
      sessionDeleteNote: '不会删除项目文件夹、项目登记或其他会话；共享附件、worktree、定时任务以及子会话/分支会话也不会自动删除。',
      sessionScopeNote: '会话文件夹只删除其中当前存在的内容；其中的符号链接或目录联接只删除链接本身，不会跟随到目标。删除会话不会删除项目工作区中的文件。',
      cancel: '取消',
      close: '关闭',
      closeNotice: '关闭提示',
      deleting: '正在删除…',
      confirmDelete: '确认删除',
      sessionProjectLabel: '项目：{title}',
      errForbidden: '只有当前 DSH 的所有者可以管理项目文件。',
      errNotFound: '项目不存在或已被删除。',
      errActive: '该项目仍有活动的会话或后台工作，请先停止并关闭它们后再删除。',
      errActiveWithIds: '该项目仍有活动的会话或后台工作（会话：{ids}），请先停止并关闭它们后再删除。',
      errSessionActive: '该会话仍有正在运行或排队的工作，请先停止并关闭它后再删除。',
      errSessionActiveWithIds: '该会话仍有正在运行或排队的工作（会话：{ids}），请先停止并关闭它后再删除。',
      errSessionNotFound: '会话不存在或已被删除。',
      errConfirmPath: '输入的路径与项目文件夹不一致。',
      errUnsafe: '该文件夹包含 DSH 或系统正在使用的目录，或属于受保护的位置，不能整目录删除。你可以取消勾选后只清理 DSH 数据。',
      errPartial: '部分会话文件未能删除，项目登记已保留。请关闭占用这些文件的程序后重试。',
      errSessionPartial: '部分会话文件未能删除。请关闭占用这些文件的程序后重试。',
      errDeleteFailed: '删除项目时发生错误，请稍后重试。',
      errFolderDeleteFailed: '项目文件夹未能删除，项目登记已保留。请关闭占用文件的程序后重试。',
      errSessionDeleteFailed: '删除会话时发生错误，请稍后重试。',
      errBadRequest: '请求无效。',
      errCancelled: '操作已取消。',
      errInternal: '操作失败，请稍后重试。',
      deleted: '已删除“{name}”，并清理了 {n} 个会话。',
      deletedWithFolder: '已删除“{name}”及其项目文件夹。',
      deletedWithWarning: '已删除“{name}”，但有文件未能清理：{message}',
      deletedSession: '已删除会话“{name}”，并清理了相关文件。',
      deletedSessionWithWarning: '会话“{name}”已删除，但有文件未能清理：{message}',
    }

    const en = {
      nav: 'Project files',
      title: 'Project files',
      subtitle: 'See where projects and sessions are saved and clean up their related DSH data.',
      refresh: 'Refresh',
      refreshing: 'Refreshing…',
      loading: 'Reading projects and sessions…',
      loadFailed: 'Could not read the project and session list.',
      retry: 'Retry',
      summary: 'Projects: {projects} · Sessions: {sessions} · DSH session files: {size}',
      viewSwitchLabel: 'Content view',
      tabProjects: 'Projects',
      tabSessions: 'Sessions',
      emptyTitle: 'No projects yet',
      emptyBody: 'Add a workspace from the sidebar and its folder path and DSH file locations will appear here.',
      emptySessionsTitle: 'No session files yet',
      emptySessionsBody: 'Start a session and its log, cache paths, and project will appear here.',
      projectFolder: 'Project folder',
      copyPath: 'Copy project folder path',
      copyLabel: 'Copy path',
      copied: 'Path copied',
      copyFailed: 'Copy failed. Select the path manually.',
      statusMissing: 'Folder missing',
      blockedSessions: 'Running work: {n}',
      backgroundWork: 'Background work',
      sessionsCount: 'Sessions: {n}',
      dshSize: 'DSH files: {size}',
      updated: 'Updated {date}',
      sessionUpdated: 'Last modified: {date}',
      lastModified: 'Updated',
      fileDetails: 'File details',
      hideFileDetails: 'Hide file details',
      dshFiles: 'Related DSH files',
      registryEntry: 'Project registration',
      registryId: 'Project ID: {id}',
      sessionFiles: 'Session files',
      noSessions: 'No saved session files were found.',
      active: 'Active',
      sessionLog: 'Log',
      sessionLogDirectory: 'Session folder',
      sessionCache: 'Cache',
      notOnDisk: 'Not written to disk yet',
      storageTitle: 'DSH storage locations',
      dshHome: 'DSH data home',
      sessionsRoot: 'Session logs root',
      workspaceRegistry: 'Workspace registry file',
      projectionCache: 'Session cache folder',
      deleteProject: 'Delete project',
      deleteSession: 'Delete session',
      modalTitle: 'Delete project “{name}”?',
      modalTitleSession: 'Delete session “{name}”?',
      modalIntro: 'Confirm what will be removed. This cannot be undone.',
      modalSummary: 'Will be cleaned up:',
      removeRegistry: 'DSH project registration',
      removeSessions: 'Session logs: {n}',
      removeCaches: 'Session projection cache',
      removeFolderOptional: 'Project folder (only when ticked)',
      removeSessionFromProject: 'Remove this session from its project',
      removeSessionLogs: 'Session folder and its current contents',
      removeSessionCache: 'Session projection cache',
      removeSessionEmptyLogDir: 'Session log directory when it becomes empty',
      removeArchivePin: 'Archive and pin references',
      sessionIdLabel: 'Session ID',
      sessionName: 'Session name',
      untitledSession: 'Untitled session',
      projectLabel: 'Project',
      ungrouped: 'Ungrouped',
      defaultWorkspace: 'Default workspace',
      folderAlreadyMissing: 'Project folder is already missing',
      deleteFolderLabel: 'Also delete the project folder from disk',
      deleteFolderWarning: 'This permanently deletes the folder and all files and subfolders currently inside it: {path}',
      folderScopeNote: 'Only files and subfolders currently inside that folder are removed; files already moved out of it are kept. Symbolic links and junctions are removed as links only, and their targets are kept.',
      confirmFolderLabel: 'Type the full project folder path to confirm',
      confirmFolderPlaceholder: 'Paste or type the full path',
      confirmMismatch: 'The path does not match the project folder.',
      activeBlockedNote: 'This project still has running or queued work. Stop and close the related sessions before deleting.',
      sessionActiveBlockedNote: 'This session still has running or queued work. Stop and close it before deleting.',
      projectDeleteNote: 'Shared attachments, worktrees, reminders, and files owned by other tools are not removed; same-directory sessions not grouped under this project are not cleaned either.',
      sessionDeleteNote: 'The project folder, project registration, and other sessions are not removed; shared attachments, worktrees, reminders, and child/branch sessions are not removed automatically either.',
      sessionScopeNote: 'Session-folder cleanup removes only what is currently inside that folder. Symbolic links and junctions inside it are removed as links only and are never followed. Deleting a session never removes files in the project workspace.',
      cancel: 'Cancel',
      close: 'Close',
      closeNotice: 'Dismiss message',
      deleting: 'Deleting…',
      confirmDelete: 'Delete project',
      sessionProjectLabel: 'Project: {title}',
      errForbidden: 'Only the owner of this DSH instance can manage project files.',
      errNotFound: 'The project does not exist or was already deleted.',
      errActive: 'This project still has active sessions or background work. Stop and close them before deleting it.',
      errActiveWithIds: 'This project still has active sessions or background work (sessions: {ids}). Stop and close them before deleting it.',
      errSessionActive: 'This session still has active or queued work. Stop and close it before deleting it.',
      errSessionActiveWithIds: 'This session still has active or queued work (sessions: {ids}). Stop and close it before deleting it.',
      errSessionNotFound: 'The session does not exist or was already deleted.',
      errConfirmPath: 'The path does not match the project folder.',
      errUnsafe: 'This folder contains or belongs to DSH or the operating system, or is otherwise protected, so it cannot be removed recursively. Untick the folder option to clean only DSH data.',
      errPartial: 'Some session files could not be removed, so the project registration was kept. Close programs using those files and try again.',
      errSessionPartial: 'Some session files could not be removed. Close programs using them and try again.',
      errDeleteFailed: 'Something went wrong while deleting the project. Try again later.',
      errFolderDeleteFailed: 'The project folder could not be deleted, so the project registration was kept. Close programs using it and try again.',
      errSessionDeleteFailed: 'Something went wrong while deleting the session. Try again later.',
      errBadRequest: 'The request was invalid.',
      errCancelled: 'The operation was cancelled.',
      errInternal: 'The operation failed. Try again later.',
      deleted: 'Deleted “{name}”. Sessions cleaned: {n}.',
      deletedWithFolder: 'Deleted “{name}” and its project folder.',
      deletedWithWarning: 'Deleted “{name}”, but some files could not be cleaned up: {message}',
      deletedSession: 'Deleted session “{name}” and cleaned up its related files.',
      deletedSessionWithWarning: 'Deleted session “{name}”, but some files could not be cleaned up: {message}',
    }

    const styles = `
.pf-page {
  --pf-inset: clamp(24px, 4vw, 48px);
  box-sizing: border-box;
  height: 100%;
  overflow-y: auto;
  padding: 28px var(--pf-inset) 48px;
  color: var(--dsw-alias-label-primary);
}
html[data-platform='darwin'] .pf-page {
  padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px));
}
.pf-inner {
  width: 100%;
  max-width: 960px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.pf-page button,
.pf-modal-root button {
  font: inherit;
  color: inherit;
}
.pf-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}
.pf-head-main {
  flex: 1 1 320px;
  min-width: 0;
}
.pf-title {
  margin: 0;
  font-size: 20px;
  line-height: 28px;
  font-weight: 500;
}
.pf-subtitle {
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.pf-summary {
  margin: 4px 0 0;
  font-size: 12.5px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.pf-head-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  flex: 0 1 auto;
}
.pf-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  box-sizing: border-box;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
  cursor: pointer;
}
@media (hover: hover) {
  .pf-btn:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}
.pf-btn:active:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-active);
}
.pf-btn:disabled {
  opacity: 0.55;
  cursor: default;
}
.pf-btn-danger {
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 30%, transparent);
  color: var(--dsw-alias-state-error-primary);
  background: transparent;
}
@media (hover: hover) {
  .pf-btn-danger:hover:not(:disabled) {
    background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent);
  }
}
.pf-btn-danger-solid {
  border-color: transparent;
  background: var(--dsw-alias-state-error-primary);
  color: var(--dsw-alias-label-on-color);
}
@media (hover: hover) {
  .pf-btn-danger-solid:hover:not(:disabled) {
    background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 88%, var(--dsw-alias-label-primary));
  }
}
.pf-btn-quiet {
  border-color: transparent;
  background: transparent;
  color: var(--dsw-alias-brand-primary);
  padding: 0 8px;
}
.pf-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
}
@media (hover: hover) {
  .pf-icon-btn:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-primary);
  }
}
.pf-icon-btn:disabled {
  opacity: 0.5;
  cursor: default;
}
.pf-copy-btn {
  width: 24px;
  height: 24px;
}
.pf-icon-btn-copied {
  color: var(--dsw-alias-state-success-primary);
}
.pf-icon-btn-failed {
  color: var(--dsw-alias-state-error-primary);
}
.pf-page button:focus-visible,
.pf-modal-root button:focus-visible,
.pf-modal-root input:focus-visible,
.pf-page summary:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.pf-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}
.pf-tabs {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 2px;
  width: fit-content;
  padding: 2px;
  box-sizing: border-box;
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-layer-2);
}
.pf-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 12px;
  border: 0;
  border-radius: calc(var(--dsw-radius-sm) - 2px);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
@media (hover: hover) {
  .pf-tab:hover:not([aria-selected='true']) {
    color: var(--dsw-alias-label-primary);
    background: var(--dsw-alias-interactive-bg-hover);
  }
}
.pf-tab[aria-selected='true'] {
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: var(--dsw-elevation-soft, none);
  font-weight: 500;
}
.pf-tab-count {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  box-sizing: border-box;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 18px;
  text-align: center;
}
.pf-tab[aria-selected='true'] .pf-tab-count {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent);
  color: var(--dsw-alias-brand-primary);
}
.pf-notice {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  box-sizing: border-box;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
}
.pf-notice-success {
  border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 28%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 9%, transparent);
}
.pf-notice-warn {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 28%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, transparent);
}
.pf-notice-error {
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 28%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent);
}
.pf-notice-text {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}
.pf-notice-icon {
  flex: none;
  margin-top: 3px;
  color: var(--dsw-alias-label-secondary);
}
.pf-notice-success .pf-notice-icon {
  color: var(--dsw-alias-state-success-primary);
}
.pf-notice-warn .pf-notice-icon {
  color: var(--dsw-alias-state-warn-primary);
}
.pf-notice-error .pf-notice-icon {
  color: var(--dsw-alias-state-error-primary);
}
.pf-notice-close {
  flex: none;
  width: 22px;
  height: 22px;
  margin: -1px -2px 0 0;
}
.pf-loading,
.pf-error {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 48px 20px;
  box-sizing: border-box;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg);
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 20px;
  text-align: center;
}
.pf-error {
  flex-direction: column;
  color: var(--dsw-alias-label-primary);
}
.pf-error-text {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  overflow-wrap: anywhere;
}
.pf-spinner {
  width: 16px;
  height: 16px;
  box-sizing: border-box;
  border: 2px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 22%, transparent);
  border-top-color: var(--dsw-alias-brand-primary);
  border-radius: 50%;
  animation: pf-spin 900ms linear infinite;
}
@keyframes pf-spin {
  to { transform: rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  .pf-spinner { animation: none; }
}
.pf-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 48px 20px;
  box-sizing: border-box;
  border: 0.5px dashed var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg);
  text-align: center;
}
.pf-empty-icon {
  color: var(--dsw-alias-label-tertiary);
  margin-bottom: 4px;
}
.pf-empty-title {
  margin: 0;
  font-size: 14px;
  line-height: 22px;
  font-weight: 500;
}
.pf-empty-body {
  max-width: 420px;
  margin: 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.pf-projects {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.pf-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  box-sizing: border-box;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-layer-1);
}
.pf-card-head {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.pf-title-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}
.pf-card-title {
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  overflow-wrap: anywhere;
}
.pf-meta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 10px;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.pf-meta-separator {
  color: var(--dsw-alias-border-l3);
}
.pf-chip {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 7px;
  box-sizing: border-box;
  border-radius: 999px;
  font-size: 11px;
  line-height: 20px;
  white-space: nowrap;
}
.pf-chip-warn {
  color: var(--dsw-alias-state-warn-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, transparent);
}
.pf-chip-active {
  color: var(--dsw-alias-state-success-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent);
}
.pf-path-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
}
.pf-path-label {
  flex: none;
  width: 80px;
  padding-top: 4px;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary);
}
.pf-path-value {
  flex: 1;
  min-width: 0;
  padding: 4px 8px;
  box-sizing: border-box;
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace;
  font-size: 12px;
  line-height: 20px;
  overflow-wrap: anywhere;
}
.pf-card-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}
.pf-session-card-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}
.pf-session-card-heading {
  margin: 0;
  min-width: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
  overflow-wrap: anywhere;
}
.pf-session-id-line {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  min-width: 0;
}
.pf-session-id-line .pf-session-kind {
  width: 56px;
}
.pf-session-id-sub {
  flex: 1;
  min-width: 0;
  color: var(--dsw-alias-label-tertiary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace;
  font-size: 11px;
  line-height: 18px;
  overflow-wrap: anywhere;
}
.pf-session-time {
  flex: 1;
  min-width: 0;
  color: var(--dsw-alias-label-tertiary);
  font-size: 11px;
  line-height: 18px;
}
.pf-session-card-actions {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
}
.pf-session-paths {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.pf-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 12px;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
}
.pf-details-title {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
  color: var(--dsw-alias-label-secondary);
}
.pf-file-group {
  display: grid;
  grid-template-columns: 112px minmax(0, 1fr);
  gap: 8px;
  min-width: 0;
}
.pf-file-label {
  padding-top: 2px;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary);
}
.pf-file-value {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.pf-code {
  color: var(--dsw-alias-label-secondary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace;
  font-size: 12px;
  line-height: 20px;
  overflow-wrap: anywhere;
}
.pf-code-row {
  display: flex;
  align-items: flex-start;
  gap: 4px;
  min-width: 0;
}
.pf-code-row .pf-code {
  flex: 1;
  min-width: 0;
}
.pf-code-row .pf-copy-btn {
  flex: none;
}
.pf-muted {
  margin: 0;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary);
}
.pf-sessions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.pf-session {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 8px 10px;
  box-sizing: border-box;
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-layer-2);
}
.pf-session-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 8px;
  min-width: 0;
}
.pf-session-name {
  min-width: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
  overflow-wrap: anywhere;
}
.pf-session-size {
  margin-left: auto;
  font-size: 11px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
  white-space: nowrap;
}
.pf-session-line {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  min-width: 0;
}
.pf-session-line > .pf-code {
  flex: 1;
  min-width: 0;
}
.pf-session-line .pf-copy-btn {
  flex: none;
}
.pf-session-kind {
  flex: none;
  width: 28px;
  padding-top: 1px;
  font-size: 11px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.pf-storage {
  padding-top: 16px;
  border-top: 0.5px solid var(--dsw-alias-border-l2);
}
.pf-storage summary {
  width: fit-content;
  cursor: pointer;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.pf-storage-paths {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
}
.pf-storage-paths .pf-path-label {
  width: 140px;
}
.pf-modal-root {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  padding: max(24px, var(--dsh-frame-overlay-top, 24px)) 24px;
}
.pf-modal-mask {
  position: absolute;
  inset: var(--dsh-frame-chrome-top, 0px) 0 0;
  background: var(--dsw-alias-bg-mask-1);
  backdrop-filter: var(--dsw-mask-blur, blur(0px));
  -webkit-backdrop-filter: var(--dsw-mask-blur, blur(0px));
}
.pf-dialog {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: min(520px, 100%);
  max-height: 100%;
  box-sizing: border-box;
  padding: 22px 24px 20px;
  overflow-y: auto;
  border: 0;
  border-radius: var(--dsw-radius-panel, var(--dsw-radius-lg));
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  box-shadow: var(--dsw-elevation-prominent);
}
.pf-dialog:focus {
  outline: none;
}
.pf-dialog-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}
.pf-dialog-title-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
}
.pf-dialog-icon {
  flex: none;
  margin-top: 3px;
  color: var(--dsw-alias-state-warn-primary);
}
.pf-dialog-title {
  margin: 0;
  font-size: 16px;
  line-height: 24px;
  font-weight: 500;
  overflow-wrap: anywhere;
}
.pf-dialog-intro {
  margin: 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.pf-dialog-section-label {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
  color: var(--dsw-alias-label-secondary);
}
.pf-dialog-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  padding: 10px 12px;
  box-sizing: border-box;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-layer-1);
}
.pf-dialog-info-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  min-width: 0;
}
.pf-dialog-info-label {
  flex: none;
  width: 90px;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-tertiary);
}
.pf-dialog-info-value {
  flex: 1;
  min-width: 0;
  font-size: 12px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
  overflow-wrap: anywhere;
}
.pf-summary-list {
  margin: 6px 0 0;
  padding-left: 20px;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.pf-summary-list li + li {
  margin-top: 2px;
}
.pf-check-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  cursor: pointer;
}
.pf-check-row input {
  flex: none;
  width: 16px;
  height: 16px;
  margin: 2px 0 0;
  accent-color: var(--dsw-alias-brand-primary);
}
.pf-warning-box {
  margin-top: 8px;
  padding: 10px 12px;
  box-sizing: border-box;
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 30%, transparent);
  border-radius: var(--dsw-radius-sm);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent);
  color: var(--dsw-alias-label-primary);
  font-size: 12.5px;
  line-height: 19px;
  overflow-wrap: anywhere;
}
.pf-confirm-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 10px;
}
.pf-confirm-field label {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.pf-confirm-field input {
  width: 100%;
  height: 34px;
  padding: 0 10px;
  box-sizing: border-box;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace;
  font-size: 12px;
  line-height: 20px;
}
.pf-confirm-field input::placeholder {
  color: var(--dsw-alias-label-tertiary);
}
.pf-field-hint {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-state-error-primary);
}
.pf-dialog-error {
  margin: 0;
  padding: 9px 11px;
  box-sizing: border-box;
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 28%, transparent);
  border-radius: var(--dsw-radius-sm);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 9%, transparent);
  color: var(--dsw-alias-label-primary);
  font-size: 12.5px;
  line-height: 19px;
  overflow-wrap: anywhere;
}
.pf-dialog-note {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-tertiary);
}
.pf-active-note {
  margin: 0;
  padding: 9px 11px;
  box-sizing: border-box;
  border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 28%, transparent);
  border-radius: var(--dsw-radius-sm);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 9%, transparent);
  color: var(--dsw-alias-label-primary);
  font-size: 12.5px;
  line-height: 19px;
}
.pf-dialog-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 4px;
}
.pf-panel {
  min-width: 0;
}
@media (max-width: 767px) {
  .pf-page {
    --pf-inset: 20px;
    padding-top: 20px;
  }
  html[data-platform='darwin'] .pf-page {
    padding-top: calc(20px + var(--dsh-frame-top-clearance, 0px));
  }
}
@media (max-width: 560px) {
  .pf-file-group {
    grid-template-columns: 1fr;
    gap: 2px;
  }
  .pf-path-label {
    width: 60px;
  }
  .pf-storage-paths .pf-path-row {
    flex-direction: column;
    gap: 2px;
  }
  .pf-storage-paths .pf-path-label {
    width: auto;
    padding-top: 0;
  }
  .pf-dialog {
    padding: 18px 16px 16px;
  }
  .pf-modal-root {
    padding: 16px;
  }
}
`

    /** @param {unknown} value */
    function formatBytes(value) {
      const bytes = typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0
      if (bytes < 1024) return `${Math.round(bytes)} B`
      const units = ['KB', 'MB', 'GB', 'TB']
      let size = bytes / 1024
      let index = 0
      while (size >= 1024 && index < units.length - 1) {
        size /= 1024
        index += 1
      }
      const rounded = size >= 100 ? Math.round(size) : Math.round(size * 10) / 10
      return `${rounded} ${units[index]}`
    }

    /** @param {unknown} value */
    function formatDate(value) {
      if (typeof value !== 'string' && typeof value !== 'number') return ''
      if (typeof value === 'string' && value === '') return ''
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return ''
      try {
        return new Intl.DateTimeFormat(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }).format(date)
      } catch {
        return date.toLocaleDateString()
      }
    }

    /** @param {string} title @param {(key: string, vars?: Record<string, unknown>) => string} t */
    function displayProjectTitle(title, t) {
      return title === 'default-workspace' ? t('defaultWorkspace') : title
    }

    /** @param {any} session @param {(key: string, vars?: Record<string, unknown>) => string} t */
    function sessionDisplayName(session, t) {
      const title = typeof session?.title === 'string' ? session.title.trim() : ''
      return title === '' ? t('untitledSession') : title
    }

    /** @param {string} input @param {string} expected @param {string | undefined} platform */
    function confirmPathMatches(input, expected, platform) {
      const candidate = input.trim()
      return platform === 'win32'
        ? candidate.toLowerCase() === expected.toLowerCase()
        : candidate === expected
    }

    /** @param {any} error */
    function activeIds(error) {
      const active = error?.details?.active
      if (Array.isArray(active)) {
        const ids = active
          .map(item => item !== null && typeof item === 'object' && typeof item.sessionId === 'string'
            ? item.sessionId
            : null)
          .filter(id => id !== null)
        if (ids.length > 0) {
          return ids.slice(0, 3).join(', ') + (ids.length > 3 ? ` +${ids.length - 3}` : '')
        }
      }
      return typeof error?.details?.sessionId === 'string' ? error.details.sessionId : ''
    }

    /** @param {any} error @param {(key: string, vars?: Record<string, unknown>) => string} t */
    function errorText(error, t) {
      switch (error?.code) {
        case 'project-files/forbidden': return t('errForbidden')
        case 'project-files/not-found': return t('errNotFound')
        case 'project-files/active-sessions': {
          const ids = activeIds(error)
          return ids === '' ? t('errActive') : t('errActiveWithIds', { ids })
        }
        case 'project-files/session-active': {
          const ids = activeIds(error)
          return ids === '' ? t('errSessionActive') : t('errSessionActiveWithIds', { ids })
        }
        case 'project-files/session-not-found': return t('errSessionNotFound')
        case 'project-files/confirm-path': return t('errConfirmPath')
        case 'project-files/unsafe-directory': return t('errUnsafe')
        case 'project-files/partial-cleanup': return t('errPartial')
        case 'project-files/session-partial-cleanup': return t('errSessionPartial')
        case 'project-files/delete-failed': return t('errDeleteFailed')
        case 'project-files/folder-delete-failed': return t('errFolderDeleteFailed')
        case 'project-files/session-delete-failed': return t('errSessionDeleteFailed')
        case 'project-files/bad-request': return t('errBadRequest')
        case 'project-files/cancelled': return t('errCancelled')
        case 'project-files/internal': return t('errInternal')
        default: return error?.message || t('errInternal')
      }
    }

    /** @param {string} value */
    async function copyText(value) {
      try {
        if (navigator.clipboard !== undefined && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(value)
          return true
        }
      } catch {
        // Fall back to the selection-based command below.
      }
      try {
        const area = document.createElement('textarea')
        area.value = value
        area.setAttribute('readonly', '')
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        const copied = typeof document.execCommand === 'function' && document.execCommand('copy')
        area.remove()
        return copied === true
      } catch {
        return false
      }
    }

    function Icon({ size = 16, children }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 16 16',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.4,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      }, children)
    }

    function FolderIcon({ size = 16 }) {
      return h(Icon, { size },
        h('path', { d: 'M1.8 4.2c0-.6.5-1.1 1.1-1.1h2.8l1.4 1.4h5c.6 0 1.1.5 1.1 1.1v6.2c0 .6-.5 1.1-1.1 1.1H2.9c-.6 0-1.1-.5-1.1-1.1V4.2Z' }),
        h('path', { d: 'M5 8.2h5.8' }),
      )
    }

    function SessionIcon({ size = 16 }) {
      return h(Icon, { size },
        h('path', { d: 'M2.4 4.2c0-1 .8-1.8 1.8-1.8h7.6c1 0 1.8.8 1.8 1.8v5.2c0 1-.8 1.8-1.8 1.8H7l-2.9 2.3v-2.3H4.2c-1 0-1.8-.8-1.8-1.8V4.2Z' }),
        h('path', { d: 'M5 6.2h6M5 8.4h4' }),
      )
    }

    function CopyIcon({ size = 14 }) {
      return h(Icon, { size },
        h('rect', { x: 5.2, y: 5.2, width: 7.6, height: 8.2, rx: 1.4 }),
        h('path', { d: 'M3.4 10.5V4.3c0-.7.6-1.3 1.3-1.3h5' }),
      )
    }

    function TrashIcon({ size = 14 }) {
      return h(Icon, { size },
        h('path', { d: 'M2.8 4.4h10.4' }),
        h('path', { d: 'M6 4.4V3.1c0-.5.4-.9.9-.9h2.2c.5 0 .9.4.9.9v1.3' }),
        h('path', { d: 'M4.1 4.4l.5 8c0 .7.6 1.2 1.3 1.2h4.2c.7 0 1.3-.5 1.3-1.2l.5-8' }),
        h('path', { d: 'M6.6 7.1v3.9M9.4 7.1v3.9' }),
      )
    }

    function RefreshIcon({ size = 14 }) {
      return h(Icon, { size },
        h('path', { d: 'M13.1 6.2A5.5 5.5 0 1 0 13 10' }),
        h('path', { d: 'M13.2 2.8v3.6H9.6' }),
      )
    }

    function CloseIcon({ size = 14 }) {
      return h(Icon, { size },
        h('path', { d: 'M3.6 3.6l8.8 8.8M12.4 3.6l-8.8 8.8' }),
      )
    }

    function WarningIcon({ size = 16 }) {
      return h(Icon, { size },
        h('path', { d: 'M8 2.4 14 13H2L8 2.4Z' }),
        h('path', { d: 'M8 6v3.2M8 11.2v.1' }),
      )
    }

    function CheckIcon({ size = 14 }) {
      return h(Icon, { size },
        h('path', { d: 'm3.2 8.3 3 3 6.6-6.8' }),
      )
    }

    function ChevronIcon({ size = 14, open = false }) {
      return h(Icon, { size },
        h('path', { d: open ? 'm4 6 4 4 4-4' : 'm6 4 4 4-4 4' }),
      )
    }

    function PanelIcon({ size = 18 }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
      h('path', { d: 'M3.5 7.2A2.2 2.2 0 0 1 5.7 5h3.2l1.7 2h7.7a2.2 2.2 0 0 1 2.2 2.2v7.6a2.2 2.2 0 0 1-2.2 2.2H5.7a2.2 2.2 0 0 1-2.2-2.2V7.2Z' }),
      h('path', { d: 'M8 13h8M8 16h5' }),
      )
    }

    function CopyButton({ value, label, t }) {
      const [state, setState] = useState('idle')
      const timer = useRef(null)

      useEffect(() => () => {
        if (timer.current !== null) window.clearTimeout(timer.current)
      }, [])

      async function handleCopy() {
        if (typeof value !== 'string' || value === '') return
        const copied = await copyText(value)
        setState(copied ? 'copied' : 'failed')
        if (timer.current !== null) window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => { setState('idle') }, 1800)
      }

      const stateClass = state === 'copied'
        ? ' pf-icon-btn-copied'
        : state === 'failed'
          ? ' pf-icon-btn-failed'
          : ''
      const accessibleLabel = state === 'copied'
        ? t('copied')
        : state === 'failed'
          ? t('copyFailed')
          : label
      return h('button', {
        type: 'button',
        className: `pf-icon-btn pf-copy-btn${stateClass}`,
        'aria-label': accessibleLabel,
        title: accessibleLabel,
        onClick: () => { void handleCopy() },
      }, h(state === 'copied' ? CheckIcon : state === 'failed' ? WarningIcon : CopyIcon, { size: 14 }))
    }

    function PathRow({ label, value, t }) {
      if (typeof value !== 'string' || value === '') return null
      return h('div', { className: 'pf-path-row' },
        h('span', { className: 'pf-path-label' }, label),
        h('code', { className: 'pf-path-value' }, value),
        h(CopyButton, { value, label: t('copyLabel'), t }),
      )
    }

    function DialogInfoRow({ label, children }) {
      return h('div', { className: 'pf-dialog-info-row' },
        h('span', { className: 'pf-dialog-info-label' }, label),
        h('div', { className: 'pf-dialog-info-value' }, children),
      )
    }

    function Notice({ notice, onDismiss, t }) {
      if (notice === null) return null
      const IconComponent = notice.kind === 'error' || notice.kind === 'warn' ? WarningIcon : CheckIcon
      return h('div', {
        className: `pf-notice pf-notice-${notice.kind}`,
      },
      h('span', { className: 'pf-notice-icon' }, h(IconComponent, { size: 15 })),
      h('span', { className: 'pf-notice-text' }, notice.message),
      h('button', {
        type: 'button',
        className: 'pf-icon-btn pf-notice-close',
        'aria-label': t('closeNotice'),
        onClick: onDismiss,
      }, h(CloseIcon, { size: 12 })),
      )
    }

    function SessionFiles({ sessions, t }) {
      if (sessions.length === 0) {
        return h('p', { className: 'pf-muted' }, t('noSessions'))
      }
      return h('ul', { className: 'pf-sessions' },
        sessions.map(session => h('li', { className: 'pf-session', key: session.id },
          h('div', { className: 'pf-session-head' },
            h('span', { className: 'pf-session-name' }, sessionDisplayName(session, t)),
            session.active
              ? h('span', { className: 'pf-chip pf-chip-active' }, t('active'))
              : session.blocked
                ? h('span', { className: 'pf-chip pf-chip-warn' }, t('backgroundWork'))
                : null,
            h('span', { className: 'pf-session-size' },
              formatBytes((session.logBytes ?? 0) + (session.cacheBytes ?? 0))),
          ),
          h('div', { className: 'pf-session-id-line' },
            h('span', { className: 'pf-session-kind' }, t('sessionIdLabel')),
            h('code', { className: 'pf-session-id-sub' }, session.id),
          ),
          h('div', { className: 'pf-session-id-line' },
            h('span', { className: 'pf-session-kind' }, t('lastModified')),
            h('span', { className: 'pf-session-time' },
              formatDate(session.updatedAt) || t('notOnDisk')),
          ),
          h('div', { className: 'pf-session-line' },
            h('span', { className: 'pf-session-kind' }, t('sessionLog')),
            h('code', { className: 'pf-code' }, session.logPath || t('notOnDisk')),
            session.logPath
              ? h(CopyButton, { value: session.logPath, label: t('copyLabel'), t })
              : null,
          ),
          session.cachePath !== null && session.cachePath !== undefined
            ? h('div', { className: 'pf-session-line' },
                h('span', { className: 'pf-session-kind' }, t('sessionCache')),
                h('code', { className: 'pf-code' }, session.cachePath),
                h(CopyButton, { value: session.cachePath, label: t('copyLabel'), t }),
              )
            : null,
        )),
      )
    }

    function ProjectCard({
      project,
      sessions,
      t,
      expanded,
      registryPath,
      onToggle,
      onDelete,
    }) {
      const updated = formatDate(project.updatedAt)
      const detailsId = `pf-details-${project.id}`
      const hasBlocked = project.blockedSessionCount > 0
      return h('li', { className: 'pf-card' },
        h('div', { className: 'pf-card-head' },
          h('div', { className: 'pf-title-row' },
            h('h2', { className: 'pf-card-title' }, displayProjectTitle(project.title, t)),
            project.status === 'missing-dir'
              ? h('span', { className: 'pf-chip pf-chip-warn' }, t('statusMissing'))
              : null,
            hasBlocked
              ? h('span', { className: 'pf-chip pf-chip-warn' },
                  t('blockedSessions', { n: project.blockedSessionCount }))
              : null,
          ),
          h('div', { className: 'pf-meta-row' },
            h('span', null, t('sessionsCount', { n: project.sessionCount })),
            h('span', { className: 'pf-meta-separator', 'aria-hidden': true }, '·'),
            h('span', null, t('dshSize', { size: formatBytes(project.logBytes + project.cacheBytes) })),
            updated === ''
              ? null
              : h(React.Fragment, null,
                  h('span', { className: 'pf-meta-separator', 'aria-hidden': true }, '·'),
                  h('span', null, t('updated', { date: updated })),
                ),
          ),
        ),
        h('div', { className: 'pf-path-row' },
          h('span', { className: 'pf-path-label' }, t('projectFolder')),
          h('code', { className: 'pf-path-value' }, project.path),
          h(CopyButton, { value: project.path, label: t('copyPath'), t }),
        ),
        h('div', { className: 'pf-card-actions' },
          h('button', {
            type: 'button',
            className: 'pf-btn pf-btn-quiet',
            'aria-expanded': expanded,
            'aria-controls': expanded ? detailsId : undefined,
            onClick: onToggle,
          },
          h(ChevronIcon, { size: 13, open: expanded }),
          expanded ? t('hideFileDetails') : t('fileDetails'),
          ),
          h('button', {
            type: 'button',
            className: 'pf-btn pf-btn-danger',
            onClick: onDelete,
          },
          h(TrashIcon, { size: 13 }),
          t('deleteProject'),
          ),
        ),
        expanded
          ? h('div', { className: 'pf-details', id: detailsId },
              h('h3', { className: 'pf-details-title' }, t('dshFiles')),
              h('div', { className: 'pf-file-group' },
                h('span', { className: 'pf-file-label' }, t('registryEntry')),
                h('div', { className: 'pf-file-value' },
                  registryPath === null || registryPath === undefined
                    ? null
                    : h('div', { className: 'pf-code-row' },
                        h('code', { className: 'pf-code' }, registryPath),
                        h(CopyButton, { value: registryPath, label: t('copyLabel'), t }),
                      ),
                  h('span', { className: 'pf-muted' }, t('registryId', { id: project.id })),
                ),
              ),
              h('div', { className: 'pf-file-group' },
                h('span', { className: 'pf-file-label' }, t('sessionFiles')),
                h('div', { className: 'pf-file-value' },
                  h(SessionFiles, { sessions, t }),
                ),
              ),
            )
          : null,
      )
    }

    function SessionCard({ session, t, onDelete }) {
      const projectLabel = session.projectId === null
        ? t('ungrouped')
        : t('sessionProjectLabel', { title: displayProjectTitle(session.projectTitle, t) })
      const updated = formatDate(session.updatedAt)
      return h('li', { className: 'pf-card' },
        h('div', { className: 'pf-session-card-head' },
          h('h2', { className: 'pf-session-card-heading' },
            sessionDisplayName(session, t)),
          session.active
            ? h('span', { className: 'pf-chip pf-chip-active' }, t('active'))
            : session.blocked
              ? h('span', { className: 'pf-chip pf-chip-warn' }, t('backgroundWork'))
              : null,
          h('span', { className: 'pf-session-size' },
            formatBytes((session.logBytes ?? 0) + (session.cacheBytes ?? 0))),
        ),
        h('div', { className: 'pf-meta-row' },
          h('span', null, projectLabel),
          h('span', { className: 'pf-meta-separator', 'aria-hidden': true }, '·'),
          h('span', null, t('sessionUpdated', {
            date: updated === '' ? t('notOnDisk') : updated,
          })),
        ),
        h('div', { className: 'pf-session-id-line' },
          h('span', { className: 'pf-session-kind' }, t('sessionIdLabel')),
          h('code', { className: 'pf-session-id-sub' }, session.id),
        ),
        h('div', { className: 'pf-session-paths' },
          h('div', { className: 'pf-session-line' },
            h('span', { className: 'pf-session-kind' }, t('sessionLog')),
            h('code', { className: 'pf-code' }, session.logPath || t('notOnDisk')),
            session.logPath
              ? h(CopyButton, { value: session.logPath, label: t('copyLabel'), t })
              : null,
          ),
          session.cachePath !== null && session.cachePath !== undefined
            ? h('div', { className: 'pf-session-line' },
                h('span', { className: 'pf-session-kind' }, t('sessionCache')),
                h('code', { className: 'pf-code' }, session.cachePath),
                h(CopyButton, { value: session.cachePath, label: t('copyLabel'), t }),
              )
            : null,
        ),
        h('div', { className: 'pf-session-card-actions' },
          h('button', {
            type: 'button',
            className: 'pf-btn pf-btn-danger',
            onClick: onDelete,
          },
          h(TrashIcon, { size: 13 }),
          t('deleteSession'),
          ),
        ),
      )
    }

    function Tabs({ view, projectCount, sessionCount, t, onSelect, onKeyDown }) {
      return h('div', {
        className: 'pf-tabs',
        role: 'tablist',
        'aria-label': t('viewSwitchLabel'),
      },
      h('button', {
        type: 'button',
        id: 'pf-tab-projects',
        role: 'tab',
        className: 'pf-tab',
        'aria-selected': view === 'projects',
        'aria-controls': view === 'projects' ? 'pf-panel-projects' : undefined,
        tabIndex: view === 'projects' ? 0 : -1,
        onClick: () => onSelect('projects'),
        onKeyDown,
      },
      h('span', null, t('tabProjects')),
      h('span', { className: 'pf-tab-count' }, projectCount),
      ),
      h('button', {
        type: 'button',
        id: 'pf-tab-sessions',
        role: 'tab',
        className: 'pf-tab',
        'aria-selected': view === 'sessions',
        'aria-controls': view === 'sessions' ? 'pf-panel-sessions' : undefined,
        tabIndex: view === 'sessions' ? 0 : -1,
        onClick: () => onSelect('sessions'),
        onKeyDown,
      },
      h('span', null, t('tabSessions')),
      h('span', { className: 'pf-tab-count' }, sessionCount),
      ),
      )
    }

    function DeleteDialog({
      target,
      t,
      includeDirectory,
      confirmInput,
      dialogError,
      busy,
      blocked,
      confirmMatches,
      DocumentPortal,
      dialogRef,
      cancelRef,
      onKeyDown,
      onClose,
      onToggleDirectory,
      onConfirmInput,
      onDelete,
    }) {
      const isProject = target.kind === 'project'
      const project = isProject ? target.project : null
      const session = isProject ? null : target.session
      const folderMissing = isProject && project.status === 'missing-dir'
      const folderDeletion = isProject && !folderMissing
      const title = isProject
        ? t('modalTitle', { name: displayProjectTitle(project.title, t) })
        : t('modalTitleSession', { name: sessionDisplayName(session, t) })
      const deleteDisabled = busy || blocked || (folderDeletion && includeDirectory && !confirmMatches)
      const mismatch = folderDeletion && includeDirectory && confirmInput !== '' && !confirmMatches

      return h(DocumentPortal, { onKeyDown },
        h('div', { className: 'pf-modal-root' },
          h('div', {
            className: 'pf-modal-mask',
            'aria-hidden': true,
            onClick: () => { if (!busy) onClose() },
          }),
          h('div', {
            className: 'pf-dialog',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-labelledby': 'pf-delete-title',
            'aria-describedby': 'pf-delete-description',
            tabIndex: -1,
            ref: dialogRef,
          },
          h('div', { className: 'pf-dialog-head' },
            h('div', { className: 'pf-dialog-title-row' },
              h('span', { className: 'pf-dialog-icon' }, h(WarningIcon, { size: 17 })),
              h('h2', { className: 'pf-dialog-title', id: 'pf-delete-title' }, title),
            ),
            h('button', {
              type: 'button',
              className: 'pf-icon-btn',
              'aria-label': t('close'),
              disabled: busy,
              onClick: () => onClose(),
            }, h(CloseIcon, { size: 14 })),
          ),
          h('p', { className: 'pf-dialog-intro', id: 'pf-delete-description' }, t('modalIntro')),
          isProject
            ? h(React.Fragment, null,
                h('div', { className: 'pf-dialog-info' },
                  h(DialogInfoRow, { label: t('projectFolder') },
                    h('div', { className: 'pf-code-row' },
                      h('code', { className: 'pf-code' }, project.path),
                      h(CopyButton, { value: project.path, label: t('copyLabel'), t }),
                    ),
                  ),
                ),
                h('div', null,
                  h('p', { className: 'pf-dialog-section-label' }, t('modalSummary')),
                  h('ul', { className: 'pf-summary-list' },
                    h('li', null, t('removeRegistry')),
                    h('li', null, t('removeSessions', { n: project.sessionCount })),
                    h('li', null, t('removeCaches')),
                    h('li', null, t('removeArchivePin')),
                    folderMissing
                      ? h('li', null, t('folderAlreadyMissing'))
                      : h('li', null, t('removeFolderOptional')),
                  ),
                ),
                blocked ? h('p', { className: 'pf-active-note' }, t('activeBlockedNote')) : null,
                h('p', { className: 'pf-dialog-note' }, t('projectDeleteNote')),
                folderMissing
                  ? null
                  : h('label', { className: 'pf-check-row' },
                      h('input', {
                        type: 'checkbox',
                        checked: includeDirectory,
                        disabled: busy,
                        onChange: event => onToggleDirectory(event.currentTarget.checked),
                      }),
                      h('span', null, t('deleteFolderLabel')),
                    ),
                folderDeletion && includeDirectory
                  ? h('div', null,
                      h('div', { className: 'pf-warning-box' },
                        t('deleteFolderWarning', { path: project.path })),
                      h('p', { className: 'pf-dialog-note' }, t('folderScopeNote')),
                      h('div', { className: 'pf-confirm-field' },
                        h('label', { htmlFor: 'pf-confirm-path' }, t('confirmFolderLabel')),
                        h('input', {
                          id: 'pf-confirm-path',
                          type: 'text',
                          value: confirmInput,
                          placeholder: t('confirmFolderPlaceholder'),
                          autoComplete: 'off',
                          spellCheck: false,
                          'aria-invalid': mismatch,
                          'aria-describedby': mismatch ? 'pf-confirm-hint' : undefined,
                          disabled: busy,
                          onChange: event => onConfirmInput(event.currentTarget.value),
                        }),
                        mismatch
                          ? h('p', { className: 'pf-field-hint', id: 'pf-confirm-hint' },
                              t('confirmMismatch'))
                          : null,
                      ),
                    )
                  : null,
              )
            : h(React.Fragment, null,
                h('div', { className: 'pf-dialog-info' },
                  h(DialogInfoRow, { label: t('sessionName') },
                    h('span', { className: 'pf-session-name' }, sessionDisplayName(session, t)),
                  ),
                  h(DialogInfoRow, { label: t('sessionIdLabel') },
                    h('div', { className: 'pf-code-row' },
                      h('code', { className: 'pf-code' }, session.id),
                      h(CopyButton, { value: session.id, label: t('copyLabel'), t }),
                    ),
                  ),
                  h(DialogInfoRow, { label: t('lastModified') },
                    h('span', null, formatDate(session.updatedAt) || t('notOnDisk')),
                  ),
                  h(DialogInfoRow, { label: t('projectLabel') },
                    session.projectId === null
                      ? h('span', null, t('ungrouped'))
                      : h('span', null, displayProjectTitle(session.projectTitle, t)),
                  ),
                  session.logPath
                    ? h(DialogInfoRow, { label: t('sessionLog') },
                        h('div', { className: 'pf-code-row' },
                          h('code', { className: 'pf-code' }, session.logPath),
                          h(CopyButton, { value: session.logPath, label: t('copyLabel'), t }),
                        ),
                      )
                    : h(DialogInfoRow, { label: t('sessionLog') },
                        h('span', { className: 'pf-code' }, t('notOnDisk')),
                      ),
                  session.sessionDirectory !== null && session.sessionDirectory !== undefined
                    ? h(DialogInfoRow, { label: t('sessionLogDirectory') },
                        h('div', { className: 'pf-code-row' },
                          h('code', { className: 'pf-code' }, session.sessionDirectory),
                          h(CopyButton, { value: session.sessionDirectory, label: t('copyLabel'), t }),
                        ),
                      )
                    : null,
                  session.cachePath !== null && session.cachePath !== undefined
                    ? h(DialogInfoRow, { label: t('sessionCache') },
                        h('div', { className: 'pf-code-row' },
                          h('code', { className: 'pf-code' }, session.cachePath),
                          h(CopyButton, { value: session.cachePath, label: t('copyLabel'), t }),
                        ),
                      )
                    : null,
                ),
                h('div', null,
                  h('p', { className: 'pf-dialog-section-label' }, t('modalSummary')),
                  h('ul', { className: 'pf-summary-list' },
                    session.projectId === null
                      ? null
                      : h('li', null, t('removeSessionFromProject')),
                    h('li', null, t('removeSessionLogs')),
                    h('li', null, t('removeSessionCache')),
                    h('li', null, t('removeSessionEmptyLogDir')),
                    h('li', null, t('removeArchivePin')),
                  ),
                ),
                blocked ? h('p', { className: 'pf-active-note' }, t('sessionActiveBlockedNote')) : null,
                h('p', { className: 'pf-dialog-note' }, t('sessionDeleteNote')),
                h('p', { className: 'pf-dialog-note' }, t('sessionScopeNote')),
              ),
          dialogError !== null ? h('p', { className: 'pf-dialog-error', role: 'alert' }, dialogError) : null,
          h('div', { className: 'pf-dialog-footer' },
            h('button', {
              type: 'button',
              className: 'pf-btn',
              ref: cancelRef,
              disabled: busy,
              onClick: () => onClose(),
            }, t('cancel')),
            h('button', {
              type: 'button',
              className: 'pf-btn pf-btn-danger-solid',
              disabled: deleteDisabled,
              onClick: onDelete,
            },
            busy
              ? h('span', { className: 'pf-spinner', 'aria-hidden': true })
              : h(TrashIcon, { size: 13 }),
            busy ? t('deleting') : isProject ? t('confirmDelete') : t('deleteSession'),
            ),
          ),
        ),
      ),
      )
    }

    function Page({ t, call, reconnect, useDocumentPortal }) {
      const DocumentPortal = useDocumentPortal()
      const tRef = useRef(t)
      const callRef = useRef(call)
      const reconnectRef = useRef(reconnect)
      tRef.current = t
      callRef.current = call
      reconnectRef.current = reconnect

      const [state, setState] = useState({ status: 'loading', data: null, error: null })
      const [view, setView] = useState('projects')
      const [expanded, setExpanded] = useState(() => new Set())
      const [notice, setNotice] = useState(null)
      const [deleteTarget, setDeleteTarget] = useState(null)
      const [includeDirectory, setIncludeDirectory] = useState(false)
      const [confirmInput, setConfirmInput] = useState('')
      const [dialogError, setDialogError] = useState(null)
      const [busy, setBusy] = useState(false)
      const requestSeq = useRef(0)
      const triggerRef = useRef(null)
      const refreshRef = useRef(null)
      const dialogRef = useRef(null)
      const cancelRef = useRef(null)
      const dialogKey = deleteTarget === null
        ? null
        : deleteTarget.kind === 'project'
          ? `project:${deleteTarget.project.id}`
          : `session:${deleteTarget.session.id}`

      const load = useCallback(async () => {
        const seq = ++requestSeq.current
        setState(previous => ({
          status: previous.data === null ? 'loading' : 'refreshing',
          data: previous.data,
          error: null,
        }))
        try {
          const result = await callRef.current('list', {}, undefined)
          if (seq !== requestSeq.current) return null
          if (result === null || typeof result !== 'object') throw new Error('Invalid Host response')
          if (!result.ok) {
            setState(previous => ({
              status: 'error',
              data: previous.data,
              error: errorText(result.error, tRef.current),
            }))
            return null
          }
          setState({ status: 'ready', data: result.value, error: null })
          return result.value
        } catch (error) {
          if (seq !== requestSeq.current) return null
          setState(previous => ({
            status: 'error',
            data: previous.data,
            error: errorText(error, tRef.current),
          }))
          return null
        }
      }, [])

      useEffect(() => {
        void load()
        return () => { requestSeq.current += 1 }
      }, [load])

      useEffect(() => {
        if (notice === null || notice.kind !== 'success') return undefined
        const timer = window.setTimeout(() => { setNotice(null) }, 6000)
        return () => { window.clearTimeout(timer) }
      }, [notice])

      useEffect(() => {
        if (deleteTarget === null) return undefined
        const frame = window.requestAnimationFrame(() => { cancelRef.current?.focus() })
        return () => { window.cancelAnimationFrame(frame) }
      }, [dialogKey])

      const resetDialog = useCallback(() => {
        setDeleteTarget(null)
        setIncludeDirectory(false)
        setConfirmInput('')
        setDialogError(null)
      }, [])

      const closeDialog = useCallback((restoreFocus = true) => {
        if (busy) return
        resetDialog()
        if (restoreFocus) {
          window.requestAnimationFrame(() => {
            const target = triggerRef.current
            if (target !== null && target.isConnected) target.focus()
            else refreshRef.current?.focus()
          })
        }
      }, [busy, resetDialog])

      const handlePortalKeyDown = useCallback((event) => {
        if (deleteTarget === null) return
        if (event.key === 'Escape') {
          if (!busy) {
            event.preventDefault()
            closeDialog()
          }
          return
        }
        if (event.key !== 'Tab') return
        const root = dialogRef.current
        if (root === null) return
        const focusable = [...root.querySelectorAll('button:not([disabled]), input:not([disabled]), [href], select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
          .filter(element => element.getClientRects().length > 0)
        if (focusable.length === 0) {
          event.preventDefault()
          root.focus()
          return
        }
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (!root.contains(document.activeElement)) {
          event.preventDefault()
          ;(event.shiftKey ? last : first).focus()
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }, [deleteTarget, busy, closeDialog])

      const openDelete = useCallback((target, event) => {
        triggerRef.current = event.currentTarget
        setDeleteTarget(target)
        setIncludeDirectory(false)
        setConfirmInput('')
        setDialogError(null)
        setNotice(null)
      }, [])

      const handleDelete = useCallback(async () => {
        if (deleteTarget === null || busy) return
        const target = deleteTarget
        setBusy(true)
        setDialogError(null)
        setNotice(null)
        try {
          const deleteDirectory = target.kind === 'project'
            && target.project.status !== 'missing-dir'
            && includeDirectory
          const endpoint = target.kind === 'project' ? 'delete' : 'delete-session'
          const payload = target.kind === 'project'
            ? {
                workspaceId: target.project.id,
                deleteDirectory,
                confirmPath: deleteDirectory ? confirmInput.trim() : undefined,
              }
            : { sessionId: target.session.id }
          const result = await callRef.current(endpoint, payload, undefined)
          if (result === null || typeof result !== 'object') throw new Error('Invalid Host response')
          if (!result.ok) {
            setDialogError(errorText(result.error, tRef.current))
            const fresh = await load()
            if (fresh !== null && fresh !== undefined) {
              if (target.kind === 'project') {
                const project = fresh.projects.find(item => item.id === target.project.id)
                if (project === undefined) resetDialog()
                else setDeleteTarget({ kind: 'project', project })
              } else {
                const session = fresh.sessions.find(item => item.id === target.session.id)
                if (session === undefined) resetDialog()
                else setDeleteTarget({ kind: 'session', session })
              }
            }
            return
          }

          const value = result.value
          resetDialog()
          await load()

          const warning = Array.isArray(value?.warnings) && value.warnings.length > 0
            ? value.warnings
                .map(item => item !== null && typeof item === 'object' && typeof item.message === 'string'
                  ? item.message
                  : String(item))
                .join(' · ')
            : null
          if (target.kind === 'project') {
            const name = displayProjectTitle(target.project.title, tRef.current)
            if (warning !== null) {
              setNotice({
                kind: 'warn',
                message: tRef.current('deletedWithWarning', { name, message: warning }),
              })
            } else if (value?.directoryRequested === true && value?.removedDirectory === true) {
              setNotice({
                kind: 'success',
                message: tRef.current('deletedWithFolder', { name }),
              })
            } else {
              setNotice({
                kind: 'success',
                message: tRef.current('deleted', {
                  name,
                  n: Array.isArray(value?.removedSessionIds) ? value.removedSessionIds.length : 0,
                }),
              })
            }
          } else {
            const name = sessionDisplayName(target.session, tRef.current)
            if (warning !== null) {
              setNotice({
                kind: 'warn',
                message: tRef.current('deletedSessionWithWarning', { name, message: warning }),
              })
            } else {
              setNotice({
                kind: 'success',
                message: tRef.current('deletedSession', { name }),
              })
            }
          }

          // DSH has no session-delete API, so reconnect once to make the
          // sidebar and session caches re-read the Host state.
          reconnectRef.current?.()
          window.requestAnimationFrame(() => { refreshRef.current?.focus() })
        } catch (error) {
          setDialogError(errorText(error, tRef.current))
        } finally {
          setBusy(false)
        }
      }, [busy, confirmInput, deleteTarget, includeDirectory, load, resetDialog])

      const projects = state.data?.projects ?? []
      const allSessions = state.data?.sessions ?? []
      const global = state.data?.global ?? {}
      const totalBytes = allSessions.reduce((sum, session) => sum + session.logBytes + session.cacheBytes, 0)
      const refreshing = state.status === 'loading' || state.status === 'refreshing'

      const toggleExpanded = useCallback((projectId) => {
        setExpanded(previous => {
          const next = new Set(previous)
          if (next.has(projectId)) next.delete(projectId)
          else next.add(projectId)
          return next
        })
      }, [])

      const selectView = useCallback((next) => { setView(next) }, [])
      const handleTabKeyDown = useCallback((event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        const next = view === 'projects' ? 'sessions' : 'projects'
        setView(next)
        window.requestAnimationFrame(() => {
          document.getElementById(next === 'projects' ? 'pf-tab-projects' : 'pf-tab-sessions')?.focus()
        })
      }, [view])

      const header = h('header', { className: 'pf-head' },
        h('div', { className: 'pf-head-main' },
          h('h1', { className: 'pf-title' }, t('title')),
          h('p', { className: 'pf-subtitle' }, t('subtitle')),
          state.data === null
            ? null
            : h('p', { className: 'pf-summary' },
                t('summary', {
                  projects: projects.length,
                  sessions: allSessions.length,
                  size: formatBytes(totalBytes),
                }),
              ),
        ),
        h('div', { className: 'pf-head-actions' },
          h('button', {
            type: 'button',
            className: 'pf-btn',
            ref: refreshRef,
            disabled: refreshing,
            onClick: () => { void load() },
          },
          refreshing
            ? h('span', { className: 'pf-spinner', 'aria-hidden': true })
            : h(RefreshIcon, { size: 14 }),
          refreshing ? t('refreshing') : t('refresh'),
          ),
        ),
      )

      let content
      if (state.status === 'loading' && state.data === null) {
        content = h('div', {
          className: 'pf-loading',
          role: 'status',
          'aria-live': 'polite',
          'aria-atomic': 'true',
        },
          h('span', { className: 'pf-spinner', 'aria-hidden': true }),
          t('loading'),
        )
      } else if (state.status === 'error' && state.data === null) {
        content = h('div', { className: 'pf-error' },
          h('p', { className: 'pf-error-text' }, state.error ?? t('loadFailed')),
          h('button', {
            type: 'button',
            className: 'pf-btn',
            disabled: refreshing,
            onClick: () => { void load() },
          }, t('retry')),
        )
      } else if (view === 'projects') {
        content = projects.length === 0
          ? h('div', { className: 'pf-empty' },
              h('div', { className: 'pf-empty-icon' }, h(FolderIcon, { size: 28 })),
              h('h2', { className: 'pf-empty-title' }, t('emptyTitle')),
              h('p', { className: 'pf-empty-body' }, t('emptyBody')),
            )
          : h('ul', { className: 'pf-projects' },
              projects.map(project => h(ProjectCard, {
                key: project.id,
                project,
                sessions: allSessions.filter(session => session.projectId === project.id),
                t,
                registryPath: global.workspaceRegistryPath ?? null,
                expanded: expanded.has(project.id),
                onToggle: () => toggleExpanded(project.id),
                onDelete: event => openDelete({ kind: 'project', project }, event),
              })),
            )
      } else {
        content = allSessions.length === 0
          ? h('div', { className: 'pf-empty' },
              h('div', { className: 'pf-empty-icon' }, h(SessionIcon, { size: 28 })),
              h('h2', { className: 'pf-empty-title' }, t('emptySessionsTitle')),
              h('p', { className: 'pf-empty-body' }, t('emptySessionsBody')),
            )
          : h('ul', { className: 'pf-projects' },
              allSessions.map(session => h(SessionCard, {
                key: session.id,
                session,
                t,
                onDelete: event => openDelete({ kind: 'session', session }, event),
              })),
            )
      }

      const dialogProject = deleteTarget !== null && deleteTarget.kind === 'project' ? deleteTarget.project : null
      const dialogSession = deleteTarget !== null && deleteTarget.kind === 'session' ? deleteTarget.session : null
      const blocked = dialogProject !== null
        ? dialogProject.blockedSessionCount > 0
        : dialogSession !== null && dialogSession.blocked === true
      const effectiveIncludeDirectory = dialogProject !== null
        && dialogProject.status !== 'missing-dir'
        && includeDirectory
      const confirmMatches = dialogProject !== null
        && dialogProject.status !== 'missing-dir'
        && confirmPathMatches(confirmInput, dialogProject.path, global.platform)
      const modal = deleteTarget === null
        ? null
        : h(DeleteDialog, {
            target: deleteTarget,
            t,
            includeDirectory: effectiveIncludeDirectory,
            confirmInput,
            dialogError,
            busy,
            blocked,
            confirmMatches,
            DocumentPortal,
            dialogRef,
            cancelRef,
            onKeyDown: handlePortalKeyDown,
            onClose: () => closeDialog(),
            onToggleDirectory: (checked) => {
              setIncludeDirectory(checked)
              setDialogError(null)
            },
            onConfirmInput: (value) => {
              setConfirmInput(value)
              setDialogError(null)
            },
            onDelete: () => { void handleDelete() },
          })

      const panel = state.data === null
        ? content
        : h('div', {
            className: 'pf-panel',
            id: view === 'projects' ? 'pf-panel-projects' : 'pf-panel-sessions',
            role: 'tabpanel',
            'aria-labelledby': view === 'projects' ? 'pf-tab-projects' : 'pf-tab-sessions',
          }, content)

      return h(React.Fragment, null,
        h('style', null, styles),
        h('div', { className: 'pf-page', 'aria-busy': refreshing },
          h('div', { className: 'pf-inner' },
            header,
            h('span', {
              className: 'pf-sr-only',
              role: 'status',
              'aria-live': 'polite',
              'aria-atomic': 'true',
            }, state.status === 'refreshing' ? t('refreshing') : ''),
            h('div', {
              className: 'pf-sr-only',
              role: 'status',
              'aria-live': 'polite',
              'aria-atomic': 'true',
            }, notice !== null && notice.kind !== 'error' ? notice.message : ''),
            h('div', {
              className: 'pf-sr-only',
              role: 'alert',
              'aria-live': 'assertive',
              'aria-atomic': 'true',
            }, notice !== null && notice.kind === 'error' ? notice.message : ''),
            h('div', {
              className: 'pf-sr-only',
              role: 'alert',
              'aria-live': 'assertive',
              'aria-atomic': 'true',
            }, state.status === 'error' && typeof state.error === 'string' ? state.error : ''),
            state.data === null
              ? null
              : h(Tabs, {
                  view,
                  projectCount: projects.length,
                  sessionCount: allSessions.length,
                  t,
                  onSelect: selectView,
                  onKeyDown: handleTabKeyDown,
                }),
            state.status === 'error' && state.data !== null
              ? h(Notice, {
                  notice: { kind: 'error', message: state.error ?? t('loadFailed') },
                  onDismiss: () => { setState(previous => ({ ...previous, status: previous.data === null ? 'error' : 'ready', error: null })) },
                  t,
                })
              : null,
            h(Notice, { notice, onDismiss: () => { setNotice(null) }, t }),
            panel,
            state.data === null
              ? null
              : h('details', { className: 'pf-storage' },
                  h('summary', null, t('storageTitle')),
                  h('div', { className: 'pf-storage-paths' },
                    h(PathRow, { label: t('dshHome'), value: global.dshHome, t }),
                    h(PathRow, { label: t('sessionsRoot'), value: global.sessionsRoot, t }),
                    h(PathRow, { label: t('workspaceRegistry'), value: global.workspaceRegistryPath, t }),
                    h(PathRow, { label: t('projectionCache'), value: global.projectionCacheDirectory, t }),
                  ),
                ),
          ),
        ),
        modal,
      )
    }

    return {
      inject: ['slots', 'locale', 'connection'],
      apply(ctx) {
        ctx.effect(
          () => ctx.locale.register(NS, { zh, en }),
          'project-files: dictionaries',
        )
        const t = ctx.locale.bind(NS)
        const face = {
          call: (endpoint, payload, signal) => ctx.connection.rpc.call(CHANNEL, endpoint, payload, signal),
          reconnect: () => ctx.connection.reconnect(),
        }

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: 'project-files',
          locale: NS,
          inject: () => face,
        }, Page))

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: 'project-files',
          order: 30,
          label: () => t('nav'),
          locale: NS,
        }, PanelIcon))
      },
    }
  },
})
