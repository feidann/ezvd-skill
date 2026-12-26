# Module 选型表

> **资产调用入口**：先读取目标工程根目录下的 `ezvd-assets/manifest.json`，按模块及插槽映射定位实际采用的子组件、调用方式和验证记录，不重复扫描资产包，不将模块名视为公开导出。执行规则见 [SKILL.md](../../SKILL.md)。

Module 是由数据、语义插槽和布局策略共同驱动的模块化资产。基础模块定义通用结构，具体内容组织与交互由业务需求确定；变体调整呈现方式，不改变业务类型。

## 大类选型表

| 大类 | 定义 | 适用场景 |
|---|---|---|
| Card-based Module／卡片型模块 | 以卡片为容器，按信息语义组织五个基础区域，通过数据与插槽装配内容，并共享基础布局及自适应规则 | 常见搭配包括项目卡（负责人、状态、进度）、应用卡（应用概况、使用统计、操作）、内容摘要卡（标题、摘要、来源）等；可按业务扩展内容组合 |
| Metric Strip／指标卡条 | 在一个容器中组织主辅或等宽分区 | 按[指标选型表](../pattern/metric-card-group.md#业务语义与适用场景)选择。适用于同一对象的紧凑摘要 |
| List Module／列表型模块 | 以独立内容项（Item）为单位组织信息，强调每条内容的独立组织与阅读；每项可组合标题、说明、元信息、状态与操作 | 本周焦点、通知、动态等逐条阅读的内容集合 |
| Table Module／表格型模块 | 以统一字段（Column）为单位组织数据，每条记录按相同列定义呈现，强调多条记录之间的横向对比 | 进行中的项目等需对比负责人、进度、状态、截止日期的记录集合 |

## 按业务装配

按 [CLI 装配流程](../asset-resolution.md#业务装配) 使用下列 key。表单沿用 Pattern 分类。业务意图与选中项不匹配时按正文组合已有组件。

| 场景 | 组合 key | 正文 |
|---|---|---|
| 看板范围和可切换指标 | analysis-range、analysis-metrics | [数据看板](dashboard-recipes.md#数据看板) |
| 双期趋势、资源流向、阶段排期 | trend-comparison、allocation-flow、project-schedule | [图表卡片](dashboard-recipes.md#数据看板) |
| 工作台操作和摘要 | workspace-actions、workspace-summary | [工作台](dashboard-recipes.md#工作台) |
| 近期任务、项目概览、团队动态 | priority-queue、project-overview-table、team-activity | [工作台](dashboard-recipes.md#工作台)、[时间线](timeline-recipes.md) |
| 项目进度、应用概况、图片模板 | project-card、application-card、image-card | [卡片装配](card-recipes.md) |
| 阅读文章、管理成员 | article-list、member-directory | [文章](list-module/body/article-content.md)、[成员](list-module/body/member-directory.md) |
| 任务周期、摘要、流转、分布与查询 | task-actions、task-summary、task-flow、task-distribution、task-table | [查询表格](list-recipes.md#查询表格)、[工具栏](../pattern/list-toolbar.md) |
| 业务台账、组合筛选与逐条核对 | ledger-actions、ledger-table | [业务台账](list-recipes.md#业务台账)、[工具栏](../pattern/list-toolbar.md) |
| 跨分类检索、项目或应用网格 | category-search-header、search-card-grid | [搜索列表](list-recipes.md#搜索列表) |
| 模板状态筛选与图片集合 | template-gallery、image-card | [卡片列表](list-recipes.md#卡片列表) |
| 同页分组、分步核对、可编辑明细 | form-shell、basic-form、step-form、advanced-form | [表单装配](form-detail-recipes.md#表单)、[字段与布局](../pattern/form.md) |
| 单据页头、分区和审批 | detail-header、detail-tabs、detail-info、approval-flow | [详情页](form-detail-recipes.md#详情页)、[审批流转](timeline-recipes.md) |
| 资源审批、清单、附件 | resource-summary、resource-ledger、evidence-files | [基础详情](form-detail-recipes.md#基础详情) |
| 订阅、配额、操作记录 | subscription-plan、quota-usage、audit-log | [高级详情](form-detail-recipes.md#高级详情) |
| 身份摘要、个人内容与协作关系 | profile-summary、profile-content、profile-aside | [个人中心](account-result-recipes.md#个人中心) |
| 设置导航和资料编辑 | settings-shell、profile-editor | [个人设置](account-result-recipes.md#个人设置) |
| 登录、绑定、通知与注销确认 | account-security、account-bindings、notification-matrix、account-closure | [安全、绑定与通知](account-result-recipes.md#安全、绑定与通知) |
| 操作结果 | result-success、result-fail | [结果页](account-result-recipes.md#结果页) |
| 访问或服务异常 | exception-403、exception-404、exception-500 | [异常页](account-result-recipes.md#异常页) |


- 团队动态按日期分组时选择 [team-activity](timeline-recipes.md)，归 List Module。未分组的单条事件仍可使用普通 TimelineItem。
- 申请或交付单的节点与处理人选择 [approval-flow](timeline-recipes.md)，归 Card-based Module。用户正在填写的多步表单用 Steps。

## List 与 Table 的选型边界

**List 以 Item 为组织单位；Table 以 Column 为组织单位。** 判断依据是阅读任务与数据契约，不是是否有卡片外壳、分隔线、状态标签或横排内容。

| 判断维度 | List Module | Table Module |
|---|---|---|
| 核心任务 | 逐条理解独立内容 | 在记录之间比较同一字段 |
| 组织契约 | 每项有自己的内容层级，可按内容增减说明或元信息 | 先定义共享列，再将各记录映射到对应单元格 |
| 对齐要求 | 项内保持关联，辅助信息靠右不意味着建立统一列 | 列头与单元格、同字段跨行保持对应和对齐 |
| 截图示例 | “本周焦点”：标题与说明为主体，负责人、日期、数量与状态为该项的补充信息 | “进行中的项目”：项目、负责人、进度、状态、截止、操作构成统一字段 |

列表可以有相同元信息，也可以右对齐状态；表格单元格也可以包含标题与说明。这些外观都不改变组织单位。筛选、排序或分页不是单独的分类依据；外层使用 Card 容器也不改变 List／Table 的独立大类归属。

## 大类规范

- [Card-based Module／卡片型模块规范](card-based-module/card-based-module.md)：基础区域、插槽机制及自适应原则。
- [Metric Strip／指标卡条规范](metric-strip-module/metric-strip.md)：一级区域、二级插槽及内部规范；容器、分区装配与自适应见 [通用 Layout](metric-strip-module/layout.md)，不直接套用卡片型模块的五区域结构、布局及分隔线规则。
- [List Module／列表型模块规范](list-module/list-module.md)：独立内容项、项内阅读层级与集合装配。
- [Table Module／表格型模块规范](table-module/table-module.md)：统一列定义、记录映射与字段对比。
