# 动态记录 List Body

按日分组的团队动态直接遵循 [team-activity](../../timeline-recipes.md)，用 groups 传入事件。以下 TimelineItem 的插槽、时间与布局仅适用于普通列表模式。

本类型的 Body 以单条已发生事件为单位，组织事件主体、事件描述、发生时间及必要的上下文和关联入口，回答“谁／什么对象、发生了什么、何时发生”。待处理事项采用“任务与待办”，错误原因及修复入口采用“问题与错误”，不因复用相同组件而合并业务类型。

业务分类入口见 [List Module](../list-module.md)。本类型优先通过外部业务组件 Timeline、TimelineItem 实现；外层容器留白、Header／Body 间距、多条重复及分隔遵循 [List 通用 Layout](../layout.md)。单条 Item 的应用层插槽组合与适配在本文件定义，组件自身内部规则继续沿用资产规范。

## 二级插槽

| 插槽 | 业务语义 | 组件／原生内容 | 是否可选 |
|---|---|---|---|
| 事件主体标识 Identifier | 辅助识别事件涉及的人物或对象，不单独代替事件描述 | Avatar / Playground；必要时使用当前图标包的真实图标 | 可选；没有可靠人物或对象标识时省略 |
| 事件描述 Title | 说明主体已经发生的行为及相关业务对象，可以是完整事件句 | 原生文本、业务链接 | 必选；不强制改写成短名称或重复生成标题 |
| 发生时间 Time | 表达该事件发生的时间，而非任务截止时间或页面刷新时间 | 原生时间文本、time | 有可靠发生时间时默认使用；业务要求追溯时间时必选，缺值不能编造 |
| 补充信息 Description | 补充事件结果、对象或必要上下文，不重复完整事件描述 | 原生文本、业务链接 | 可选；业务必须保留的上下文不因区域可选而删除 |
| 关联操作 Actions | 查看该事件或相关对象的详情，执行业务明确允许的关联操作 | Button / Playground、业务链接；确有图标操作时可选 Button / Icon Only 并辅以 Tooltip | 可选；无真实操作时省略，不默认允许修改或删除已发生记录 |

以上为单条动态记录的语义插槽，不是组件 Props。人物姓名、对象名称、动作、时间值是业务数据，不为每个字段新增组件。组件名称沿用 [Components 选型表](../../../components-selection.md) 和[业务组件选型表](../../../procomponents-selection.md)，具体公开调用见下表。

插槽按实际事件组合，不要求全部启用。常规动态可使用 Identifier、Title 和 Time；没有头像的事件仍可使用 Title 和 Time；复杂事件按需增加 Description 或 Actions。只有 Title 也能形成有效记录，但必须能识别事件本身；业务要求的时间或上下文不能因可选而静默丢弃。

### 插槽组合与启用

- Title 应说明必要的主体、行为和对象；已有头像不表示可以省略文字中的必要主体名称。系统产生的事件按业务描述，不虚构一个人物作者。
- Identifier 用于事件主体识别，不默认展示当前登录用户头像。Avatar 的图片和 fallback 均须对应实际人物或对象，装饰图标不能成为唯一事件说明。
- Time 与 Description 是独立业务职责，但共同映射到 TimelineItem 的一个 `description` 接口。由应用按本文件内部规范组合，不重复渲染两个 TimelineItem，不传入虚构的 `time` 参数。
- 事件中的人物或对象可以有独立详情链接；独立的“查看”等操作属于 Actions。指向同一目标的重复入口按实际需求选用，不默认同时生成名称链接和查看按钮。
- 单项 Actions 只关联当前事件；日期筛选、分类切换、集合统计与“全部动态”入口属于 Header 或页面，不在每条记录中重复。
- 未启用插槽不渲染、不保留空包装或关联间隙。可选补充内容全部缺省时不传入空 description 包装；Title 缺失时记录数据或装配缺口，不用空行维持记录。

### 资产调用与命名

先读取目标工程 `ezvd-assets/manifest.json`，按 Registry 条目定位当前 子包公开入口、API／Token 索引与验证状态。TimelineItem 是 Timeline 条目的公开组件，不为每个语义插槽建立独立资产导出。

