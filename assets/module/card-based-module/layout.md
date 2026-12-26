# Card-based Module 通用 Layout

外层 Card 负责表面和区域间距。五个区域按[卡片型模块规范](card-based-module.md)划分职责，可在同一正文中组合 Body、Metadata 与 Footer。具体样式以目标项目安装的组件和主题为准。

## 容器与区域装配

Header 在前，后续区域按正文、属性与操作的阅读顺序组织。按需装配，缺省区域不占位。外部 Grid 决定同排列数和可用宽度，Card 允许收缩。需要同组底部对齐时，卡片填满分配的高度，内容区纵向伸展，Footer 用 `margin-top:auto` 吸收剩余空间。有 Footer 时才在其前保留一条模块分隔线，Tabs 自带底线独立处理。

## 容器留白与一级区域间距

优先使用 Card 自带外观和留白。以下为各处的间距职责，组件已提供的部分无需重复添加。

| 位置 | 规则 |
|---|---|
| 容器与内容 | 读取 `--ui-density-row-padding`，Header 不叠加底部留白 |
| Header → 首个有效内容 | `--ui-space-2`，无 Header 时沿用容器顶部留白 |
| Body → Metadata、内容 → Footer 分隔线 | `--ui-density-field-gap`，同组等高时分隔线前可有额外弹性空间 |
| 分隔线 → Footer | `--ui-density-row-padding`，线色为 `--ui-color-border-subtle` |

### Header 中 Tabs 的内容留白与底线

Header 中 Tabs 的文字留白、Underline 贯通底线、选中线、Text 无底线及换行统一引用 [Components／Tabs 通用布局规范](../../components-selection.md#tabs-通用布局规范)，本模块不另建一套参数。Header 提供 `--ui-density-row-padding` 的内容留白，Header 之后的内容继续沿用本文件的 `--ui-space-2`；Tabs 组合底线不是 Module Divider。仅在该场景使用公开根节点 className／style 和明确的宿主 Header 装配，不修改外部组件包或内部选项。

### Table 装配例外

涉及表格贴边时，遵循对应组合规范及已有 Card `flush` 装配规则，不重复定义贴边参数；Table 内部布局继续遵循组件规范。已有依据见 指标＋明细表组合规范（沿用本节的表格贴边规则） 与 Card 样式（`<ASSET_ROOT>/packages/styles/src/index.css`） 中的正文 `data-flush` 及表格首尾单元格规则。该装配例外优先于上表对应的默认留白，不据此取消同级其他内容的留白。

线前间距、线后间距分别承担不同职责，不能因当前数值相等而合并为一个 Token，也不能再叠加旧的普通区域间距。Header 缺省或区域组合发生变化时，不套用已不存在区域的间隔。

## 验收

组合有无标题、封面、元信息和底部操作的内容，检查相邻区域的间距与分隔线。用长文本、宽窄容器与不同主题验证对齐和操作可达性。
