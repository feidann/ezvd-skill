# 数据看板与工作台装配

先按任务选择 [数据看板](../template/dashboard/analysis.md) 或 [工作台](../template/dashboard/workspace.md)。只改局部时只取相应 key。用 [CLI](../asset-resolution.md#业务装配) 读取 [插槽和参数](dashboard-recipes.json)，按项目版本核对。无需 Demo 源码。

- `page-header` 表示页面已有的 `PageFrame.extra`，`metric-card-group` 是[独立指标组合](../pattern/metric-card-group.md)。二者属于页面组合，均不新增组件导出。页头不要叠加第二个 PageFrame，Grid 内每项直接用 Metric。
- `plan` 给出各插槽选用的公开组件。固定参数见 `props`，动态值由应用按 `bind` 传入。`content` 表示业务数据或原生内容。可选组整体去掉时用 `--omit` 省略父槽，子项全部隐藏时同时移除空容器。
- 卡片沿用 [Card](card-based-module/card-based-module.md) 的标题、说明、操作区和正文。操作移到窄屏下一行时保留名称与键盘顺序。颜色、间距和字阶用当前项目的主题 Token。无访问权限时不请求数据，不把禁用入口当成权限校验。

## 数据看板

### 漏斗与阶段明细

需要比较连续阶段的数量和转化率时，复用 [FunnelBreakdown](../../layout/template-layout/funnel.tsx) 和同目录 funnel.css。传入 label、valueLabel、按业务顺序排列的 stages（stage 为唯一阶段名，value 为数量）。保留零值。首阶段非零时以 100% 为基准，后续使用上一步数量作分母，分母为零时显示破折号。若业务定义其他口径，明确表头和分母。右侧使用紧凑 Table，阶段色标与图形一一对应，两个数值列独立靠右，窄容器转为上下排列。仅需图形时保留 Chart 原生图例。xKey 使用 stage 等业务字段，避开 x、y 等几何字段。动画结束后核对每个非零阶段的图形与明细。

### analysis-range · 全页时间范围

`PageFrame.extra → Cluster → RadioGroup`。常用周期按业务给出，示例为近 7、30、90 天。自定义选中时才挂载 `DatePicker range`。分别保存正在编辑的日期对与已生效条件，起止完整、有效且顺序正确后提交。`--omit custom` 时同步删去自定义选项。

按[工具栏宽度规则](../pattern/list-toolbar.md)核对时间范围切换前后的控件可达性。已生效范围驱动指标和趋势。按模块约定决定是否联动流向与排期，独立排期写明实际周期。请求按范围、指标和模块筛选条件区分，快速切换只接收最新结果。加载、无数据与请求失败分别处理，保留真实的零值。

### analysis-metrics · 可切换指标

每项以业务 id 为 key。当前项满足 `selected={id === activeMetricId}`，`onActivate` 更新同一个 id。刷新后保留仍可选的项，当前项消失时取首个可用项，集合为空时停止趋势查询。联动趋势的标题、单位、精度、汇总和序列。

`progress` 表示目标完成度，`trends` 传变化值与方向，`footer` 标明比较对象。无目标时移除进度相关属性。百分比、工时和计数按各自单位呈现，分母为零时不伪造变化率。若只需摘要，直接选 `workspace-summary`。

### trend-comparison · 双期趋势

`Card.extra` 放粒度与对比选择，默认按日／周和上一周期／上一季度。少量短选项用 RadioGroup，选项多或空间不足时用 Select。固定口径省略相应插槽。切换时重新取得或聚合两期数据，按业务时区和粒度对齐，按本期时间排序。

`Chart type="area"` 的 `series` 依次使用 `current` 与 `previous`，label 跟随所选周期。`Card.description` 放范围和两期图例、总览值，色标依次跟随实际系列颜色，默认用 `--ui-color-chart-1`、`--ui-color-chart-2`。内置图例关闭。比率、均时按业务分母重算，不累加每日百分比。缺少可比数据时说明缺口，不把缺失补成零。

### allocation-flow · 工时流向

`Chart type="sankey"` 使用 `source → target` 和 `series=[{key:"value", label:"投入工时"}]`。切换全部工时／有效工时时同步更新连线、说明和单位。来源、去向为稳定且可区分的节点名称。相同名称代表同一节点，跨层同名业务对象需先消歧。无正流量时显示 Empty。每层均流转同一批工时时只累加源头的流出量，另外核对中间层的流入流出和损耗。

### project-schedule · 项目排期

`Chart type="gantt"` 每行用 `task`、`start`、`end` 表示阶段与区间，`series=[{key:"span", label:"里程碑周期"}]`。组件由日期计算跨度，行数据无需另造 span。切换版本或专项时同步替换副标题与数据。允许跨年、同日和并行任务，日期缺失或倒置时标出待修正项。

### 可选数据核对

在应用目录按 [CLI 说明](../asset-resolution.md#业务装配) 设置 CLI 路径后执行。`--data` 读取准备传给 Chart.data 的本地 JSON 数组。只提供最少的脱敏数据。

```sh
node "$CLI" recipe trend-comparison . --slot granularity=Select --data trend.json
node "$CLI" recipe allocation-flow . --omit controls --data links.json
node "$CLI" recipe project-schedule . --data tasks.json
```

| 文件 | 最小样例 | 核对内容 |
|---|---|---|
| trend.json | `[{"date":"第 1 周","current":0,"previous":12}]` | 非空时间标签和两期有限数值 |
| links.json | `[{"source":"设计","target":"交付","value":8}]` | 非空节点、正数、无环，返回 sourceTotal |
| tasks.json | `[{"task":"联调","start":"2026-12-01","end":"2026-12-08"}]` | 日期真实有效且结束不早于开始 |

成功时 `dataCheck.count` 给出行数，空数组返回 `render: "empty"`。CLI 不判断业务口径、真实查询或图表可读性。

## 工作台

按[指标选型表](../pattern/metric-card-group.md#业务语义与适用场景)确定分组。趋势图与读数共用筛选和一份派生数据。

以下配方各自按需选用。先判断业务对象、展示形式、操作是否匹配。未选配方的必填字段不约束页面。

### workspace-actions · 页头操作

`PageFrame.extra` 按权限提供「数据看板」与「新建项目」。分析入口用次按钮，新建用带图标的主按钮。分别绑定真实路由与创建目标。无操作时跳过整个组合，保留页面本身。Demo 的 PageLink 是内部导航封装，文字入口用公开 Button 的 link 变体或项目路由链接。

### workspace-summary · 紧凑摘要

`Grid → Metric` 用 compact、行内趋势和 hint。待处理、活跃项目、完成率、响应时长按需选择。待处理总数来自同一范围的去重统计，近期优先只是一部分。活跃项目示例包含进行中与待评审，口径写入说明。项目表局部过滤不修改全局摘要。需求未要求比较或没有同口径数据就省略趋势，不默认添加选中态。

### priority-queue · 近期优先

只读日程和仅支持日期切换的时间轴不使用本配方。这是[任务列表](list-module/body/task-todo.md)的可勾选变体。Card.description 展示待处理、今日截止和已完成数。按业务时区从未完成任务的截止日期计算今日数。空集合显示 Empty，全完成时保留条目供撤销。Card.extra 提供全部任务入口，仅在有权限、支持重置且存在已完成项时才显示重置，普通业务默认 `--omit reset`。

- 宽容器按三列等分，间距 `--ui-space-3`，窄容器改一列。每项用 article 横排 Checkbox、日期、正文。条目用 `--ui-color-fill-subtle`、`--ui-color-border-subtle` 和 `--ui-radius-control-lg`，不套另一张 Card 或添加行分隔线。
- Checkbox 受控，名称包含动作和任务名，Tooltip 只补充提示。正文首行是标题与 Badge，次行是时间与可选 Tag。已完成用 success 和明确文案，仍可聚焦。以 id 更新完成状态，同步刷新摘要，写入失败回滚并提示。重置仅影响约定范围，不能把演示重置直接绑定批量删除。

### project-overview-table · 项目概览

按[表格模块](table-module/table-module.md)组织 Card 与 DataTable。Card.extra 放全部项目入口，正文上方用 Cluster 排列带数量的状态 RadioGroup 和搜索 Input。关键词去首尾空格，匹配名称、标签或负责人，再与状态取交集。筛选重置页码，分页后端返回时用服务端总数。标题与可见范围一致，含所有状态时可用「项目概览」。

`DataTable<ProjectRow>` 在业务类型声明唯一 id 后绑定 `rowKey="id"`。列按项目名与 Tag、负责人、Progress 与百分比、状态 Badge、截止日、查看操作组织。进度数值与文字同源，查看携带当前行 id。未提供进度或操作时整列省略。空项目与筛选无结果分别提示，后者可清除条件。

### team-activity · 团队动态

复用[分组时间线](timeline-recipes.md)。按业务时区分组，Card.description 显示实际时间范围，extra 统计组内事件总数。项目表过滤与动态独立。尚待处理的任务留在近期优先。
