# 列表页／业务台账 Template

沿用 [Template 使用流程](../templates-selection.md#template-使用流程)。Demo 路由 `task-ledger`，参考 `apps/demo/src/pro/pages/list/task-ledger/index.tsx`。业务项目只需公开组件与自身数据。

用于订单、设备、任务等以查找、核对和处理记录为主的页面。需要周期指标和趋势联动时选[查询表格](table-list.md)。字段、状态和可执行操作由 PRD 与权限决定，避免照搬任务字段。

## 页面骨架

执行 `node "$CLI" recipes task-ledger`，按[业务台账装配](../../module/list-recipes.md#业务台账)组织。

1. `ledger-actions` 生成唯一 PageFrame，标题下给出总量与待跟进数，右侧放导出和新建。
2. `ledger-table` 使用一张通栏 compact Card。整页仅此集合时省略重复标题。按[列表工具栏](../../pattern/list-toolbar.md)将明细／紧凑视图和 Tabs text 计数放入 filters，查询条件与重置放入 tools。展开条件放在工具栏与表格之间。默认不添加指标卡和趋势图。
3. 按[滚动归属与分页](../../module/table-module/layout.md#滚动归属与分页)固定表头和表内分页，只让数据区纵向滚动。DataTable 占剩余空间，窄屏只让表格横向滚动。按[详情内容](../../module/list-recipes.md#抽屉和页签表单)装配 Drawer，返回后保留当前条件、页码和视图。
4. 按[抽屉和页签表单](../../module/list-recipes.md#抽屉和页签表单)选择关联查看和录入能力。

**任务示例**

行末「详情与工单」打开抽屉，底栏创建工单，提交后返回关联工单。该组合使用 `--include info,detailTabs,createForm,formTabs`。同一对象若只允许核对属性与查看关联记录，使用 `--include info,detailTabs`。

## 响应与验收

按卡片容器宽度布局。高级条件默认四列，低于 1040px 两列，低于 540px 单列。低于 980px 时搜索组取消自动左外距，允许换行。间距、分割线与状态色取当前主题 token，标签和控件通过 htmlFor 与 id 关联。

核对组合筛选后各状态计数、收起后条件保留、重置回首页、空结果禁用导出、末页状态变更后页码回退、只读权限，以及详情关闭后的键盘焦点。
