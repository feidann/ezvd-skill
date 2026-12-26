# 列表页／标准列表 Template

按 [Template 使用流程](../templates-selection.md#template-使用流程) 结合业务选用下列默认组合。Demo 标识 `basic-list`，参考 `<ASSET_ROOT>/apps/demo/src/pro/pages/list/basic-list/index.tsx`。业务工程沿用实际路由、权限与数据，不导入 Demo 私有模块。

## 协作空间成员

执行 `node "$CLI" recipes basic-list`。选用 [member-directory](../../module/list-recipes.md#标准列表)，按权限决定是否启用邀请和行操作。

页头邀请，正文为一张 [成员名录](../../module/list-module/body/member-directory.md)。按全部、已加入、待邀请筛选，搜索姓名、邮箱、角色或部门。在线人数单独显示，勿用加入状态推算。核对空结果、邀请权限、超长邮箱、重复邀请与窄屏操作。

若业务要求跟进任务，改用 [任务与待办](../../module/list-module/body/task-todo.md)，仅此时采用下方专用布局。

## 标准列表专用任务行布局


本节仅适用于本 Template 的“图片与文字身份组 → 负责人 → 状态 → 进度及百分比”组合，覆盖此前放在任务 Body 扩展中的等权文字／进度轨道配置。

| 关系 | 本页装配规则 |
|---|---|
| 行轨道 | `minmax(0,1fr) auto auto minmax(0,12em)`；文字身份区吸收剩余空间，负责人和状态按内容取宽，进度组优选上限 12em、允许收缩，不与文字区等权伸展 |
| 区域关系 | 交叉轴居中，区域 gap 使用 `--ui-space-4`；12em 是本页业务宽度配置，不是全局 Token 或 Progress 组件内部宽度 |
| 身份组 | 图片不收缩，图片与文字 gap 为 `--ui-space-3`；文字 min-inline-size:0，标题到说明 gap 为 `--ui-space-0-5`，允许自然换行及 overflow-wrap:anywhere |
| 图片 | 公开 Avatar rounded、lg；AvatarImage alt 为空，AvatarFallback 为标题首字 |
| 进度组 | 内部 `minmax(0,1fr) 4ch`，gap 为 `--ui-space-2`；百分比末端对齐，共用固定文本轨道以保持所有行的进度轨道起止一致；公开 Progress 的 value 与百分比共用数据，max=100，label 为标题＋进度 |
| 单项留白 | 上下 `--ui-space-2`，首项顶部为0；相邻分隔及集合零 gap 继续调用 List Layout，不重复留白 |
| 容量降级 | 基于列表实际内容容器的查询，低于 48em 时四组按阅读顺序单列；进度组宽度为 min(100%,12em)，不因单列而扩展到整行。48em 是本页组合容量配置，不是全局视口断点 |

文字、说明及负责人主题沿用任务 Body；状态按内容取宽，所有组件内部样式保持公开资产行为。本节定义页面外部分配，不修改 Progress 内部轨道或比例算法。
