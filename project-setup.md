# 工程检查、初始化与资产接入

建立可运行、可复用的目标工程及资产调用依据；不在此实现具体业务页面。

## 目录与执行边界

| 项目 | 规则 |
|---|---|
| 目标工程 | 必须位于 `<工作区>/output/`。用户明确要求其他位置时按其指令执行，不自行选择其他目录。写入前确定根目录，后续统一记为 `PROJECT_ROOT`，不把 Skill 安装目录当作目标工程 |
| 工程文件 | 源码、路由、配置、依赖声明、预览及构建产物均位于目标工程，沿用框架目录约定；构建目录仍在工程内部 |
| 规则与资产来源 | Skill 与外部资产包只作读取来源；未明确要求维护时，不将业务文件写入或修改这些目录，不依赖工作区相邻目录的私有副本 |
| 已有工程 | 复用现有结构、包管理器、锁文件、外壳与配置；不清空 output、不覆盖无关内容、不重复初始化 |
| 接入完成 | 工程可运行，固定记录齐全，接入范围及缺口明确；不等于全部资产、主题或业务页面已通过验证 |

## 业务模块与页面边界

新建工程按业务职责组织源码。实现前从需求列出「业务模块 → 页面任务 → 路由模式 → 入口文件」，与导航及隐藏页逐项核对。已有工程沿用目录和路由约定，只调整本次新增或重组的范围。

