# 项目文件 (Project files)

一个 DeepSeek Harness 插件：在左侧栏增加 **项目文件** 页面，集中查看项目（工作区）和全部会话的保存位置，并按需清理项目或会话。

## 使用

1. 在左侧栏选择 **项目文件**。
2. 顶部可在 **项目** 和 **会话** 两个视图之间切换。
3. **项目** 视图：
   - 每个项目卡片显示项目文件夹路径、会话数量、DSH 会话文件大小和更新时间；
   - 选择 **文件明细** 可展开查看项目登记位置，以及属于该项目的每个会话的名称（DSH 会话标题）、最近修改时间、ID、日志和投影缓存路径；
   - 选择 **删除项目** 清理该项目。
4. **会话** 视图：
   - 列出全部会话（包括未分组会话），使用 DSH 中已有的会话标题作为名称，并显示最近修改时间、所属项目、会话 ID、日志路径、投影缓存路径和运行/后台状态；会话按最近修改时间从新到旧排列；
   - 选择 **删除会话** 清理该会话及其相关文件。

项目卡片和会话卡片会把仍有运行中或后台工作的目标标记出来；在删除对话框中，这类目标的确认按钮不可用，并会显示原因。Host 在真正删除前还会再次校验活动工作。

## 安装与分发

- 插件包名：`dsh-project-files`。
- 当前设备已通过本地目录安装；在 **Plugins** 中可看到并管理它。
- GitHub 安装：在另一台设备的 **Plugins → Add plugin** 中输入 `github:imfun777/dsh-project-files`，或在命令行执行 `dsh plugin --profile <profile> add github:imfun777/dsh-project-files`。
- 发布到 npm 后，在另一台设备的 **Plugins → Add plugin** 中输入 `dsh-project-files` 即可安装。
- 离线安装：解压分发包后，在 **Plugins → Add plugin** 中选择解压出的 `dsh-project-files` 目录。
- 发布到 npm 前需要先用 pnpm 登录 npm 账号，然后在插件目录执行 `pnpm publish --no-git-checks --access public`。

## 删除项目会清理什么

默认清理：

- DSH 的项目（工作区）登记；
- 该项目登记的所有会话的日志目录；
- 这些会话的投影缓存文件；
- 会话删除后变空的上级项目日志目录。

项目文件夹默认**不会**删除。删除对话框中有一个明确的选项：

- 勾选 **同时删除磁盘上的项目文件夹**；
- 再输入项目文件夹的完整路径；
- 只有路径完全匹配时才能确认删除。

如果项目仍有活动的会话、后台任务、子智能体或定时提醒，删除会被拒绝。请先停止并关闭相关内容后再试。

勾选删除项目文件夹时，文件删除范围只包括当前仍位于已确认项目文件夹中的文件和子文件夹：

- 已经移出该文件夹的文件不会被删除；插件不会读取会话日志来追踪或清理这些文件。
- 文件夹内的符号链接或目录联接只删除链接本身，不会进入链接目标，也不会删除链接指向的外部文件。
- 如果某个嵌套目录无法确认仍位于项目文件夹内，删除会失败并保留项目登记，不会继续跟随。

## 删除会话会清理什么

- 从所属项目的会话列表中移除该会话；
- 清除该会话在归档和置顶集合中的记录；
- 删除该会话的会话文件夹（日志目录）中当前存在的内容，包括所有日志世代；不跟随其中的符号链接或目录联接；
- 删除该会话的投影缓存文件；
- 删除因此变空的上级项目日志目录。

会话文件夹只清理其中当前存在的内容；其中的符号链接或目录联接只删除链接本身，不会跟随到目标。上述会话日志和投影缓存位于 DSH 数据目录，不在项目工作区中；删除会话不会触碰项目工作区里的文件。

删除会话**不会**删除项目登记、项目文件夹或其他会话。删除成功后，插件会请求 Client 重新同步连接，使侧边栏和相关列表刷新；如果部分文件被占用而未能删除，会话会保留在所属项目中，仍可在 **会话** 视图中重试删除。

## 安全边界

- 项目与会话清理只针对当前 DSH Host 组合中的数据，不直接改写 `workspace.json`；项目登记通过官方 `workspaceRegistry` 服务删除，会话从工作区账户中通过 `detachSession` 移除。
- 只有当前 DSH 所有者（owner Peer）可以调用清理操作；不会新增模型工具，破坏性操作只由用户在界面确认。
- 整目录删除前会拒绝以下目标：文件系统根目录、用户主目录或标准用户文件夹（Desktop、Documents、Downloads 等）本身、DSH 数据/配置/安装目录、应用目录、操作系统目录、符号链接目标。
- 项目文件夹删除只遍历当前位于已确认工作区内的条目。嵌套的符号链接或目录联接只删除链接本身，不读取或删除其目标；已经移出工作区的文件不会被访问。
- 若删项目的部分会话文件因被占用而无法删除，插件会保留项目登记，便于关闭占用程序后重试。
- 若勾选删除项目文件夹但文件夹删除失败，插件会在 DSH 数据清理后保留项目登记，便于关闭占用程序后再次尝试；此时会话日志可能已经清理，项目卡片会显示剩余的文件夹路径。
- 删除项目文件夹的选项还会检查同目录下任何仍在运行的会话，即使该会话未归入这个项目。

## 不包含的清理

- 共享附件（`.dsh/attachments`）不会按项目或会话删除，因为它们可能被其他会话引用；
- worktree、定时任务和其他工具保存在项目外部的数据不会被删除；
- 删除父会话不会自动级联删除其子代理会话或分支会话；这些会话仍会出现在 **会话** 视图中，可单独删除；
- 勾选删除项目文件夹时，只会删除当前仍位于该文件夹内的内容，不会处理位于它外部的 worktree、备份或已经移出的文件。

这些限制是刻意保留的，避免误删其他会话或项目仍在使用的数据。

## 实现说明

- Host 侧通过 `connection.rpc.handle` 提供仅所有者可用的认证通道，操作包括 `list`、`delete` 和 `delete-session`。
- Client 侧注册 `sidebar.panellist` 与 `main` 槽位，使用宿主主题变量、语言服务和宿主提供的 DocumentPortal。
- 会话日志和缓存使用 Node 文件系统 API 删除，因为当前 DSH 的持久化接口没有删除会话或清除缓存的 API。
- 项目文件夹和会话文件夹使用基于 `lstat` 的无跟随递归删除：符号链接和目录联接只作为链接删除，每个嵌套目录都会先确认真实路径仍位于删除根目录内。
- 支持中文和英文界面，其他语言回退到英文。
- 需要 DSH `^0.3.0-rc.2`。

## English summary

**Project files** adds a sidebar page with Projects and Sessions views. It lists every workspace's folder path and related DSH files, plus every session's existing DSH title, last-modified time, project, log path, and projection-cache path. Sessions are ordered by last-modified time, newest first. Deleting a project removes its DSH registration, its accounted session logs, and session caches; the project folder is removed only after ticking the extra option and typing its exact path. Project-folder removal is strictly workspace-scoped: it removes only entries currently inside that folder, keeps files that were already moved outside it, and removes symbolic links or junctions as links without following them to their targets. Deleting a session removes only the session's own DSH-managed log folder and cache (never the project workspace), its workspace membership, and archive/pin references, without touching the project folder or other sessions; links inside the session folder are likewise not followed. Projects and sessions with active or background work are refused. Protected system, home, DSH, and app directories are refused as folder-delete targets. Shared attachments, worktrees, scheduled tasks, data owned by other tools, and child/subagent sessions are intentionally left in place.
