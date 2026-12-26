# Template 选型表

## Template 使用流程

按用户要完成的主要任务、信息关系和操作流程选模板，页面名称只作线索。混合场景以主要任务确定页面骨架，其余需求按区域组合资产。

| 阶段 | 执行要求 | 完成依据 |
|---|---|---|
| ① 拆解需求 | 明确 PRD 中各页的信息、操作、状态及流程 | 形成业务需求清单，不以模板内容代替需求 |
| ② 选择基准 | 选择最接近业务场景的 Template，读取默认配方及依赖规范；无合适模板时直接组合下层资产 | 明确基准及选择理由，不强行套用 |
| ③ 分析差异 | 依据[调整权限](../design-principles.md#调整权限)逐项判断必须保留的关系、默认结构和可调内容 | 每项需求都有处理方式，不限于文案和数据替换 |
| ④ 补齐资产 | 对模板未覆盖的需求，继续选用适合的 Module、Pattern、Component；必要时调整页面组合 | 每项需求都有可执行的资产方案；无法满足的明确记录缺口 |
| ⑤ 实施业务 | 按方案完成内容、交互、状态和页面关系，遵循所选资产规范 | 默认模板已转化为业务页面，不静默省略或降级需求 |
| ⑥ 对照验收 | 逐项检查 PRD 覆盖情况，并分别验证资产调用、布局及业务功能 | 已实现、未实现及待确认项明确；模板还原不能代替业务验收 |

先按[需求与模块对应](../design-principles.md#需求与模块对应)确定启用的模块，再核对这些区域的容器和交互归属，再将业务差异定位到具体模块或插槽。优先通过内容、可选项和容量适配满足需求。确需改变结构时，说明原结构无法满足的需求及影响范围，保留其他区域。无需实现与业务无关的示例。无匹配模板时按[资产复用](../design-principles.md#资产复用)继续选用下层资产。

### 装配与验收

- 先区分页面结构和公开组件。文中的 PageFrame 指 Demo 的页头与正文布局，沿用工程已有页面外壳。路由、模拟接口和局部函数留在应用层。对照 [组件](../components-selection.md) 与 [业务组件](../procomponents-selection.md) 检查公开导出。
- 新增模块按目标包实际支持的参数装配。修改旧页面时保留未涉及的调用、主题、色阶与交互。遇到缺少参数或类型时记录具体调用与差异，避免升级依赖或覆盖全局样式来补齐单页效果。
- 读取数据时区分加载、正常、零条、无匹配、请求失败和无权限。筛选后无匹配可清除条件，请求失败保留可恢复的输入。变更操作核对权限、防重复提交并在确认成功后刷新关联数据。
- 验收时记录实际路由、启用的模块和插槽、包入口、关键交互及未验证项。至少核对窄屏和常用桌面宽度、侧栏收起、长内容、键盘访问和已接入主题。页面高度随可用空间变化，确认最后一个字段和操作都可到达，避免页面与主体同时滚动。

## Template 选型

Template 按页面业务任务组织模块及 Pattern，并定义它们在页面中的组合关系。大类与小类沿用导航分类；本表收录 Dashboard、表单页、列表页、详情页、结果页、异常页与个人页，不展开模块或 Pattern 内部的组件。

| 大类 | 小类 | 页面用途 | 包含的模块类型 | 包含的 Pattern |
|---|---|---|---|---|
| Dashboard | [数据看板](dashboard/analysis.md) | 交付指标、趋势、工时流向和排期 | [数据看板装配](../module/dashboard-recipes.md#数据看板) | [指标卡组合](../pattern/metric-card-group.md) |
| Dashboard | [监控页（历史配方）](dashboard/monitor.md) | 查看当前业务表现及目标执行情况 | [卡片型模块](../module/card-based-module/card-based-module.md)＋[指标卡条模块](../module/metric-strip-module/metric-strip.md) | — |
| Dashboard | [工作台](dashboard/workspace.md) | 安排近期任务、跟踪项目、查看团队动态 | [工作台装配](../module/dashboard-recipes.md#工作台)、[团队动态](../module/timeline-recipes.md) | [指标卡组合](../pattern/metric-card-group.md) |
| 表单页 | [基础表单](form/basic-form.md) | 分组录入协作任务 | [表单装配](../module/form-detail-recipes.md#基础表单) | [表单](../pattern/form.md) |
| 表单页 | [分步表单](form/step-form.md) | 按依赖分阶段录入，按需核对与提交 | [表单装配](../module/form-detail-recipes.md#分步表单) | [表单](../pattern/form.md) |
| 表单页 | [高级表单](form/advanced-form.md) | 成员档案、教育经历与审批权限 | [表单装配](../module/form-detail-recipes.md#高级表单) | [表单](../pattern/form.md) |
| 列表页 | [搜索列表（文章）](list/search-list/search-articles.md) | 按关键词查找文章，以逐条列表浏览标题、摘要、作者及阅读信息 | [列表型模块](../module/list-module/list-module.md) | [分类搜索头](../pattern/category-search-header.md) |
| 列表页 | [搜索列表（项目）](list/search-list/search-projects.md) | 按关键词查找项目，以卡片浏览项目状态、进度及负责人等信息 | [卡片型模块](../module/card-based-module/card-based-module.md) | [分类搜索头](../pattern/category-search-header.md) |
| 列表页 | [搜索列表（应用）](list/search-list/search-applications.md) | 按关键词查找应用，以卡片浏览应用说明、业务指标及操作入口 | [卡片型模块](../module/card-based-module/card-based-module.md) | [分类搜索头](../pattern/category-search-header.md) |
| 列表页 | [查询表格](list/table-list.md) | 结合周期摘要、趋势与模块分布查询任务 | [表格型模块](../module/table-module/table-module.md)、[卡片型模块](../module/card-based-module/card-based-module.md) | [列表工具栏](../pattern/list-toolbar.md)、[指标卡组合](../pattern/metric-card-group.md) |
| 列表页 | [业务台账](list/task-ledger.md) | 逐条核对、状态计数、组合筛选、详情与导出 | [台账装配](../module/list-recipes.md#业务台账) | [列表工具栏](../pattern/list-toolbar.md) |
| 列表页 | [标准列表](list/basic-list.md) | 成员名录、在线状态和邀请 | [列表型模块](../module/list-module/list-module.md) | [列表工具栏](../pattern/list-toolbar.md) |
| 列表页 | [卡片列表](list/card-list.md) | 按启停状态浏览和新建图片模板 | [卡片型模块](../module/card-based-module/card-based-module.md) | [首格新增](../pattern/add-card-entry.md)仅按需 |
| 详情页 | [基础详情页](detail/profile-basic.md) | 查看资源审批单、明细、附件与申请人 | [卡片型模块](../module/card-based-module/card-based-module.md)、[表格型模块](../module/table-module/table-module.md)、[审批流转](../module/timeline-recipes.md) | [指标卡组合](../pattern/metric-card-group.md) |
| 详情页 | [高级详情页](detail/profile-advanced.md) | 查看订阅交付、配额、签约、日志和复核人 | [卡片型模块](../module/card-based-module/card-based-module.md)、[表格型模块](../module/table-module/table-module.md)、[审批流转](../module/timeline-recipes.md) | — |
| 结果页 | [成功页](result/result-success.md) | 以成功结果为基准，按业务调整信息与后续操作 | 无 | [结果页装配](../module/account-result-recipes.md#结果页) |
| 结果页 | [失败页](result/result-fail.md) | 以失败结果为基准，按业务调整原因与处理操作 | 无 | [结果页装配](../module/account-result-recipes.md#结果页) |
| 异常页 | [403](exception/exception-403.md) | 呈现无访问权限状态，并提供返回首页入口 | 无 | [异常页装配](../module/account-result-recipes.md#异常页) |
| 异常页 | [404](exception/exception-404.md) | 呈现页面不存在状态，并提供返回首页入口 | 无 | [异常页装配](../module/account-result-recipes.md#异常页) |
| 异常页 | [500](exception/exception-500.md) | 服务暂不可用，安全时可刷新或返回首页 | 无 | [异常页装配](../module/account-result-recipes.md#异常页) |
| 个人页 | [个人中心](account/account-center.md) | 身份摘要、文章、项目、应用和协作关系 | [个人中心装配](../module/account-result-recipes.md#个人中心)、[列表型模块](../module/list-module/list-module.md)、[卡片型模块](../module/card-based-module/card-based-module.md) | [个人信息卡](../pattern/personal-profile-card.md) |
| 个人页 | [个人设置](account/account-settings.md) | 基本资料、安全、绑定和多渠道提醒 | [个人设置装配](../module/account-result-recipes.md#个人设置)、[列表型模块](../module/list-module/list-module.md)、[表格型模块](../module/table-module/table-module.md) | [表单](../pattern/form.md)、[头像编辑](../pattern/avatar-editor.md) |

表单与详情页先查[五个路由的装配顺序](../module/form-detail-recipes.md)。

列表页先查[七个路由的装配顺序](../module/list-recipes.md)。搜索列表的文章、项目、应用共用分类搜索头，通过内容类型切换；三者的结果结构及信息职责不同，分别保留为模板选型。查询表格、业务台账、标准列表与卡片列表见各自独立规范。

具体空间布局与分组、分步或重复条目能力按业务需求选择；表单内部使用的容器和组件不另计为模块类型。

表中列出模块与 Pattern 的选型层级，不将卡片内部内容另列为独立模块，也不重复列出指标卡组合内部的组件。具体内容、插槽及数量按业务需求选择，不以示例页面的数据或卡片数量作为固定配置。

独立结果或异常页直接使用 [Result](../procomponents-selection.md) 的 illustrated 形式，不附加流程或空卡片。表单内完成态可用默认 Result。页面由业务路由决定，异常代码与实际响应一致。

参考 Demo 时按 [路由对照](routes.json) 定位源码。id 仅用于识别示例，不能覆盖目标工程实际路径。监控页为历史参考，未列入当前 Demo 路由。
