# Dashboard／工作台

按[用途和变体](../../variants.md)核对默认值与实际状态，局部筛选和页面分类分别选型。

按 [Template 使用流程](../templates-selection.md#template-使用流程) 按当前页的业务要求选用组合。下表仅列出 Demo 示例，所有区域均可省略。Demo 路由 `workspace`，可选源码参考 `apps/demo/src/pro/pages/dashboard/workspace/index.tsx`。先执行 `node "$CLI" recipes workspace`，按 [装配正文](../../module/dashboard-recipes.md#工作台) 选择需要的组合。

| 位置 | key | 组合与职责 |
|---|---|---|
| 唯一 PageFrame 的 extra | workspace-actions | 按权限提供看板入口与新建项目 |
| 首行通栏 | workspace-summary | [独立指标组合](../../pattern/metric-card-group.md)，宽屏参考四列，紧凑摘要 |
| 第二行通栏 | priority-queue | 可勾选的近期任务，同步更新摘要 |
| 下方主栏 | project-overview-table | 项目状态筛选、搜索、进度、分页和详情 |
| 下方侧栏 | team-activity | [按日期分组的时间线](../../module/timeline-recipes.md)，展示已发生事件 |

## 布局与验收

按[指标选型表](../../pattern/metric-card-group.md#业务语义与适用场景)确定分组。独立摘要用 workspace-summary。

按 [通用布局](../../../layout/template-layout/layout.md) 装配，行列间距用 `--ui-space-3`。主栏和侧栏参考 `minmax(0, 2.15fr) minmax(290px, 1fr)`。只选一栏时通栏，窄屏先项目后动态。限高侧卡仅正文滚动，检查键盘能到达末条。仅在业务要求时增加快捷入口或待办／动态切换。

仅验证已启用的能力。选择可勾选任务时验证勾选、撤销、失败回滚、全部完成与空队列，检查摘要同步。项目搜索和筛选叠加时测试翻页、无结果与清空条件。检查权限变化、动态只有一个分组、空动态及明暗主题。

使用 layout/template-layout/workspace.tsx 时连同同名 CSS 和 regions 复制到应用。WorkspacePage 已包含 BusinessPage。summary 只传有依据的指标，列数随数量变化，宽屏最多四列。不自动补趋势、同比或跳转。
primary 和 aside 按需提供单个区域，仅一项时通栏。自定义顺序时直接按需求排列 children，需双栏时插入 WorkspaceColumns。没有匹配内容时不传该区域，不生成占位卡。
仅明确支持勾选时使用 PriorityQueue。日历加时间轴的只读日程用日期选择和时间列表，按选中日期更新。公告文本列表保留标题、日期和要求的入口。审批汇总不推导审批明细表。
