# 业务组件设计语义选型表

> **资产调用入口**：先读取目标工程根目录下的 `ezvd-assets/manifest.json`，按“类别＋组件名＋小类（如有）”定位真实导出、调用方式及验证记录，按 [组件查询](asset-resolution.md#组件查询) 批量检查所选公开接口。执行规则见 [SKILL.md](../SKILL.md)。

用英文导出名定位组件，中文名和历史示例名保留为检索别名。先核对目标包，新增选项仅用于业务要求匹配且版本支持的场景。

## 大类选型表

| 大类／组件名 | 业务用途区分 | 可划分的小类 |
|---|---|---|
| 指标卡／Metric | 查看关键数值、变化趋势、监控状态或目标完成情况 | Plain、Analysis（趋势分析）、Analysis（目标完成）、Status、Split |
| 动态列表／Timeline | 按任务选择事件或审批记录 | list、grouped、approval |
| 详情信息组／DescList | 冻结兼容，名称在上、内容在下 | 保留已有调用 |
| 排名／RankList | 比较对象的名次和数值 | 无 |
| 卡片／Card | 组织内容分区、标题操作或封面摘要内容 | Playground、With Action、Cover、summary、media |
| 空状态／Empty | 说明当前区域无数据、无内容或无匹配结果 | 无 |
| 结果说明／Result | 展示操作结果、访问异常或附带详情的处理结果 | Playground、Fail、Exception、With Detail、illustrated |
| 页面外框／PageFrame | 组织页面标题、说明、操作和主体，可带底部操作区 | Playground、Sheet、With Footer |

## 调用边界

- **Timeline** 默认或 `variant="list"` 使用 TimelineItem 子项。按日期展示事件用 [团队动态](module/timeline-recipes.md) 的 grouped + groups，审批侧栏用同页 approval + items。保留已有独立 ApprovalTimeline 调用，不自动迁移。新建审批卡优先使用 Timeline。录入流程使用 Steps。
- **InfoList 与 DescList** 左右键值关系用 [InfoList](components-selection.md)。DescList 已冻结，保留旧属性、样式及上下多列短信息场景，例如订阅方案的 columns={3}。不要强制替换。
- **Metric** 按[指标选型表](pattern/metric-card-group.md#业务语义与适用场景)选择容器。内嵌用 `variant="plain"`。compact 用于密集概览，mini 用于卡内统计。个人中心可用 labelPosition=bottom。趋势沿用无底色箭头，trendAppearance 和 trendPlacement=footer 仅保留旧调用，不用 CSS 恢复胶囊。
- **Card** 分区标题、描述和附加操作走 title、description、extra。项目和应用用 layout=summary，封面用 layout=media 配 CardMedia、CardBody、CardFooter。variant=compact 控制密度，inset 用于内嵌表面，flush 适合贴边列表。无页脚就省略，分割线只画一次。
- **Result** 独立页选 `variant="illustrated"`，成功和失败分别用 status=success、danger。异常传字符串 code（403、404、500）。通过 title、description、extra 提供说明与可用操作。默认不附加 Steps，分步完成可保留基础 Result。区域无内容选 Empty。
- **PageFrame** 用于页头和主体。长表单仅保留一处操作栏，已有表单内部保存栏时不再追加 footer。

## 小类选型表

### 指标卡／Metric

| 小类名称 | 业务用途 |
|---|---|
| Plain | 基础指标，快速查看当前数值 |
| Analysis（趋势分析） | 结合面积图或柱状图查看指标走势 |
| Analysis（目标完成） | 对照目标查看完成比例 |
| Status | 监控当前状态、变化及相关时间信息 |
| Split | 将数值与趋势图左右排列，紧凑展示指标及走势 |

小类名沿用预览标题；Analysis 按业务用途拆分。Metric 的 Playground 为默认示例，不另列小类。小类是选型标识，不等于独立组件或 API；趋势图沿用 Chart。

### 卡片／Card

| 小类名称 | 业务用途 |
|---|---|
| Playground | 内容分区卡，将同一主题的内容组织为独立区块 |
| With Action | 带操作的分区卡，在标题旁提供相关操作入口 |
| Cover | 封面卡，组合封面、标题、摘要及底栏信息或操作 |

### 结果说明／Result

Result 只展示结果内容。背景、边框、圆角和阴影由页面按需提供，已有面板时直接放入 Result。

独立页面按[操作结果](module/account-result-recipes.md#结果页)或[访问异常](module/account-result-recipes.md#异常页)选用同名路由的装配规则。

| 小类名称 | 业务用途 |
|---|---|
| Playground | 成功结果，说明操作完成并提供后续入口 |
| Fail | 失败结果，说明问题并引导修改或重试 |
| Exception | 异常说明，展示异常代码、原因及返回入口 |
| With Detail | 带详情的结果，补充单据属性、流程进度等信息 |

### 页面外框／PageFrame

| 小类名称 | 业务用途 |
|---|---|
| Playground | 基础页面外框，组织标题、说明、页面操作及主体 |
| Sheet | 同页分组表单，标题在外，滚动区与保存栏在同一面板内。先核对安装版本是否支持 layout="sheet" |
| With Footer | 带底部操作区的页面外框，供长内容页集中放置提交等操作 |

## 选型边界与输出

先选大类，再按业务用途选小类；实施前核对外部包的公开接口和对应规范，无法满足的需求记录为能力缺口。

选型结果：**页面／分区 → 业务目的 → 大类 → 小类（如有）→ 选择理由 → 待确认能力或缺口**。
