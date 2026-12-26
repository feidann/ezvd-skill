# Components 设计语义选型表

按[用途和变体](variants.md)核对默认值与实际状态，局部筛选和页面分类分别选型。

> **资产调用入口**：先读取目标工程根目录下的 `ezvd-assets/manifest.json`，按“类别＋组件名＋小类（如有）”定位真实导出、调用方式及验证记录，按 [组件查询](asset-resolution.md#组件查询) 批量检查所选公开接口。执行规则见 [SKILL.md](../SKILL.md)。

以外部资产包的 Components 一级条目为大类，按页内不同业务用途选择小类；小类可以是同一组件的不同模式，不要求独立导出。尺寸、颜色、状态、主题对比及接入演示不单列小类。

本表负责基础组件 Components 的设计语义选型，不定义资源路径。API、单体外观及交互遵循目标工程实际安装版本的外部资源包规范；Button / Entry 的入口集合布局是本表明确补充的应用层装配规则，不修改外部资产包。

## 大类选型表

| 大类／组件名 | 业务用途区分 | 可划分的小类 |
|---|---|---|
| Avatar | 标识单个对象、附带状态或展示多人 | Playground、Status、Group |
| Badge | 标识分类、身份或业务状态 | 语义状态、计数 |
| Button | 执行操作或进入业务功能 | Action、Entry，支持 link 与图标按钮 |
| Chart | 表达趋势、类别比较、占比、多维关系或完成度 | Area、Line、Bar、Horizontal Bars、Pie、Donut、Radar、Radial、Bubble、Funnel、Sankey、Combo、Gantt、Word Cloud、Metric |
| Checkbox | 勾选独立选项、多个选项或条款 | 无 |
| DatePicker | 按时间粒度及单值／区间选择日期 | Playground、Date Time、Month、Year、Range、Date Time Range |
| Dropdown | 通过触发器展开操作菜单 | 默认、compact |
| Field | 组织单字段、相关字段集或卡片式设置项 | Playground、Fieldset、Choice Card |
| IconTile | 用图标容器辅助识别功能或内容 | 默认、gradient、outline |
| Input | 输入短文本或多行说明、备注 | Playground、Textarea |
| Menu | 在页面中常驻展示操作菜单 | 默认、compact |
| Message | 即时提示操作结果 | 无 |
| Pagination | 切换分页数据的页码 | 无 |
| RadioGroup | 平铺互斥选项或以分段轨道切换选项 | Appearances、Segmented Track |
| Select | 从下拉列表中选择一个值 | 无 |
| Sidebar | 组织侧栏导航、分组及当前页面标识 | 无 |
| Steps | 展示流程步骤及当前位置 | 横排、竖排、已完成步骤回退 |
| Switch | 开启或关闭功能、设置 | 无 |
| Table | 展示记录，支持排序、勾选及分页 | Table 结构表、DataTable 数据表 |
| TimePicker | 选择时间 | 无 |
| Tooltip | 为元素提供简短补充说明 | 无 |
| Tabs | 切换内容或筛选维度 | Underline、Text |
| Progress | 展示任务或目标完成进度 | solid、ticks、pills |
| Tag | 标记内容关键词或分类 | 分类、轻量标签 |
| Dialog | 确认操作、提示信息、短表单 | confirm、info、form（可选 tabs、footer） |
| Drawer | 在列表旁查看详情、切换分区或编辑 | 默认右侧 md，可选 left、sm／lg／xl，按需填入 extra、tabs、children、footer |
| InfoList | 左侧名称、右侧属性值，适合详情与表单核对 | default、divided |

## 布局工具

从同一公开包导入 `Grid`（等列排布）、`Stack`（纵向分区）、`Cluster`（同行按钮、筛选或标签组）。Layout 是文档分组名。紧凑间距选 `gap="xs"` 或 `"2xs"`，先核对版本。Grid 默认随容器变化，仅在宿主已有明确收列规则时传 `responsive={false}`。

## 选型与参数

以下参数是新建页面参照 Demo 时的选项。增量修改保留既有属性、交互和主题覆盖。按目标工程实际类型核对，选型小类名不能直接当作导出名。

| 使用场景 | 调用与边界 |
|---|---|
| 用户与品牌 | AvatarImage 失败用 AvatarFallback，在线用 AvatarBadge。SidebarHeader 内用 SidebarBrand 展示产品 logo，按需传 collapsedLogo，分组间用 SidebarSeparator，用户头像放在用户入口。导航图标优先选实际存在的 Circle 系列。 |
| 计数与分类 | 侧栏计数可用 Badge 的 `variant="primary" appearance="soft" size="xs"`。轻量分类用 Tag 的 `appearance="subtle" size="xs"`。尺寸来自主题。 |
| 图标块 | 应用用 IconTile 的默认外观、lg，文章缩写用 outline、xl。颜色由 tone 驱动。 |
| 轻操作 | 清空、重置用 Button 的 link。仅图标操作用 ghost 配 icon-sm 和可访问名称。 |
| 浮层 | Dropdown、Select、DatePicker、TimePicker 可显式传 `contentAppearance="compact"`。常驻 Menu 对应 `appearance="compact"`。主题负责圆角，保留键盘焦点。 |
| 表单与流程 | Field 关联标签、说明与错误。Steps 默认水平，竖排传 `orientation="vertical"`，current 从 0 开始。允许回退才传 onStepBack。审批记录选 [Timeline](procomponents-selection.md)。 |
| 数据与设置 | DataTable 用于数据驱动的列、行及分页。固定通知矩阵用 Table、TableHeader、TableBody、TableRow、TableHead、TableCell 和 Switch，每个开关名称包含行和渠道。 |
| 进度 | Progress 的 ticks 适合项目或配额，pills 适合紧凑指标。保留数值、单位及可访问名称。 |
| 反馈与核对 | 按[任务与上下文](#任务与上下文)选择容器。短时反馈用 message。InfoList 的 variant=divided 仅分隔相邻属性行，首尾不加线，valueWeight 控制值字重。上下多列的旧场景见 DescList。 |

### 任务与上下文

先判断任务能否在当前上下文中完成，再决定是否分区。动词、对象名称和字段个数不能单独决定容器。

| 需要保留的关系 | 默认选择 |
|---|---|
| 有独立访问入口、跨步骤依赖，或需要持续编辑和大量工作空间 | 独立页面，按流程选择详情或表单布局 |
| 需要保留集合的位置和筛选，围绕选中对象查阅、切换相关信息或就地编辑 | Drawer，退出后返回原位置 |
| 围绕一个明确动作做确认或短时录入，完成后回到发起位置 | Dialog，按确认、提示或录入选择类型 |

只有内容可以平行切换时才考虑页签。有先后依赖的阶段按流程推进。表单由录入需求决定，和是否分区独立。具体插槽与交互见[抽屉和页签表单](module/list-recipes.md#抽屉和页签表单)。

## 小类选型表

小类名通常沿用预览标题；同一示例包含多个业务类型时，使用其中的类型名。Button 按本表明确的操作／入口业务职责划分，不以呈现形式代替业务小类。小类名是选型标识，不等于组件导出名。

### Avatar

| 小类名称 | 业务用途 |
|---|---|
| Playground | 单体头像，标识一个人物或对象 |
| Status | 状态头像，附带在线、忙碌等状态 |
| Group | 头像组，展示多人或团队 |

### Button

| 小类名称 | 业务用途 |
|---|---|
| Action | 操作当前对象或推进流程 |
| Entry | 进入业务页面或功能 |

**先判断业务职责，再选择呈现方式。** Action 用于提交、处理、删除、继续等当前对象或流程动作；Entry 用于快速开始、常用功能等业务导航。不能仅凭“查看”等按钮文案分类：打开当前记录详情可属于对象后续操作，集中陈列多个业务功能则属于入口集合。Button 是实现载体，Body、Header 或 Footer 的位置由业务职责和模块插槽共同决定，不是所有 Button 都属于 Footer。

| 呈现方式（非业务小类） | 适用表达与原有名称 |
|---|---|
| 文字 | 用文字说明操作或入口；原 Playground |
| 仅图标 | 紧凑表达，必须有可访问名称；原 Icon Only |
| 图文 | 图标辅助识别操作或入口；原 Icon With Text |

两类均从 `@easyv/theme-variables-react` 调用同一个公开 `Button`，使用现有 `variant`、`size`、`leadingIcon`、`trailingIcon`、`disabled`、`loading`、`onClick` 等接口。Action／Entry 是我们的选型与装配语义，**不向外部组件传入 `kind="entry"`、`entry`、`href` 等虚构业务参数，不新增组件库导出或修改资产源码**。已有模块中的 Button / Playground、Icon Only、Icon With Text 仍可作为呈现方式定位，后续按业务职责补充 Action／Entry，不解释为新导出。

Action 的外部排列由所在 Header.Actions、Footer.Actions、List Item.Actions 或 Table 单元格规范管理；本表不将其统一固定到 Footer。**成组的 Entry 必须遵循下方“业务入口布局规范”，不能沿用 Footer 操作组的按内容取宽、自动靠右和参差折行规则。**

#### 业务入口布局规范

适用于多个同级业务页面或功能入口组成的集合，例如工作台“快速开始”。入口集合是内容主体，应由 Module 的 **Body 入口插槽**承载；标题属于 Header。仅因入口使用 Button，不启用 Footer 或 Footer 前的 Divider。Header 到 Body 的留白仍归 Module Layout，本规范只管理 Body 内的入口集合及各入口根节点。

**提炼依据与边界。** 历史工作台的“快速开始”以公开 Button `variant="secondary"` 配合 `Grid columns={3} gap="sm"` 呈现六个导航入口。实际运行中，同一行各入口等宽、文字居中，按钮拉伸至网格单元宽度；容器变化时列宽随之变化，收窄后可降为单列。Grid 的 sm 间距映射 `--ui-space-3`。这些关系是本规范的提炼来源，不复制 demo 私有样式，不把六个入口、测量到的像素宽高或其祖先容器触发的断点当作通用业务参数。

| 布局关系 | 规则 | 资产／主题依据 |
|---|---|---|
| 集合与容器 | 透明网格使用 Body 可用宽度；从起始侧按业务顺序逐行排列，不新增背景壳、边框、阴影或重复四边 padding | Module 承担外层留白；集合 `min-inline-size:0` |
| 同行入口 | 等宽列，Button 根节点铺满所属单元；不按文字长度形成不同按钮宽度，也不将整组推至末端 | demo 的等分 Grid＋Button 拉伸关系；轨道 `repeat(k,minmax(0,1fr))` |
| 入口内容 | 文字与可选图标在按钮内部居中；调用公开图标插槽，保留组件内部 gap、padding 与图标尺寸 | 公开 Button 自身布局，不复制 label／icon 内部 DOM |
| 入口外观 | 快速入口集合默认 `variant="secondary"`、`size="sm"`；同组一致。其他业务需要改变呈现时明确配置 | 背景、边框、圆角、字号、状态与动效均由资产主题提供 |
| 相邻列／相邻行 | 横纵间距均为 `var(--ui-space-3)`，只在相邻有效入口之间产生；不加按钮 margin | 公开 Grid `gap="sm"` 的主题映射 |
| 集合列数 | 按有效入口数量确定优选列数：1个用1列，2个用2列，3个用3列，4个用2列，5个及以上用3列；列宽随容器等分伸缩，不固定按钮宽度。空间不足时按下述容量规则降列 | 数量规则为业务约定；不将三列上限直接套用于四个入口 |
| 末行不足 | 沿用前面各行的列轨道，从起始侧排列；不把末行重新均分、不右对齐、不生成占位按钮 | 等分网格的自然装配关系 |
| 集合高度 | 随实际行数自然增加；同组短文字入口沿用 Button 正常高度，不锁定模块高度或填满页面剩余空间 | Button 高度由公开 size 及主题决定 |
| 边线 | 集合不自带标题下分隔线或行分隔线；Button 自身边框保留。若模块存在其他有效 Footer，其分隔只归属那个 Footer | 不把入口集合伪装成 Footer.Actions |

**容量与降列。** 以入口集合的实际内容宽度 W 为预算，G 为当前主题的 `--ui-space-3`。M 为本组最长有效入口在正常 Button 字号、完整文字、图标、内部间距、padding 与边框下的自然所需宽度，可用同主题实际根节点测量；它是测量输入，不是新增 Token 或固定卡宽。先按有效入口数量确定优选列数 p：`N=1 → p=1`、`N=2 → p=2`、`N=3 → p=3`、`N=4 → p=2`、`N≥5 → p=3`。再选取满足 `k × M + (k - 1) × G <= W` 且 `1 ≤ k ≤ p` 的最大列数 k；一列仍不足时采用下文极窄回退。每列宽度为 `(W - (k - 1) × G) / k`。入口数量变化时重算优选列数；随主题、字体、容器、侧栏、文案和图标变化重新判断实际列数，空间恢复后回到数量对应的优选列数，不仅按浏览器视口固定断点降列。此容量规则是自有装配约定，不声称 demo 已按该公式实现。

一列仍放不下完整名称时，应用层只在本集合的 Button 根节点局部允许文字自然换行，采用正常尺寸的最小高度与内容自然高度，不缩小字号、不省略入口名称、不撑宽页面；这属于极窄回退补充，不改写全局 Button 或内部 label 选择器。连续长串可在传入的自有行内名称包装中断行。同组其余入口仍按原有列线对齐，不借机将任何按钮自动放大为强调操作。

**导航与缺省。** 每个入口提供稳定标识、清晰名称与明确业务目标；可选图标不代替名称。通过现有 Button 的 `onClick` 对接工程导航；需要原生链接语义时使用工程已支持的链接能力，不假定 Button 具有 href／asChild 接口。没有可达目标时明确未接入或按业务禁用，不伪造路径。移除入口时移除该项和关联 gap；零项时移除整个入口集合及其空包装，单项时占满本组。键盘、焦点、禁用态仍沿用真实组件。

**使用检查。** 检查1／2／3／4／5／6／7个入口的优选排列，重点核对四个入口为2×2、五个为3＋2；同时检查不同字数入口等宽、短文字居中、容量降列及恢复、末行对齐、长名称、增删入口及三套主题；确认无 Footer 布局、额外 Divider、重复 padding 或虚构组件参数。本表补充规则不表示已有 Module／Template 或预览已经迁移，调用它们时须同步对应 Body 插槽与实现。

### Chart

| 小类名称 | 业务用途 |
|---|---|
| Area | 面积图，强调趋势及量级 |
| Line | 折线图，比较数值随时间的变化 |
| Bar | 柱状图，比较不同类别的数值 |
| Horizontal Bars | 条形图，横向比较类别数值 |
| Pie | 饼图，展示各部分占比 |
| Donut | 环形图，展示占比并保留中心信息区 |
| Radar | 雷达图，比较对象的多维表现 |
| Radial | 径向图，展示完成度或已完成／剩余关系 |

补充按任务选用的 Chart.type 值。分布关系用 `bubble`，转化用 `funnel`，投入流向用 `sankey`，排期用 `gantt`，组合对比用 `combo`，高频词用 `wordCloud`，图内指标用 `metric`。页面独立指标卡选业务组件 Metric。保留项目已有的色阶和悬浮配置，验证零值、窄容器及主题切换。

### DatePicker

| 小类名称 | 业务用途 |
|---|---|
| Playground | 选择单个日期 |
| Date Time | 选择日期和具体时间 |
| Month | 按月选择 |
| Year | 按年选择 |
| Range | 选择起止日期 |
| Date Time Range | 选择起止日期及具体时间 |

Month、Year 位于 Month And Year 示例；日期显示格式不单列小类。

### Field

| 小类名称 | 业务用途 |
|---|---|
| Playground | 单字段，组织标签、控件及说明 |
| Fieldset | 字段集，组织一组相关字段 |
| Choice Card | 选项卡片，将标题、说明与选择控件组合为设置项 |

### Input

| 小类名称 | 业务用途 |
|---|---|
| Playground | 单行输入，填写短文本 |
| Textarea | 多行输入，填写说明或备注 |

### RadioGroup

| 小类名称 | 业务用途 |
|---|---|
| Appearances | 普通互斥选项，平铺比较并选择一项；描边、填充属于外观配置 |
| Segmented Track | 分段选择，在连续轨道中切换分类或筛选条件 |

### Tabs

| 小类名称 | 业务用途 |
|---|---|
| Underline | 切换主体内容，如销售额／访问量 |
| Text | 切换筛选条件，如时间／渠道 |

搜索分类、详情和个人中心以公开 Tabs 切换主体。仅筛选当前集合的互斥值可用 RadioGroup 的 segmented。

两类位于 Appearances 示例，分别对应 `appearance="underline"`（默认）和 `appearance="text"`；均调用 Tabs，不是独立导出。此处按业务用途区分，禁用状态和主题对比不单列小类。

#### Tabs 通用布局规范

先按[宿主区域](../layout/template-layout/layout.md)选择留白和计数外观。所有模块选用 Tabs 时优先引用本节，不各自重定留白和底线；不修改外部资产包。Tabs 的字体、选项间距、选中线、状态与键盘交互仍由真实组件负责。

- **留白只计一次**：文字与宿主内容起始线对齐，上方及两侧留白由宿主 Layout 提供；已由宿主提供时，仅通过本场景的公开 className／style 取消 Tabs 根节点的重复横向 padding，不改内部选项。
- **Underline**：中性底线贯通整个宿主 Header，包括右侧筛选区域，左右到达 Header 边界；用宿主组合边界承接这条线，并取消本场景 Tabs 根节点原底线，避免双线。选中强调线仍由 Tabs 自带，只跟随当前选项。独立使用时由 Tabs 自身承担底线，不重复绘制。
- **Text**：不生成中性底线或选中下划线；按宿主筛选区排列，不套用 Underline 的组合边界。
- **单行高度与溢出**：单行 Header 沿用当前主题的 Tabs 正常高度及宿主留白，不因列伸展拉高。选中线可能在根节点边缘延伸，包装层不得仅因这类装饰溢出设置 `overflow:auto` 并产生纵向滚动条；优先保持装饰可见，不裁掉选中线。确需极窄横向访问时单独处理并验证，不连带启用 Header 纵向滚动。
- **换行**：空间充足时按宿主 Header 规则同行；不足时 Header 自然增高，贯通底线跟随整体下缘，选中线保留在选项所在行，不拉高选项或覆盖筛选。底线属于 Tabs 组合，不是 Module Divider。

检查文字起始线、重复留白、底线两端及筛选下方贯通、单条选中线，以及主题切换与窄容器；不得全局覆盖其他 Tabs 或要求模块复制内部样式。

## 选型边界与输出

布局工具按独立分组查找，业务组件见 [业务选型](procomponents-selection.md)，主题由 UiTheme 承载。

先选大类，再按业务用途选小类；实施前核对外部包的公开接口和对应规范，无法满足的需求记录为能力缺口。

选型结果：**页面／分区 → 业务目的 → 大类 → 小类（如有）→ 选择理由 → 待确认能力或缺口**。
