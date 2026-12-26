# 列表页装配

## collection-panel

仅在要求卡片内展示集合时装配。标题区 extra 依任务在 filter（同集合互斥筛选，默认 CardFilter，空间不足用 Select）、panels（不同分区 Tabs text）中选一个，也可都不选。无入口时不启用 more。人员用 avatar，日期用 date。列表为空时显示空态，切换控件仍可用。

按 [CLI 流程](../asset-resolution.md#业务装配) 先查路由，再核对实际需要的 key。[集合与分析插槽](list-recipes.json) 负责页面公共部分，[记录与卡片插槽](recipes.json) 负责结果内容。所有 key 都是装配规则，用 `plan` 里的公开组件实现。每页只用一个 PageFrame，局部接入时复用已有页头。无需导入 Demo 代码。

| 路由 | 选用顺序 | 可精简范围 |
|---|---|---|
| [table-list](../template/list/table-list.md) | task-actions → task-summary → task-flow、task-distribution → task-table | 纯查询只取 task-table |
| [task-ledger](../template/list/task-ledger.md) | ledger-actions → ledger-table | 记录核对、筛选与跨页导出 |
| [search-articles](../template/list/search-list/search-articles.md) | category-search-header → article-list | 单一文章集合无需分类页签 |
| [search-projects](../template/list/search-list/search-projects.md) | category-search-header → search-card-grid → project-card | 单卡仅用 project-card |
| [search-applications](../template/list/search-list/search-applications.md) | category-search-header → search-card-grid → application-card | 单卡仅用 application-card |
| [basic-list](../template/list/basic-list.md) | member-directory | 嵌入已有页面时 `--omit frame` |
| [card-list](../template/list/card-list.md) | template-gallery → image-card | 单卡仅用 image-card |

## 查询表格

- **task-actions**。导出、迭代周期、新建放在 PageFrame.extra。每项独立按权限启用，无操作时跳过该组合。周期变更刷新对应记录和摘要、重置页码。导出默认沿用当前周期及全部生效筛选，跨页导出要取得全部匹配记录。真实下载或异步任务受理后再反馈相应结果。
- **task-summary**。按 [独立指标组合](../pattern/metric-card-group.md) 装配紧凑 Metric。已完成、进行中、需跟进取当前周期真实统计，按期闭环率写明分母。无分母时呈现未知，零任务仍显示 0。不能把演示增量加到真实计数上。翻页和局部筛选不改变周期摘要。
- **task-flow**。一个 compact Card，extra 为时间范围，默认 Select。少量短选项可用 `--slot range=RadioGroup`，固定范围用 `--omit tools`。范围独立于页头周期时写清实际起止。Chart combo 左轴并列完成数和新增数，右轴显示累计净推进，按时间升序提供不重叠的时间桶。首个累计值可含期初余额，后续为前值加完成数减新增数，允许负值。缺失的时间段应先核实，不能直接按零填补。
- **task-distribution**。Card 展示同周期的模块分布。每项首行放模块名称、数量、百分比，下方 Progress ticks 使用同一百分比，tone 跟随主题。分母取互斥模块计数之和，不能用当前表格页的条数。跨模块重复归属时先按业务定义去重或改变占比口径。用列表和原生 button 串联整行点击，带 `aria-pressed` 和可访问名称。只读时用 `--omit select,clear`。
- **task-table**。Card 内用 [工具栏](../pattern/list-toolbar.md) 与 [DataTable](table-module/table-module.md)。根据[同屏结构](table-module/layout.md)决定明细标题。分析页左侧标题与可选状态 RadioGroup，右侧关键词 Input 与模块 Select。模块分布和下拉框共用一个 `moduleFilter`。再次选中同一分布项或清除时只重置模块。状态、模块取交集，关键词去首尾空白后匹配标题、编号、项目或负责人。按需求用 `--slot filters=Input,Select` 缩减条件。

表格在业务行类型上绑定 `rowKey="id"`。任务名称下补充编号和项目，其余列为所属模块、负责人、截止日期、预估工时、Badge 状态和操作。分页只用一套，Demo 每页 5 条。按记录 id 完成或重开，遵循服务端允许的状态迁移。成功后同步行、页头计数和相关统计，避免重复写入。筛选变化回到首页，最后一条移出当前页时校正页码。请求失败保留条件并允许重试。

## 业务台账

- **ledger-actions**。PageFrame.description 汇总当前业务范围内的总数和待跟进数。extra 里的导出与新建按权限独立启用。导出取所有符合条件且有权访问的记录，保留当前筛选，分页接口使用服务端导出。无结果禁用，CSV 处理引号、换行与公式注入。录入方式按[任务与上下文](../components-selection.md#任务与上下文)选择。
- **ledger-table**。按[工具栏](../pattern/list-toolbar.md)向 TableRegion 传入已启用的子项。需要密度切换时启用 view，RadioGroup 只切换密度，明细显示名称和编号两行，紧凑隐藏副行。Tabs 使用 text 外观、sm 尺寸和 text 计数，状态选项带 count。选项间距、选中和未选计数颜色由组件负责。常用条件直接可见，高级筛选按钮绑定 aria-expanded，显示已生效高级条件数，收起时条件继续生效。重置清除全部条件并保留密度，无条件时禁用。
- **计算顺序**。在授权记录中先做关键词、常用条件与高级条件的交集。示例关键词去首尾空白，忽略大小写匹配编号、名称、项目或负责人；常用条件为模块，高级条件为项目、负责人、工时和截止日期。先从交集统计全部和各状态数量，再按当前状态取行，最后排序、分页。服务端分页需另取同口径总数与状态分布。条件改变回第一页。
- **表格与详情**。DataTable 绑定稳定行键、受控分页和 Empty。示例每页 10 条，时间与工时按实际值排序，数字右对齐，状态用 Badge。详情与完成／重开用 link Button。属性核对可选 info。写入成功后刷新统计和行并校正页码，失败保留条件。只读可用 `--omit action`，无详情时用 `--omit detail` 移除整棵详情分支。

### 抽屉和页签表单

按[任务与上下文](../components-selection.md#任务与上下文)选容器。按需启用下列插槽。业务内容用 [content](../asset-resolution.md#业务装配) 接入。

| 任务 | 配方及参数 | 业务提供 |
|---|---|---|
| 仅查看自定义详情 | `ledger-table --include detail` | detailBody，可为任意业务组件组合 |
| 核对属性并切换关联内容 | `ledger-table --include info,detailTabs` | info 的 items、分区和记录数据 |
| 在详情发起录入 | `ledger-table --include createForm` | detailBody 与 fields |
| 从集合发起录入 | `template-gallery --include create` | fields |
| 分组录入 | 在对应配方的 --include 选项中加 formTabs | 页签和每组字段，共用一份草稿 |

detailBody 和 fields 分别填入对应容器的 children。info 是 detailBody 中可选的属性列表。只装配一次正文，不把插槽名当作额外 DOM 容器。需要同时保留集合筛选时加 filter。

- Drawer 的 trigger 接支持 ref 的行按钮，title 标识对象，description 显示编号，extra 放状态或操作。页签与正文遵循[宿主布局](../../layout/template-layout/layout.md#来源与复用范围)。正文独立滚动。footer 只在有动作时传入。保留筛选、页码和触发焦点。
- 关联记录按当前行 id 绑定。需要切换详情分区时启用 detailTabs。有明确的创建需求和写入权限时才启用 createForm，分组录入另选 formTabs。查看关联记录本身不授予创建能力。
- Dialog type="form" 的 trigger 放在操作所属位置。tabs、children 和 footer 独立传入。组件不自动生成表单。分组时在 tabs 放受控 Tabs。children 放一个有唯一 id 的原生 form，footer 放取消按钮和通过 form 属性关联的提交按钮。所有页签共用一份草稿。提交时检查全部字段，切换到首个错误所在页签并聚焦，失败保留输入，保存中避免重复提交。从详情发起时，成功后只关闭表单并更新对应记录。核对 Esc 先关最上层，关闭后焦点回到触发器。

## 搜索列表

`category-search-header` 使用[分类搜索头](../pattern/category-search-header.md)。让 Tabs.value 与路由对应，三个分类共享规范化后的关键词。各分类计数和正文使用相同的匹配规则，在分页前统计。需跨路由保留关键词时使用共同宿主或 URL。加载中别先显示零条，迟到的旧请求不能覆盖新结果。

| 分类 | 检索字段 | 结果与操作 |
|---|---|---|
| 文章 | 标题、摘要、分类、作者 | [article-list](list-module/body/article-content.md) 用一个 flush Card。只在有阅读目标时保留入口 |
| 项目 | 名称、编号、简介、负责人 | [project-card](card-recipes.md) 进度文字与轨道同源，缺少进度时 `--omit progress` |
| 应用 | 名称、简介、标签 | [application-card](card-recipes.md) 区分活跃用户、访问量、负载。可用 `--omit menu,load` 隐藏无权限菜单和缺失的负载 |

项目与应用共用 `search-card-grid`。Grid 按可用宽度传 3、2 或 1 列，gap 用 md。结果按稳定业务 id 渲染，不用可能重名的标题或显示顺序作键。无结果时在正文只显示一次 Empty，保留搜索框、清空按钮和分类切换。不要把结果网格再套一层 Card。

## 标准列表

`member-directory` 复用[成员名录](list-module/body/member-directory.md)。邀请在页头，状态与在线人数在 Card 内起始侧，末端搜索姓名、邮箱、角色或部门。全部、已加入、待邀请计数按同一成员全集计算。只统计已加入成员的在线人数。在线字段缺失时隐藏未知标记和不可靠的总数。

发出邀请、接受邀请、移除成员是独立事件。复制邀请链接成功不改变加入状态，不能从加入推断在线。写入失败还原原记录，保留已输入的条件。只读场景 `--omit invite,action`，没有在线数据再省略 online。空结果保留工具栏，无成员时按权限提供邀请。

## 卡片列表

`template-gallery` 负责新建、状态切换、计数与结果网格。`image-card` 负责[单张图片模板](card-recipes.md)。用同一份模板状态派生全部、启用、停用数量，右侧总量显示当前命中数。新建默认放页头，若选用[首格创建](../pattern/add-card-entry.md)，用 `--omit create` 去掉页头按钮，创建入口不计入模板数。

按[表单插槽](#抽屉和页签表单)装配创建操作。由业务选择字段、初值、校验与提交接口。成功后按排序和筛选策略更新集合与计数。取消、关闭和校验失败时保留原集合。

Grid 按容器容量传 4、3、2 或 1 列，间距参考 `var(--ui-space-3-5)`。仅按组件默认断点无法逐级降列时，由页面按实际可用宽度更新 columns。启停使用受控 Switch。写入后重算计数和结果，失败恢复状态。条目离开当前分类时把焦点移至下一条、上一条或筛选器。停用后仍应允许有权限的人重新启用。预览和开关互不触发。

## 数据核对

可选 `--data` 只检查本地 JSON 数组。提供下表最少字段即可，不需要真实姓名、邮箱或完整记录。`dataCheck.count` 是输入行数，空数组返回 `render: "empty"`。统计只覆盖输入集合，服务端分页时另核对全量统计。

| key | 一条最小样例 | 检查与返回 |
|---|---|---|
| task-flow | `[{"day":"第 1 天","created":2,"completed":1,"velocity":-1}]` | 时间标签唯一，计数非负整数，累计值连续 |
| task-distribution | `[{"name":"设计","count":3,"pct":100}]` | 名称唯一，百分比允许半个百分点的舍入误差，返回 total。总数为 0 时各项占比传 0 |
| ledger-table | `[{"id":"T1","status":"review","hours":2}]` | id 唯一，状态为非空文本，可选工时非负，返回按状态统计的 byStatus |
| member-directory | `[{"id":"m1","joined":true,"online":false}]` | 唯一 id 与布尔状态，返回 joined、pending、online。已加入成员在线信息不全时 online 为 null |
| template-gallery | `[{"id":"t1","enabled":true}]` | id 唯一。启用状态筛选或数据提供 enabled 时，每项均需布尔值并返回启停计数 |

```sh
node "$CLI" recipes table-list
node "$CLI" recipes task-ledger
node "$CLI" recipe ledger-actions . --omit create
node "$CLI" recipe ledger-table . --data ledger.json
node "$CLI" recipe task-flow . --data flow.json
node "$CLI" recipe task-distribution . --data modules.json
node "$CLI" recipe member-directory . --omit invite,action --data members.json
node "$CLI" recipe template-gallery . --data templates.json
```