- **区分页面与状态。** 可独立访问的列表、新建、详情等任务各有自己的页面文件。同一详情的不同对象、角色视图、筛选、页签、弹窗、抽屉与分步流程中的步骤默认归所属页面。只有独立的访问与交付需求才升为页面。重定向、路径别名和父布局不重复建页。
- **页面负责装配。** 页面入口组合本页内容、数据和操作，或直接导出该页专属的实现。页面私有的列定义、表单、校验、交互状态、样式和组件随所属业务维护。单页简单逻辑可留在页内。禁止所有入口转发给按路径或编号选择整页内容的总组件，也不把各页逻辑集中到一个全局 hook、配置表或服务文件。
- **按使用范围共享。** 同业务多页共用的类型、请求、数据转换与流程放在该业务模块。模拟数据与真实接口通过同一模块的数据访问入口替换，页面不直接读写模拟存储。跨业务协作通过公开的业务接口或流程编排完成，不导入其他页面的私有实现。全局层保留外壳、导航、主题、会话和确有跨模块复用的基础能力。
- **按需建文件。** 新项目可用 `src/pages/<业务>/<页面>.tsx` 对应路由，`src/features/<业务>/` 承载专属实现与模块内复用，通用能力放在现有共享目录。按实际复杂度拆分，不为每页预建空目录或重复通用组件。框架扫描范围按[路由规则](framework/umi/routing.md#3-页面与路由注册)处理。

交接时在工程说明中保留上述索引，补充各模块的业务实现、数据访问入口、模拟范围和替换方式。与构建后的实际路由逐项比对。抽查两个不同业务页，分别追踪一次字段或操作变更，确认修改只涉及所属模块或明确共享的接口。单页工程只核对该页。独立 HTML 预览沿用同一套工程源码。

## 执行条件

| 状态 | 动作 |
|---|---|
| 首次接入，尚无有效成果 | 执行完整流程，建立阶段 0 接入记录 |
| 已接入，来源、版本与相关记录有效 | 复用成果，跳过重复安装、初始化、全量扫描和 Manifest 重建 |
| 资产包更新、来源变化或实际解析结果漂移 | 仅更新受影响的映射、API、Token 与验证记录；旧验证结论不自动继承 |
| 新增依赖／主题，或必要文件缺失、配置损坏、映射歧义 | 定位并局部补充或修复，不自动重跑全部阶段 |
| 新增页面或修改业务内容 | 不触发重新接入；按资产解析流程开展本次任务 |

## 流程

| 阶段 | 执行规则 | 完成依据 |
|---|---|---|
| 1．检查工程 | 确认 PROJECT_ROOT、新建／已有工程、框架、包管理器、运行命令与接入状态；读取工程约定及对应 framework 规则 | 目录与执行范围明确，已有成果可复用 |
| 2．确认资产来源 | `<ASSET_ROOT>` 是调用方提供、含 packages 和 apps 的设计资产源码根目录。仅有 npm 包时通过实际公开类型和样式核对，跳过源码定位。文中历史工程名仅标记来源，不假定相邻目录。实际运行来源以目标工程依赖、锁文件和解析结果为准。记录包版本／提交、实际解析入口、入口文件哈希及对应文档，不混用副本。无法定位来源时请求补充，不猜仓库或下载地址 | 组件、样式、主题及所需字体／图标来源明确，入口可解析 |
| 3．接入与建立映射 | 按需接入真实子包；扫描公开导出、类型、文档、示例与 Token。关联 Components、ProComponents、Module、Pattern、Template、Layout 规范及必要依赖；组合规范、原生内容与公开组件分开记录，小类映射为真实参数组合，不虚构导出或资产 ID | 规范可定位真实调用依据，缺口与未确认关系有记录 |
| 4．配置主题与应用出口 | 按[主题接入](layout/prolayout/theme/integration.md)及 [ProLayout](layout/prolayout/layout.md)准备运行承载。已有外壳复用，新建后台装配骨架与页面出口；真实路由遵循对应框架规则，不以预览 hash 映射代替。业务导航和具体页面路由交由 page 流程完成 | 样式、主题、骨架及出口可用，无重复 Provider、外壳或样式入口 |
| 5．验证接入 | 对本次范围通过公开入口建立最小调用，执行类型、构建与浏览器渲染检查；核对必需资源、主题计算样式及组合边界。完整骨架检查导航、折叠、正文滚动和主题控件；不得用简化演示替代真实工程验证 | 记录环境、证据、失败与未执行项；仅全部适用检查通过的条目标记“已验证” |
| 6．记录并交接 | 更新下列固定文件，确认引用可解析、状态一致；交给 [资产解析](assets/asset-resolution.md)。解析中发现缺项时仅返回本流程补齐受影响部分，再继续原任务 | 工程可运行，实际版本、验证范围与未解决项明确 |

## 资产与主题约束

| 项目 | 规则 |
|---|---|
| 组件入口 | 使用 `@easyv/theme-variables-react` 等实际子包公开入口；`easyai-design` 是资产工程名，不是默认组件导入名。API、文档与示例须对应实际接入版本 |
| 样式与主题 | 基础样式使用 `@easyv/theme-variables-styles`；主题按真实包与公开 CSS 入口记录，不由包名推断 `data-ui-theme` 标识 |
| 主题承载 | 公开组件 UiTheme 绑定项目主题。已有项目保留原有作用域。新建项目只使用项目自己的基础值与覆盖文件 |
| 主题配置入口 | 新后台仅在本机开发环境显示下载模板和上传替换入口，位于 headerActions 前。生产环境直接加载构建时的主题 |
| 自定义主题 | 按[项目主题](layout/prolayout/theme/integration.md#风格问答)完成风格决策，再用确认的参数生成 `src/theme/base.css`。该文件和 `src/theme/custom.css` 随工程交付。上传替换全部自定义项，留空项回到基础值。禁止导入内部 Demo 主题、示例包、调试记录或凭据 |
| Token 与验证 | 按实际资产生成并核对 Token 清单，不固定 Token 数量；逐套主题检查，不能以跨主题并集或 Token 齐全代替组件视觉验证 |
| 增量与运行时边界 | 重新装配时保留 custom.css。项目更换主题后更新相关文件哈希与验证记录。变更通过交付工程、版本管理或重新部署分发 |

## 主题管理入口

首次搭建按 [项目主题](layout/prolayout/theme/integration.md) 初始化文件、配置 Umi 开发插件和主题作用域，再执行只读检查。下载与上传沿用模块。仅调整页面时复用已有主题。

## 固定接入记录

[组件查询](assets/asset-resolution.md#组件查询) 可为下列记录提供当前 React 包的导出名、声明入口及参数依据。仅查询不会创建或改写记录。样式、图标、主题及运行验证需单独核对。

以下文件位于 `PROJECT_ROOT/ezvd-assets/`；验证辅助源码、产物与证据集中放在其 `verification/`，不散落到 Skill。

| 文件 | 内容 |
|---|---|
| `asset-inventory.json` | 资产来源、包版本／提交、实际解析入口、公开导出、样式／主题／文档／示例位置；单独记录 Skill 规范来源 |
| `asset-registry.json` | 选型名称、小类及规范依赖与真实包、导出、调用模式、规范入口的映射；明确组合规范与原生内容 |
| `api-token-index.json` | 公开参数、事件、类型、Token 与定义入口、经核对的调用组合；区分组件 API 与业务装配配置 |
| `verification-report.json` | 逐项状态“已验证／未验证／不支持”、版本与主题环境、示例及证据、失败原因、能力缺口；未确认项不宣称已支持 |
| `manifest.json` | 上述四份记录的引用、实际接入版本、解析入口与哈希、首次接入状态、验证覆盖范围与未解决项，作为后续统一入口 |

记录间引用相对 `ezvd-assets/` 解析；外部来源路径明确标注定位基准。同一来源内优先使用相对路径。验证只覆盖所记录版本、主题和调用示例，不替代后续页面布局、业务数据及交互验收。

## 需求核验

新增或重组页面使用以下两个数组。按本次范围逐页登记。实施前从需求提取 `asset-registry.json` 的 `requirements`，实施后根据浏览器实际渲染独立记录 `verification-report.json` 的 `rendered`，保留截图等证据。不可直接复制计划充当观察。每个路由和模块组合一条记录，合并已验证的交互状态。不同角色行为不同时按角色区分路由标识。指标口径、比较项和页头入口也要核对，可单独列项。

生成前执行 `node <Skill目录>/scripts/audit.mjs <项目目录> --plan`。每项填写 mode（direct 直接复用、compose 组合、gap 未覆盖）、basis（Skill 内实际参考的相对文件路径）和 components（直接使用或经封装使用的库组件名）。组合须填写 reason 解释为什么不能直接套用，以及保留的结构。缺口填写 reason 并继续其他项。脚本核对记录和参考文件，gap 会阻止通过。交付时 --scope 还核对组件是否在项目 JSX 中出现。命名导入以外的用法需另外核实。脚本不能判断组件是否用在正确位置，仍需核对每页截图。

示例为需求记录。观察记录使用相同的 route、module、presentation、actions 字段，按实际内容填写。

    {"route":"/home","module":"今日待办","source":"PRD 第 3.1 节","requirement":"按日期查看事项时间、名称和说明","presentation":"日历与时间轴","actions":["切换日期"],"mode":"compose","basis":"assets/module/timeline-recipes.md","components":["DatePicker","Timeline"],"reason":"只读日程沿用时间轴，标题区放日期切换，省略任务操作"}

运行 `node <Skill目录>/scripts/audit.mjs <项目目录> --scope`，Umi 工程同时加 [`--pages`](framework/umi/routing.md#页面入口核验)。检查范围内的漏项、额外模块、展示形式和操作差异。模块核验比较两份记录，不读取 PRD 或浏览器，来源真实性、字段内容和视觉效果由生成者对照原文及页面复核。不要用修改计划掩盖偏差。

### 结构登记与浏览器证据

先按用户任务确定有哪些独立模块。给下列需求记录加上 structure。默认同一路由属于同一视图，互斥面板或详情弹窗用不同的 structure.panel 区分，避免把隐藏的模块算入当前页面。不要从路由名、条数或样例内容猜测结构。

| 数据关系 | structure 示例 | 装配与检查 |
|---|---|---|
| 独立概览或统计 | {"kind":"overview"} | 同一排需对齐的卡片另加相同的 peerGroup 字符串，用 PanelTools 统一工具区最小高度。选择器限制到这一组 Card |
| 关联指标 | {"kind":"overview","metrics":{"count":5,"relation":"breakdown"}} | 按[指标选型表](assets/pattern/metric-card-group.md#业务语义与适用场景)确定分组。独立卡片登记 independent，使用 metricCards 检查可见数量和 card 变体，选择器限定到只包含这一组指标的容器。指标条按读数关系登记，含总量的构成用 breakdown，并列读数用 peers。后二者多项时用 [MetricStrip](layout/template-layout/metric-strip.tsx)，选择器指向单个分组。同行面板同时登记 peerGroup 时合并各项检查证据 |
| 整页访问异常 | {"kind":"exception","code":"403"} | 按实际分支登记字符串编码 403、404 或 500。选择器指向外壳内容区。检查恢复操作的去向和受限内容未渲染。 |
| 带页签的覆盖层 | {"kind":"overlay","host":"Drawer","first":"InfoList"} | 每个独立宿主在打开时检查。host 选 Drawer 或表单 Dialog。首项为分隔式属性列表时声明 first，其他内容省略。选择器指向可见宿主，初始滚动位置测量。 |
| 业务明细集合 | {"kind":"records","toolbar":["filters","tools"]} | 按[工具栏](assets/pattern/list-toolbar.md)登记实际启用的分组，只有标题不计入 filters。module 填明细名称。只有一个集合且无独立概览时用 page，否则用 section。将 scope 和 label 传入 TableRegion。选择器指向对应 Card |
| 主标题与摘要的记录 | {"kind":"list"} | 用 RecordCopy。选择器限定在每行的主次文本容器，选取非空样本 |
| 输入框内置操作 | {"kind":"inputAction"} | 用 InputAction。选择器指向含尾部操作的 Input 组。逐个检查操作前后图标位置 |
| 通知偏好 | {"kind":"preferences","types":3,"channels":2} | 按实际类型和渠道数登记。单渠道用设置行，多渠道调用 notification-matrix。选择器指向当前通知面板，使用已加载的完整样本 |

解析 --plan 的 scope.regions。每条 region 包含 route、module、slot 和适用参数。在对应路由与面板稳定后执行下例，将返回值作为该条 rendered 记录的 inspection 交给 --scope。检查前后保留宽窄屏及反例证据。结构变更后重新生成计划并重测。未声明的旧模块仅做基础核验，不能据此宣称已通过结构检查。

    const inspection = await page.evaluate(inspectVariants, [{ region, slot: region.slot, selector }])

inspectVariants 从 scripts/inspect-variants.mjs 导入。检查对象是 公开组件、[区域](layout/template-layout/regions.tsx)与[设置](layout/template-layout/settings.tsx)组合。复用宿主等价实现时，按实际语义节点调整项目端检查选择器，并保留同等约束。

### 台账与品牌运行检查

1.6.1 起重新执行 --plan。records 的 scroll 可为 table（表体承担）或 host（宿主承担）。pagination 可为 select（可选每页条数）、fixed（业务限定页容量）或 none。单集合默认 table 与 select，多集合或同屏概览默认 host 与 none。内嵌明细、弹层、跨区主表等按实际任务显式登记，例外在 reason 写业务依据。不要为跳过测试改模式。

保留原 inspection。另用同一路由的隔离测试数据分别提供长表（首屏可溢出且启用分页时至少两页）、一页非空数据。下例的 inspectLedger 与 inspectVariants 均从 scripts/inspect-variants.mjs 导入。每次先恢复第一页，等待布局、网络和字体稳定。长表检查会滚到底并点击下一页，不能在用户正在编辑的会话执行。

    const test = await page.evaluate(inspectLedger, { region, selector, sample: 'long' })
    // 更换为单页样本并等待加载完毕
    const single = await page.evaluate(inspectLedger, { region, selector, sample: 'single' })
    renderedRow.ledger = [test, single]

无分页表内滚动只需 long，宿主滚动且无分页免测。selector 指向唯一 TableRegion 卡片，可传 sizeSelector 精确定位页容量控件。宽窄屏均复查，保留真实截图。检查空态、筛选回首页、页容量切换和末页删减。若测试数据不足，标未验证并补样本，不伪造结果。

包含 AppLayout 或 SidebarBrand 的应用在 verification-report.json 顶层增加 brand。source 记录品牌来源与资产位置，expanded 和 collapsed 分别保存侧栏展开、收起稳定后执行下式的返回值。不同布局按实际宿主改选择器。人工核对截图与 Favicon 一致性，间接引用、包装组件、内联路径和图标另存仍需追溯来源。

    await page.evaluate(inspectVariants, [{slot:'brand', selector:'.ui-sidebar__brand'}])
