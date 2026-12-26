# 应用与项目 List Body

下文为逐行概况。搜索结果和个人中心的卡片集合直接调用 [卡片业务装配](../../card-recipes.md)，不叠加列表项容器。

本类型用于浏览单个应用或项目的名称与概况。应用补充一组业务指标，项目补充业务状态。以分配事项、跟进期限或完成进度为主要任务时选[任务与待办](task-todo.md)，不只根据对象名称判断业务类型。

业务分类入口见 [List Module](../list-module.md)。外层容器留白、Header／Body 间距、多条 Item 的重复及分隔遵循 [List 通用 Layout](../layout.md)；单条 Item 的二级插槽、内部排列、文字主题及适配在本文件定义。独立卡片的重复采用 Card-based Module。

## 二级插槽

| 插槽 | 业务语义 | 组件／原生内容 | 是否可选 |
|---|---|---|---|
| 名称 Title | 标识当前应用或项目 | 原生标题文本 | 必选；标题层级由所在页面结构确定 |
| 说明 Description | 描述应用用途或项目概况 | 原生文本 | 必选；提供名称以外的说明 |
| 业务状态 Status | 表达项目当前业务阶段 | Badge | 项目组合必选；应用组合不启用 |
| 业务指标 Metrics | 表达应用的一项业务统计，名称与数值保持对应 | 一组原生指标名称与数值，可用 dl／dt／dd | 应用组合必选；项目组合不启用 |

以上是单条 Item 的语义插槽，不是外部包 Props。活跃用户、进行中等是业务数据，不为每个字段新增组件或插槽。组件名称与 [Components 选型表](../../../components-selection.md) 一致。

### 组合选用与数据要求

| 业务组合 | 启用插槽 | 内容顺序 |
|---|---|---|
| 应用概览 | Title、Description、Metrics | 名称 → 说明 → 一组指标名称与数值 |
| 项目概况 | Title、Status、Description | 名称与状态同组 → 说明 |

本文件当前只定义上述两种组合。按业务目的选用，不将表中条件性启用解释为可以任意删减、拼接插槽；不据此生成仅名称、状态与指标混合、多组指标、指标单位、对象图标／头像、名称链接或单项操作等组合。出现超出当前契约的业务需求时，先确认所需内容与规则，再补充规范。

- 名称与说明须有有效业务内容；缺失时按数据缺口处理，不自动退化成仅名称列表。
- 项目状态须来自实际业务数据，以状态文字和语义色共同表达；未知状态不得填成“进行中”。
- 应用指标须有明确名称、统计口径及数值；数值 0 为有效值，未知值不得填 0。必需数据缺失时明确记录缺口，不静默删除指标组。
- 同一集合使用同一种组合。校对两种组合时分别应用外层 Layout，不混入同一业务列表。
- 本类型不定义条目点击、名称导航或单项操作行为。

### 资产调用与命名

先读取目标工程 `ezvd-assets/manifest.json`，按 Registry 定位当前 子包公开导出、API／Token 索引及验证状态；组件维护后核对受影响的映射。

| 选型名称 | 真实公开调用 |
|---|---|
| Badge | 从 `@easyv/theme-variables-react` 调用 `Badge`；状态文本通过 children 提供，语义色使用公开 `variant`，不使用本地包装名 Tag 或虚构的 tone 参数 |
| 名称、说明、指标名称与数值 | 原生内容；指标可用 dl／dt／dd 维持名称与值的语义关联，不声明为外部包组件，不套用完整指标卡片 |

Title、Description、Status、Metrics 是内容职责，不能直接作为同名 Props 传给已有组件。Body 不新增公共应用／项目组件；外层 Card 由通用 Layout 调用。

### 内部布局

应用条目按“Title → Description → Metrics”纵向组织；项目条目按“Title 与 Status 同组 → Description”组织。两种组合都不固定 Item 高度，不均分剩余高度。

| 插槽关系 | 放置与空间分配 | 间隙配置项及默认主题映射 |
|---|---|---|
| 单条 Item 自身留白 | 设置块方向内边距，行方向沿用模块内容边界，不再复制外层容器四边留白 | itemPaddingBlock → `var(--ui-density-row-padding)`；行方向为 0 |
| 名称组 → 说明；应用说明 → 指标组 | 各组纵向组织，使用可用宽度 | blockGap → `var(--ui-space-2)` |
| 项目 Title → Status | 名称与状态同组，正常同行、交叉轴居中；名称可收缩与换行，状态保留组件正常尺寸，放不下时按阅读顺序换行 | titleStatusGap → `var(--ui-space-2)`，同时用于换行 |
| Description | 文字起始端对齐、自然换行，不固定宽度或行数 | 与前后有效组的距离使用 blockGap |
| 应用指标名称 → 数值 | 名称位于起始端，数值靠末端；保持同一语义组，不强制等宽 | metricLabelValueGap → `var(--ui-space-4)`，为最小间隙；实际距离包含剩余空间 |

配置项是本类型内部间隙的语义职责，直接映射已有 Token，不是组件 API，不新建同义 Token。原生标题、段落、dl、dt、dd 的默认 margin 在本类型自有节点上清零，避免与 gap 重复；不覆盖组件内部样式。

### 文字与主题配置

| 内容 | 当前主题映射 |
|---|---|
| 名称 Title | `--ui-font-size-body`、`--ui-font-weight-medium`、`--ui-line-height-body`、`--ui-color-text-primary` |
| 说明 Description | `--ui-font-size-caption`、`--ui-font-weight-regular`、`--ui-line-height-body`、`--ui-color-text-secondary` |
| 指标名称 | `--ui-font-size-caption`、`--ui-font-weight-regular`、`--ui-line-height-body`、`--ui-color-text-tertiary` |
| 指标数值 | `--ui-font-size-body`、`--ui-font-weight-medium`、`--ui-line-height-body`、`--ui-color-text-primary`；使用 tabular-nums |
| 字体 | 继承 `--ui-font-family-sans` |
| Badge | 沿用组件正常尺寸和当前主题，不用标题或正文规则覆盖内部节点 |

颜色、字号、行高和间距在当前主题作用域内实时解析，不写死浅色／深色值或缓存初次像素结果。主题切换不改变组合、对象身份和业务数据含义。

### 长内容与职责边界

- 名称和说明自然换行，连续长串允许断行；不默认省略、缩小字号或固定 Item 高度。项目名称与状态的阅读顺序保持不变，不因窄容器删除状态。
- 应用指标名称与数值优先在各自空间自然换行；两者无法在当前内宽保持正宽度时，按名称在前、数值在后纵向组织，避免撑宽页面。
- 必需数据缺失按数据缺口处理，不将缺值规则作为生成新插槽组合的依据。
- 外层 Card、模块四边留白、Header／Body 间距与 Item 重复分隔仍归通用 Layout，本文件只规定单条 Item 内部内容。

在目标工程中验证交互与主题适配，不能使用历史预览代替验收。