| 选型名称／语义插槽 | 真实公开调用 |
|---|---|
| Timeline | `Timeline` 承载重复的 `TimelineItem`；集合层不再套普通 Item 分隔包装 |
| Identifier | 内容传入 `TimelineItem.media`；使用 Avatar 时组合真实的 `Avatar`、`AvatarImage`、`AvatarFallback`，图标从 `@easyv/react-icons` 的实际导出选用 |
| Title | 内容传入 `TimelineItem.title`，当前公开类型为 ReactNode；可以传原生事件文字与业务链接组合，不额外嵌套重复标题 |
| Time＋Description | 有效内容组合后传入 `TimelineItem.description`，当前公开类型为 ReactNode；原生 time 使用有效 `dateTime` |
| Actions | 内容传入 `TimelineItem.extra`；文字动作使用 `Button` 的 children 与 `onClick`，图标按钮使用公开 `size="icon-*"` 并提供操作名称 |
| Tooltip | `Tooltip` 包裹可接收 ref 的实际按钮；只补充提示，不替代按钮的可访问名称 |
| 业务链接 | 使用目标工程实际路由链接或原生 a，属于应用组合，不声明为资产包的同名组件 |

`media`、`title`、`description`、`extra` 是当前需要核对的真实接口，Identifier、Time、Actions 等是语义名称，不直接作为同名 Props 传入。类型和 API 有变化时更新映射，不使用内部节点选择器模拟已移除的公开接口。

### 时间、操作与可访问性

- 时间展示由业务提供明确口径和时区，排序由集合数据逻辑完成。相对时间需有可靠原始时间；不能用页面加载时刻替代缺失的发生时间。时间分组与组标题不属于单条 Item。
- 使用原生 time 时，只有能构造有效机器可读时间才设置 `dateTime`；无法解析的“昨天”等文案不直接填入该属性。
- 事件描述中的每个入口关联真实对象；链接导航、Button 执行动作，不能只根据颜色或图标赋予点击行为。整条记录默认不是点击容器，避免与内部链接和操作冲突。
- 头像附近已完整说明人物身份时，装饰头像可避免重复朗读；只有图标的操作必须有可访问名称。必要的主体、事件与时间不只通过头像、颜色或悬停提示表达。
- 动态读取不自动标为持续播报的 live region，也不自动获取焦点。新增记录、分页或刷新由业务确定，不因 Item 结构支持重复就宣称已接入推送或加载更多。
- 查看、处理等事件回调按实际业务绑定，未执行后端动作不显示完成结论；不默认赋予撤销、删除、编辑动态的权限或能力。

### 空值与主题替换

- Time 缺值且业务允许省略时，移除该内容；业务要求时间时明确标记未知或待加载，不填入推测日期。Description 缺省不影响其他有效插槽。
- 0、false 等数据需按事件语义格式化后展示，不作为空值直接删除；原始对象和空白字符串不能直接输出为说明。
- Timeline、TimelineItem、Avatar、Button、Tooltip 沿用当前主题和公开参数，不重画条目、不固定颜色或通过后代样式覆盖组件内部节点。
- 原生组合内容继承 TimelineItem 所属槽位的文字主题；Time 与 Description 的组合、单条 Item 内部间距及空间不足处理遵循下文规范，不增加固定像素或同义 Token；集合间距仍由通用 Layout 与组件规范管理。
- 主题替换不改变事件标识、时间含义、数据顺序及操作目标。Portal 提示等依赖现有主题作用域，不能只替换页面背景而遗漏浮层。

使用真实 `Timeline`、`TimelineItem`，不重新编写条目外壳或覆盖组件内部结构。以下区分资产已有行为与应用自有插槽组合；集合重复与分隔仍遵循 [List 通用 Layout](../layout.md)。

### 内部布局

