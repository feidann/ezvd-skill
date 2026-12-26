# 资产解析流程

按[用途和变体](variants.md)核对默认值与实际状态，局部筛选和页面分类分别选型。

按[设计决策规范](design-principles.md)将业务需求转为可执行的资产调用方案。此阶段不执行工程初始化、页面编码或后台集成。

| 阶段 | 执行规则 | 输出 |
|---|---|---|
| 1．明确范围 | 区分新建／修改、整页／局部，确认内容、交互及需保留的已有结构；局部修改只解析受影响资产 | 本次需求与修改范围 |
| 2．选择资产 | 从 [Template 选型表](template/templates-selection.md)优先匹配 Template；按主要任务选择基准，依据[调整权限](design-principles.md#调整权限)确定可调范围。无合适 Template 时按 [Module 选型表](module/module-selection.md)优先组合 Module，特殊场景按 [Pattern 选型表](pattern/patterns-selection.md)补充 Pattern；已有 Template／Module 明确依赖的 Pattern 必须调用。Component 按上层规范及 [Components](components-selection.md)／[ProComponents](procomponents-selection.md)选型表选用 | Template 或资产组合、变体范围 |
| 3．读取正文 | 选型表仅作入口；必须读取所选资产正文及其必需的 Layout、插槽与组件规则。布局优先遵循具体业务 Template 的明确规定；未规定部分及无现成 Template 时遵循 [Template Layout](../layout/template-layout/layout.md)，不以通用规则覆盖业务特殊布局 | 规范依赖与关键约束 |
| 4．核对能力 | 读取目标工程 `ezvd-assets/manifest.json`，按 Registry／API 索引核对真实导出、参数、主题与验证范围；复用阶段 0 成果，仅增量核对变化项。首次接入未完成时转 [project-setup.md](../project-setup.md)；缺少必要依赖、主题或映射时按该流程局部补充，完成后返回本步骤，不全量重跑 | 可执行调用方式与验证范围 |
| 5．处理差异 | 按[资产复用](design-principles.md#资产复用)逐项核对直接调用和组合能力。先补齐接入与映射缺项。仅对已核实的能力缺口界定自定义范围，对已补齐的能力恢复复用 | 已解决差异、待解决项或阻塞项 |
| 6．交接实施 | 汇总资产组合、启用插槽、业务变化、关键约束及未解决项；确认外壳是否已有、页面名称、导航归属与路由需求 | Template 区调用方案及后台集成需求 |

选型后按“类别＋名称＋小类（如有）”精确查询 Registry 的 `key`，读取真实包名、导出、调用模式及 API 索引键；API／Token 索引只读所选条目，不重新全量遍历资产包。无精确匹配时记录缺项并按第 4 步处理，不猜测导出。

## 业务装配

按 plan 的 parent 组织子项。一个选项组跨多个布局插槽时，按每个 part.target 分发选中的组件。由 renderer 提供的分组只填内容，不重复创建容器。

新建业务优先用 --include 指定有依据的可选插槽，只有必选内容用 --include none。嵌套内容自动启用父槽，空包装自动移除。--slot 仅指定选型，不授权展示。旧项目可沿用 --omit。专用时间线命令沿用自己的参数。仅按 plan 中的插槽装配，props 固定，bind 来自业务，renderer 指向 layout/template-layout/variants.tsx 中的组合。when 是需核实的需求和权限条件，运行时权限收紧应移除对应槽。不可从 recipe 全量示例反推需求。

`kind: content` 表示宿主提供的数据或组件。required 只在父槽启用时生效。由业务组件承担的内容按实际接口绑定，可组合多个组件，无需创建同名包装。CLI 校验配方内声明的组件，业务自行传入的组件仍须通过 get 核实接口并在目标工程验证。

    node "$CLI" recipe collection-panel . --include filter,avatar,date --slot filter=RadioGroup
    node "$CLI" recipe collection-panel . --include panels
    node "$CLI" recipe application-card . --include status,favorite,openAction


CLI 随 Skill 打包，入口在 [scripts/resolve.mjs](../scripts/resolve.mjs)。随包携带 scripts、assets 和引用的规范。把下面的 `<SKILL_ROOT>` 替换为解压后含 SKILL.md 的目录。在目标应用的 package.json 所在目录执行，或把最后的点换成实际应用路径。

```sh
CLI="<SKILL_ROOT>/scripts/resolve.mjs"
node "$CLI" recipes
node "$CLI" recipes analysis
node "$CLI" recipes workspace
node "$CLI" recipe trend-comparison . --slot granularity=Select
node "$CLI" recipe project-overview-table . --omit filters,open
node "$CLI" recipes account-center
node "$CLI" recipe application-card
node "$CLI" recipe application-card . --omit menu
node "$CLI" recipe member-directory . --omit online,action
node "$CLI" recipe task-table . --slot filters=Input,Select
node "$CLI" recipe basic-form . --slot controls=Input,DatePicker --omit tags,removeFile
```

1. **发现**。recipes 可按 [Demo 路由标识](template/routes.json) 找出组合。返回的 spec 相对于 assets 目录。路由用于定位示例，不把模块当成整页。没有对应项时继续按正文装配并批量 get。
2. **选型**。recipe 不传项目时只读本地规则，checked 为 false，不能当作兼容性结论。选定组合后读取 spec 和对应业务模板。核对需求与规则差异，避免把 Demo 默认项作为业务要求。
3. **调整**。[卡片、列表、表格与表单规则](module/recipes.json) 和[看板与工作台规则](module/dashboard-recipes.json) 中 fixed 指定组件和固定参数，choice 从 allowed 选择，默认使用 default，content 由应用提供。用 `--slot 名称=组件名,组件名` 替换该槽的默认选择，用 `--omit 名称,名称` 省略 optional 项及其附属项。配方的插槽范围只约束当前组合。需求超出配方时，另查适用的公开资产并单独验证替换部分。缺少权限或内容时移除整个空区域。看板的趋势、流向、排期可按[图表数据核对](module/dashboard-recipes.md#可选数据核对)追加 `--data <文件>`。时间线沿用下方专用选项。
4. **核验**。传入项目后，检查 plan 所选组件的公开类型、props 静态值与 bind 属性名。required 列出组件的必填属性，业务数据和回调由调用方提供。必要时 get 继续查类型，重载组件以 overloads 中实际使用的签名为准。插槽名与 parent 表示装配关系，不能直接展开成 React 参数。
5. **实施**。checked 为 true 表示执行过检查，还要判断 ok。失败时按 diagnostics 中的插槽和导出定位差异，避免自动升级或改写已有页面。通过后按规范和页面需求实现，再检查完整 JSX、业务状态、布局、主题和无障碍。命令不生成页面，不检查实际点击效果。

[列表页](module/list-recipes.md) 的页头、分析与集合规则见[列表插槽](module/list-recipes.json)。`recipes task-ledger`、`recipes table-list` 等命令按路由列出可选组合。任务表和成员名录的 filters 按 `bindByComponent` 检查选中控件各自的事件和参数。业务台账、任务流转、模块分布、成员和模板可用 [--data 验证最小样例](module/list-recipes.md#数据核对)。

[表单和详情页](module/form-detail-recipes.md) 的共用布局和详情配置见[插槽规则](module/form-detail-recipes.json)。`recipes basic-form` 等列出组合，核对时分别执行 `recipe form-shell .` 和 `recipe basic-form .`。表单 controls 的事件名随所选控件核对。三种表单、资源明细和配额可用 [--data 检查脱敏样例](module/form-detail-recipes.md#数据核对)。

[个人页、结果页与异常页](module/account-result-recipes.md)按[插槽规则](module/account-result-recipes.json)核对。`recipes account-settings` 列出导航和各分区。身份摘要与通知矩阵可用 [--data 检查本地样例](module/account-result-recipes.md#本地核对)。独立反馈页可直接用路由同名 key，如 `recipe exception-500 . --omit refresh`。

## 组件查询

**先确定业务用途，再查目标项目里能用的接口。** 固定插槽直接查指定组件，可选插槽按需求先选再查。已有 Registry 记录保留业务语义、组合关系与验证历史。CLI 只在内存中读取应用当前安装的 `@easyv/theme-variables-react` 类型入口。用项目 Registry 里的真实导出名查询，大小写敏感。新旧记录冲突时核对实际解析路径和类型差异，不自动改版本。

在目标应用目录运行。以下环境变量仅为示意，替换为本机 Skill 位置。

```sh
CLI="<SKILL_ROOT>/scripts/resolve.mjs"
node "$CLI" --help
node "$CLI" list
node "$CLI" get Card,Badge,Button
node "$CLI" get Badge --props '{"variant":"primary","appearance":"soft","size":"xs"}'
node "$CLI" get TimelineGroup,TimelineEvent
```

- 已知名字直接用 get，多个名字用英文逗号分隔。也可从仓库根目录运行 `node "$CLI" get Badge apps/demo`。在多应用仓库分别按消费包的目录查询。
- 不确定导出名时用 list。keys 是类型入口声明的值导出，typeKeys 仅用于类型。组件、子组件、函数和类型都用 get 查询，按 entries 返回的 import 区分导入方式。不要把中文标题、文档分组或插槽名用作导出名。
- required 列出必填字段，props 显示组件参数、类型、可提取的枚举值和声明注释。默认略去大部分 React 原生可选属性，需要时加 `--all`。遇到嵌套类型可再次按类型名查询。主题实际像素、颜色或 CSS 仍查 Token 与样式。
- `--props` 只校验一个组件给出的部分 JSON 属性，适用于尺寸、风格等版本差异。通过仅代表这些参数的类型可用。仍需补齐 required，用真实工程检查泛型、回调、跨字段约束和 JSX。不要将凭据或真实业务单据放到命令行。
- 使用返回的包名、version、types 和 diagnostics 定位差异。出现缺失或错误时保留已有调用，说明不支持的参数与影响范围。不同工作区即使版本字符串相同也可能解析到不同声明。
- 已覆盖的组合按上方业务装配流程检查，其余组合按规范确定组件后批量 get。命令只读，不创建项目接入记录，也不自动安装、升级或写入页面。

## 时间线插槽的只读核对

选择 [团队动态或审批流转](module/timeline-recipes.md) 时，优先读取对应 key。脚本位于 Skill 的 scripts 目录，从目标应用的 package.json 所在目录解析类型。也可用 recipe team-activity 或 recipe approval-flow 加项目目录执行相同检查。每个模块一次查询，无须为每个插槽重复扫描。需要进一步查询节点字段时再用 get。

```sh
node "<SKILL_ROOT>/scripts/resolve.mjs" team-activity "<PROJECT_ROOT>"
node "<SKILL_ROOT>/scripts/resolve.mjs" approval-flow "<PROJECT_ROOT>" --owner Avatar,Badge
```

将 `<SKILL_ROOT>` 替换为包含 SKILL.md 的目录，`<PROJECT_ROOT>` 指向实际应用。使用 Node.js 18 或以上，在项目中解析 TypeScript。读取 JSON 的 ok 与进程退出码。0 表示探测通过，1 表示存在类型诊断，2 表示输入、依赖或解析异常。检查 diagnostics 或 error 决定下一步。owner 只核对所选导出，实际传参仍需在工程内检查。脚本采用独立的模块解析设置，项目自定义别名和编译选项以项目类型检查为准。

可追加 `--data <本地JSON路径>` 验证 Timeline 的 JSON 数据片段。label 与 title 使用文本或数字，JSX 与事件回调由业务工程检查。分组示例 `{"groups":[{"id":"today","label":"今天","items":[{"id":"a","title":"更新看板"}]}]}`，审批示例 `{"items":[{"id":"review","title":"复核","state":"current"}]}`。只传必要的本地示例，不传完整业务单据。工具不安装依赖、不执行组件包、不写项目。成功代表所选调用在目标项目类型入口通过检查，未覆盖浏览器、真实事件和主题。缺少 TypeScript、声明缺失或解析方式不适用时返回人工核对，查实际工程的公开入口和配置，不把环境问题当作版本不支持。

## 阶段边界

| 流程 | 负责范围 |
|---|---|
| project-setup | 首次接入工程，建立可复用的资产映射与验证记录 |
| 本文件 | 业务需求 → Template 区资产调用方案；不重复初始化或全量扫描 |
| [page](../layout/page.md) | 按方案搭建 Template 区，再完成 ProLayout、导航和路由集成及整体验收；细节引用对应布局与框架规范 |

搭建 Template 区前先确认 ProLayout 出口的宽度、留白和滚动边界。已有后台复用侧栏、顶部与路由结构；新建后台才装配完整外壳。本阶段仅形成调用方案，不代表页面已实现或通过验收；方案可在任务记录中保留，无须另建产物文件。
