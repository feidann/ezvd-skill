# Metric Strip／指标卡条规范

指标卡条在同一容器内组织一组相关指标，以主辅层级、内部对齐和分区线形成连续的总览。它是 Module 大类，不是 Metric 组件的小类，也不是多个独立指标卡的外部排列。

## 卡内紧凑指标条

按[指标选型表](../../pattern/metric-card-group.md#业务语义与适用场景)选定指标条后，复制 [metric-strip.tsx](../../../layout/template-layout/metric-strip.tsx) 和相邻 [CSS](../../../layout/template-layout/metric-strip.css)。这是项目布局组合，使用公开 Metric plain 与动画。区块标题、筛选和趋势图由宿主提供，面板内只加一层连续浅底与细边框。

- 总量与分类明细用 primary 传总量，items 放分类项，各自有稳定 id、label 和 value。多个分类维度可能重叠，总量从原始集合独立计算。
- 同级变化量或同周期读数只传 items。各项等宽，同一时间范围与筛选驱动读数和图表。没有业务主次时不突出第一项。

下文描述带状态、进度或说明的完整主辅条。紧凑条使用公开组件的 compact 主读数和 mini 辅读数，无需进度占位。

## 适用边界

在同一对象的摘要内按数据关系分组。先按[业务组件选型表](../../procomponents-selection.md)核实公开接口。下文的区域名描述内容职责，不能直接作为组件属性。完整主辅条的容器、列宽与响应式由[布局规范](layout.md)管理。

## 基础区域与通用 Layout

外层只有一个容器，内部按数据顺序装配指标分区。主指标分区承担重点呈现，辅助指标分区承担关联补充；二者是布局角色，共用以下一级区域，不拆成不同业务类型。主辅条只突出一个主指标。没有主次时按同级读数装配。

每个分区的一级区域按 Header → Body → Supplement → Completion 排列；区域内部只负责本区域插槽，容器留白、跨区对齐、分区线和自适应由 [通用 Layout](layout.md) 统一管理。

| 一级区域 | 语义与内容 | 出现情况 |
|---|---|---|
| Header | 指标名称，以及可选的当前状态或提醒 | 每区都有名称，状态取决于业务 |
| Body | 当前指标的核心数值表达 | 所有分区均有；主指标更强调 |
| Supplement | 解释数值的说明、比较变化、统计范围或目标摘要 | 有解释、比较或目标关系时启用 |
| Completion | 使用组件库 `Progress` 展示完成量相对目标的线性进度 | 仅在目标量有效时启用 |

分区线属于分区之间的布局标记，不是某个指标的 Footer，也不是业务插槽。Supplement 前不放卡片型模块的 Footer 分隔线。

## Header 内部插槽规范

### 二级插槽

| 插槽 | 业务语义 | 组件／原生内容 | 是否可选 |
|---|---|---|---|
| 名称 Label | 标识当前指标 | 原生文本 | 必需；各指标独立拥有名称，不使用一个总标题代替全部名称 |
| 状态 Status | 当前监控状态或需关注的提醒 | Badge | 可选，按实际状态选择语义色 |

### 内部布局

| 关系 | 通用规则 | Token／依据 |
|---|---|---|
| 名称 → 状态 | 横排、居中对齐；名称居起始侧，状态以自动外边距靠末端；固定 gap 只承担最小间隙 | 最小间隙 `--ui-space-2` |
| 名称文字 | 次强调颜色、正文字号；保持名称与数值的从属关系 | `--ui-color-text-secondary`、`--ui-font-size-body`、`--ui-font-weight-regular`、`--ui-line-height-body` |
| 状态外观 | 使用 Badge 的公开语义变体，保留组件自身的尺寸、留白、圆角与标记 | Badge 读取主题 Token |
| 空间不足 | 名称可换行；状态作为整体移至下一行起始侧，释放末端自动外边距；不覆盖名称或压缩状态文字 | 行间隙 `--ui-space-2`；自适应装配约定 |

## Body 内部插槽规范

### 二级插槽

| 插槽 | 业务语义 | 组件／原生内容 | 是否可选 |
|---|---|---|---|
| 前缀 Prefix | 数值前的币种等限定 | 原生文本 | 可选；与数值组成完整表达 |
| 数值 Value | 当前值、时长、排名或比例的核心表达 | 原生文本 | 必需；时长和排名作为完整格式化表达，不强制转成单一数字 |
| 后缀 Suffix | 百分号、单位等限定 | 原生文本 | 可选；格式化值已包含时不重复生成 |

### 内部布局

| 关系 | 通用规则 | Token／依据 |
|---|---|---|
| 前缀 → 数值 → 后缀 | 同行、按文字基线对齐，作为一个完整读数；间隔由格式化表达决定，不对每个字符添加布局 gap | 遵循业务数值格式 |
| 主指标读数 | 使用主题强调数值层级 | `--ui-font-size-display` |
| 辅助指标读数 | 使用较主指标低一层的数值层级；同组辅助指标一致 | `--ui-font-size-h4` |
| 数值文字 | 主要文字色、medium 字重；等宽数字特性减少刷新抖动；行高读取主题 | `--ui-color-text-primary`、`--ui-font-weight-medium`、`--ui-font-family-sans`、`--ui-line-height-body`；`font-variant-numeric: tabular-nums` |

优先使用公开的 `Metric variant="plain"`。先核对目标版本，若不能承载分区内容，再按下文已有原生语义规则组合。避免重复外框、内边距及阴影。

完整读数的宽度参与布局判断；不通过固定宽度、裁切、省略号或随意缩小字号隐藏有效数值。超长读数的回退策略见通用 Layout。

## Supplement 内部插槽规范

### 二级插槽

| 插槽 | 业务语义 | 组件／原生内容 | 是否可选 |
|---|---|---|---|
| 说明 Description | 对当前指标的解释、截止信息或补充统计 | 原生文本 | 可选；不是统一必填的时间字段 |
| 变化 Change | 方向标记、变化量及单位组成的比较结果 | 原生文本与方向符号，组合实现 | 可选；必须关联比较口径，不把当前值误作变化量 |
| 比较口径 Comparison | 变化所对应的时间范围或统计依据 | 原生文本 | 使用 Change 时提供；可表述为时间或其他比较依据 |
| 目标摘要 Target | 目标名称及当前完成比例 | 原生文本 | 启用 Completion 时提供；与进度使用同一数据源 |

Description 与 Target 可以同行；Change 与 Comparison 组成比较信息组。不是要求四个插槽同时出现，也不将业务文案中的计数再次拆出新指标。

### 内部布局

| 关系 | 通用规则 | Token／依据 |
|---|---|---|
| 说明 → 目标摘要 | 说明在起始侧，目标摘要在末端；剩余空间自然分配；不足时目标摘要整体换至下一行起始侧 | 最小间隙 `--ui-space-3`；换行间隙 `--ui-space-2` |
| 变化 → 比较口径 | 横排、居中对齐；比较口径可换行，但方向与变化量保留为一个表达 | `--ui-space-3`；方向与变化量间隙 `--ui-space-0-5` |
| 说明与口径文字 | 辅助颜色、caption 字号、主题行高 | `--ui-color-text-tertiary`、`--ui-font-size-caption`、`--ui-line-height-body` |
| 变化胶囊 | 数值使用 medium 字重；最小高度、左右留白与圆角均引用主题 | `--ui-font-weight-medium`、`--ui-control-height-xs`、`--ui-space-1-5`、`calc(var(--ui-control-height-xs) / 2)` |
| 变化语义色 | 颜色取决于业务评价，方向用符号或文字另行表达 | `--ui-color-success`／`--ui-color-success-subtle`、`--ui-color-danger`／`--ui-color-danger-subtle` |

方向不直接决定好坏。结合业务定义判断变化是否有利，缺少评价依据或无变化时用中性色 `--ui-color-text-tertiary` 与 `--ui-color-fill-default`。

## Completion 内部插槽规范

### 二级插槽

| 插槽 | 业务语义 | 组件／原生内容 | 是否可选 |
|---|---|---|---|
| 进度 Progress | 表达当前完成量相对目标的占比，与 Supplement.Target 共同说明目标完成情况 | 组件库 `Progress`，使用 `value`、`max`、`label` | 可选；业务存在有效目标关系时启用，启用 Completion 时必需；与 Target 使用同一数据源 |

Progress 归属 Completion，不重复加入只负责核心读数的 Body。轨道与填充是 Progress 的组件内部结构，不作为两个可独立选用的业务插槽，不另画原生 progress 或填充条。

### 内部布局

| 关系 | 通用规则 | Token／依据 |
|---|---|---|
| 组件宽度 | Progress 根节点占本分区可用宽度；不延伸至其他指标分区 | 装配层设置 `width:100%`、`min-width:0`，不覆盖内部填充节点 |
| 轨道高度及圆角 | 由组件当前主题样式管理，不沿用旧原生轨道的高度 | 当前资产高度 `--ui-space-1-5`；圆角 `calc(var(--ui-control-height-xs) / 2)`，后续随组件维护更新 |
| 轨道及填充色 | 保留组件中性底轨与主色填充 | `--ui-color-fill-default`、`--ui-color-action-primary`；不在模块里重绘或硬编码颜色 |
| 填充范围 | `value` 表示完成量，`max` 表示目标量，默认 100；组件将显示值限制在 0～max | 比例由同一组业务数据计算，不是主题 Token；文本保留实际业务比例 |
| 可访问名称 | 通过必需的 `label` 说明指标及目标；组件提供 `role="progressbar"` 和当前值／范围信息 | 不以可见 Target 文案替代必需的 label，不另外创建第二个读屏进度条 |
| 动效 | 沿用组件填充宽度过渡及减少动态效果设置 | 当前使用 `--ui-duration-moderate`、`--ui-easing-standard`，不另加模块级动画 |

### 资产调用与数据约束

从 资产包的公开入口 `@easyv/theme-variables-react` 导入 `Progress`。实际入口及安装版本按目标工程 Manifest／Registry 核对；公开参数依据 Progress 实现（`<ASSET_ROOT>/packages/react/src/components/progress/progress.tsx`），外观交由组件样式及当前主题管理。不新增 `percent`、`status` 或 `showInfo` 等当前不存在的专用参数。

百分比数据可使用 `value={82}`、`max={100}`；原始完成量与目标量则分别传入 value 和 max，Target 的百分比按 `value / max × 100` 计算，不能把原始完成量误当百分比。示例调用：

```tsx
import { Progress } from '@easyv/theme-variables-react';

<Progress
  value={82}
  max={100}
  label="累计成交额，活动目标完成进度"
  style={{ width: '100%', minWidth: 0 }}
/>
```

目标必须为有限正数，完成量必须为有效有限数值；数据缺失、目标无效或比例不可计算时不生成 Progress，不依赖组件回退成 0 来掩盖无效业务数据。有效完成量为 0 时正常展示；超出范围时组件限制视觉填充，Target 文本仍保留实际业务比例。相关说明可由 Supplement 表达。Completion 缺省时是否保留共享轨道位置由 Layout 管理，区域自身不造空白。

## 验收

切换主题、容器宽度与数据，核对有无主项、零值与缺失值、长读数、变化方向和目标有效性。卡内紧凑条使用 [metricStrip 结构检查](../../../project-setup.md#结构登记与浏览器证据)，完整主辅条另核对补充区和进度对齐。