| 插槽关系 | 放置与空间分配 | 间隙配置项及默认主题映射 |
|---|---|---|
| Identifier → 文字组 | 分别通过 media 和文字槽位交由 TimelineItem 横向排列、顶部对齐；缺省标识时不留占位 | 沿用组件条目 gap：`--ui-space-3` |
| 文字组 → Actions | Actions 通过 extra 接入；当前组件使用自动起始外边距推至行末，extra 自身垂直居中且不压缩 | 最小间隙沿用条目 gap：`--ui-space-3`；实际距离包含自动分配的剩余空间，extra 内部 gap 为 `--ui-space-2` |
| 单条 Item 自身留白 | 完整复用组件的内边距、行方向负外边距和 hover 范围，不清除后再补同一边界 | 当前资产 padding：`--ui-space-2`；行方向 margin 为其负值，属于组件契约，不用于抵消模块 padding |
| Title → 时间／补充信息 | Title 在前，description 在后，由 TimelineItem 自带文字组纵向组织；description 为空时不渲染 | 沿用组件文字组 gap：`--ui-space-1` |
| Time → Description | 两者同时有效时，在传入 description 的应用自有内容组中按“时间、补充说明”顺序纵向组织；只存在其一时不生成额外行或间隙 | descriptionItemGap → `var(--ui-space-1)`，仅作用于应用自有组，不改组件文字组 |
| Actions 中多个有效操作 | 按业务顺序组织，不均分宽度；空间不足时可在应用自有操作组内换行 | actionGap → `var(--ui-space-2)`，同时用于组内换行 |

当前 TimelineItem 文字组未设置 flex:1，但 extra 已由资产样式使用 `margin-left:auto` 和 `align-self:center` 实现行末对齐与垂直居中。直接使用公开 extra 即可，不新增对齐参数、不复制账户设置布局，也不通过内部选择器重复覆盖。该行为由当前资产维护，版本变化时重新核对。

应用组合只在 `description` 中使用自有的 span 分组：可设置 `display:flex; flex-direction:column; gap:var(--ui-space-1)`。时间与补充说明使用原生 span／time，保持有效 HTML 结构，不在组件输出的 span 内嵌 div、p 或标题块。Title 中的事件句与链接保持行内组合，不额外增加默认段落 margin。

### 文字与主题配置

| 内容 | 当前主题映射／调用规则 |
|---|---|
| 事件描述 Title | 沿用 TimelineItem：`--ui-font-size-body`、`--ui-font-weight-medium`、`--ui-color-text-primary` |
| Time 与 Description | 继承组件 description：`--ui-font-size-caption`、`--ui-color-text-tertiary`；不为时间另写固定字号 |
| 字体与行高 | 继承工程主题的 `--ui-font-family-sans`、`--ui-line-height-body`；宿主提供主题文字环境 |
| 人物 Avatar／实际图标 | 使用公开组件正常尺寸；没有业务声明时沿用 Avatar 默认尺寸，不根据 Item 行高手动缩放 |
| 交互状态与圆角 | 沿用组件的 `--ui-color-fill-subtle`、`--ui-radius-control-lg` 和动画主题配置，不重画 hover 底色 |
| Button、Tooltip | 沿用组件尺寸、文字与交互主题；不借事件文字规则覆盖控件内部字体 |

这些是当前资产的核对映射，不是新增 Token 或要求永久保持的样式副本。组件内部由资产维护；仅 description 和 Actions 的应用自有组合使用本节规定的间距。

### 长内容、换行与能力边界

- 事件句、时间与补充说明保持业务阅读顺序，正常文本使用组件提供的可收缩文字区自然换行，不给 Item 固定高度或默认行数，也不强制单行省略。
- 对连续长标识，在传入 title／description 的应用自有行内包装上使用 `overflow-wrap:anywhere`，不修改组件内部文字节点；链接仍可单独访问。
- 多个操作只在 extra 中的自有操作组内按序换行，控件保持资产正常尺寸；不可通过缩小头像、按钮或字号强留同一行。
- 当前组件没有公开的“窄容器自动改成纵向 Item”策略。若所选标识、必要操作及间隙已无法在实际宽度内容纳，应记录该组合的能力缺口并确认扩展方案；不得静默隐藏操作、增加断点覆盖内部 DOM，或宣称所有极窄宽度均已支持。
- 对常规、长事件、多操作、缺省 media／description／extra 和三套主题分别检查；需要的排列超出公开能力时在实施前提出，不以临时自绘 Timeline 作为已验证组件调用。
- 外层只负责模块四边留白和 Header → Body 间距。Timeline 的自身 padding 与负 margin 保持原样，不与普通 Item 的留白、边线或编号叠加。

在目标工程中验证交互与主题适配，不能使用历史预览代替验收。
