# 列表页／查询表格 Template

按 [Template 使用流程](../templates-selection.md#template-使用流程) 结合业务选用下列默认组合。Demo 标识 `table-list`，参考 `<ASSET_ROOT>/apps/demo/src/pro/pages/list/table-list/index.tsx`。业务工程沿用实际路由、权限与数据，不导入 Demo 私有模块。

## 查询任务

执行 `node "$CLI" recipes table-list`，按[查询表格装配](../../module/list-recipes.md#查询表格)选择。需要组合筛选、密度切换与逐条核对时选[业务台账](task-ledger.md)。简单查询可单用 task-table。完整分析页按以下顺序组织。

1. 唯一 PageFrame 的 extra 使用 task-actions。周期、导出和新建各自按业务启用。
2. task-summary 通栏展示[紧凑指标](../../pattern/metric-card-group.md)，宽屏参考四列。
3. task-flow 与 task-distribution 左宽右窄，参考 `minmax(0, 2.15fr) minmax(290px, 1fr)`。只选一项时通栏，窄屏按顺序堆叠。各区域间距用 `--ui-space-3`。
4. task-table 用[工具栏](../../pattern/list-toolbar.md)与[表格](../../module/table-module/table-module.md)。同屏有概览时保留独立明细标题，仅保留一张查询表时省去重复标题。高度充足时表格占剩余空间，表头保持可见。窄屏和低屏保证分页可达。

核对模块分布与下拉框双向同步、筛选后翻页、完成与重开、无结果清除、导出范围、加载失败和键盘操作。确认导出实际可用，示例提示不代表服务已执行。
