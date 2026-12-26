# 个人信息卡 Pattern 规范

按[用途和变体](../variants.md)核对默认值与实际状态，局部筛选和页面分类分别选型。

当前[个人中心](../module/account-result-recipes.md#个人中心)将身份、签名、编辑入口与 Metric plain mini 统计作为摘要。擅长和协作者可分成 Stack 内两张 Card，标题与计数用 title 和 extra。下文为业务明确要求全部内容放入单卡时的布局。

## 业务语义与范围

用于个人中心，在一张完整卡片内展示一个人的身份信息、个人属性、标签及团队成员。内部区域按业务需求启用；不是个人资料编辑表单，不包含文章、应用、项目等卡片外部内容。

本 Pattern 统一定义整卡容器、内部插槽与布局、区域分割线。团队成员属于卡内内容，不拆成独立 List Module，不另外套 Card。Template 只决定整卡的位置、可用宽度及与其他模块的外部关系。

## 内部插槽与布局

### 区域总览

| 插槽 | 业务语义 | 组件／原生内容 | 是否可选 |
|---|---|---|---|
| 身份信息 Identity | 识别当前人物并展示个人介绍 | Avatar / Playground；原生姓名、签名 | 必选；姓名必选，头像与签名按业务需求启用 |
| 个人属性 Attributes | 补充职位、所属组织与所在地 | IdcardOutlined、TeamOutlined、EnvironmentOutlined；原生文本 | 可选；内部字段按实际数据启用 |
| 标签 Tags | 表达人物的专业方向或关注主题 | 原生区域标题；Tag / Playground | 可选；有有效标签且业务需要时启用 |
| 团队 Team | 展示相关团队成员及角色 | 原生区域标题；Avatar / Playground；原生成员姓名与角色 | 可选；有有效成员且业务需要时启用 |

插槽名表示业务内容职责，不是外部包同名 Props。未启用区域及其关联间隙、分割线一并移除。不得补造无业务数据的区域或标签，不增加编辑、更多操作、在线状态等内容。

### 身份信息 Identity

| 内容 | 业务语义 | 是否可选 | 内部布局 |
|---|---|---|---|
| 头像 | 辅助识别人像 | 可选 | 位于姓名上方，整体居中，圆形 Avatar，图片与回退内容通过组件实现 |
| 姓名 | 标识当前人物 | 必选 | 原生标题，居中，text-wrap:balance；块方向起止 margin 均为 0.83em，不默认添加详情链接 |
| 签名 | 展示个人简介短句 | 可选 | 位于姓名下方，居中；起始 margin 为 `--ui-space-1`，结束 margin 为 1em |

头像与姓名／签名组纵向排列，布局 gap 使用 `--ui-density-field-gap`。姓名使用 `--ui-font-size-h5`、`--ui-font-weight-medium`、`--ui-color-text-primary`；签名使用 `--ui-font-size-caption`、`--ui-color-text-tertiary`。姓名／签名组内部使用普通块级流，不另设 flex gap，保留相邻块外边距合并规则。

| 间距关系 | 实际构成 |
|---|---|
| 头像 → 姓名文字行框 | 头像与姓名组之间的 `--ui-density-field-gap` ＋ 姓名起始 margin（0.83 × 当前姓名字号） |
| 姓名文字行框 → 签名文字行框 | 相邻块 margin 合并后取较大值：姓名结束 margin 与签名起始 `--ui-space-1`，不相加，也不另补 gap |
| 身份信息末尾 | 签名有效时保留其结束 margin（1 × 当前签名字号）；无签名时保留姓名结束 margin |

0.83em、1em 对应现有文字排版中的相对外边距，不是新主题 Token；随对应文字字号变化。实现时在自有姓名、签名节点上显式设置上述 margin，避免工程全局 reset 将其清除，不在这些明确值之外再叠加浏览器默认 margin。

主头像沿用当前组合的尺寸关系：在 Avatar 根元素的 style 中将已有变量 `--ui-avatar-size` 设置为 `calc(var(--ui-control-height-lg) * 2)`；不虚构新的 size 枚举，不把该尺寸用于团队成员头像。

### 个人属性 Attributes

| 内容 | 业务语义 | 组件／原生内容 | 是否可选 |
|---|---|---|---|
| 职位 | 当前人物的职业或岗位 | IdcardOutlined 与原生文本 | 可选 |
| 组织 | 所属机构、团队及组织说明 | TeamOutlined 与原生文本 | 可选；多个组织片段按业务顺序排列 |
| 所在地 | 当前人物的地区信息 | EnvironmentOutlined 与原生文本 | 可选 |

有效属性按职位 → 组织 → 所在地纵向排列，区域占满内容宽度，起始端对齐；行间、图标与文字间距均为 `--ui-space-2`。图标顶部对齐、不收缩；文字使用 `--ui-font-size-caption`、`--ui-color-text-secondary`。图标使用 `--ui-color-text-tertiary`，尺寸映射 `--ui-font-size-body`，起始偏移映射 `--ui-space-0-5`。

组织片段可换行，片段间使用 `--ui-space-1`，相邻有效片段以“·”连接，不生成首尾分隔符。属性不新增描述列表外壳，也不把职位转成状态标签。

### 标签 Tags

| 内部插槽 | 业务语义 | 组件／原生内容 | 是否可选 |
|---|---|---|---|
| 区域标题 | 标明标签集合的含义 | 原生标题文字“标签” | 随标签区域启用 |
| 标签集合 | 展示人物专业方向或关注主题 | Tag / Playground；中性关键词标签 | 区域启用时须有有效标签；各项由业务数据提供 |

区域标题与集合纵向排列、起始端对齐。标题 margin-block 为 1em，margin-inline 为 0；标题字号使用 `--ui-font-size-caption`。区域内部 gap 为 `--ui-space-2`，因此标题文字行框到标签集合的距离为标题结束 margin ＋ 该 gap，不能只取 gap。标签按业务顺序流式排列，横向及换行间距为 `--ui-space-1`。区域缺省时标题、集合及整个区域的留白一并移除。

标签使用公开 `Tag` 组件（Registry：`Components/Tag`），外观为中性底色与文字，无前置色点；用于专业方向或关注主题，不表达状态，也不提供筛选、删除或点击交互。背景、边框、圆角、字号及内边距沿用组件与当前主题，不在 Pattern 重写。

```tsx
import { Tag } from '@easyv/theme-variables-react';

<div className="profile-tags">
  {tags.map(({ id, label }) => <Tag key={id}>{label}</Tag>)}
</div>
```

`TagProps` 继承 `HTMLAttributes<HTMLSpanElement>`，标签文字通过 children 传入；不传未公开的 variant、size、closable 或去色点参数。集合容器承担 flex、flex-wrap 与上述间距，单项不增加独立外壳。默认个人中心依次展示“交互、设计系统、中后台、信息密度、组件规范”，其他业务由有效数据决定。

### 团队 Team

区域包含原生“团队”标题与成员集合，纵向排列、起始端对齐。标题 margin-block 为 1em，margin-inline 为 0，字号使用 `--ui-font-size-caption`；区域内部 gap 为 `--ui-space-2`，标题文字行框到成员集合的距离为标题结束 margin ＋ 该 gap。成员按数据顺序纵向排列，项间距为 `--ui-space-2`，项间不加分割线。

| 内容 | 业务语义 | 组件／原生内容 | 是否可选 |
|---|---|---|---|
| 成员头像 | 辅助识别当前成员 | Avatar、AvatarImage、AvatarFallback，`size="mini"` | 可选；已启用但图片缺失时使用 fallback |
| 成员姓名 | 标识当前成员 | 原生文本 | 必选；缺失属于数据缺口 |
| 成员角色 | 描述当前成员职责 | 原生文本 | 可选 |

单条成员按头像 → 姓名 → 角色横向 flex 排列、交叉轴居中，gap 为 `--ui-space-2`，min-inline-size 为 0，不设置整行自动换行。姓名按内容占宽、允许收缩，min-inline-size 为 0，单行超出省略；不设 flex:1 或固定姓名列宽。角色以 margin-inline-start:auto 靠末端，保留普通文本自然换行和默认 flex 收缩行为。头像保持组件尺寸及不收缩行为。

姓名与角色使用 `--ui-font-size-caption`；姓名为 `--ui-color-text-primary`，角色为 `--ui-color-text-tertiary`。姓名不添加链接或悬停全文提示。成员数据使用稳定标识，不以姓名作为唯一业务标识。

## 外层容器布局

| 项目 | 规范 |
|---|---|
| 容器 | 从 @easyv/theme-variables-react 调用一层 Card，使用 flush，不传 title／extra；内容层承担整卡留白 |
| 外观 | 背景、边框、圆角、阴影由 Card 管理，不重复绘制外壳 |
| 尺寸 | Card 通过公开 className／style 显式设置 `height:auto; block-size:auto`，覆盖当前资产默认 `height:100%`；宽度随 Template 分配，高度随内容增长；不固定卡宽、卡高，不将页面的列宽或断点复制为整卡内部参数 |
| 内容留白 | 内容层四边 padding 使用 `--ui-density-row-padding`，只承担一次 |
| 区域排列 | 身份信息 → 个人属性 → 标签 → 团队，纵向排列；有效相邻区域的包装层之间 gap 为 `--ui-density-field-gap`。文字行框的可见距离须同时计入对应区域内部 margin，不将 gap 当作全部可见间距 |
| 身份信息 → 后续区域 | 姓名／签名组的末尾 margin 保留在身份信息内部，再接区域 gap；不能清除该 margin 后仍认为距离相同 |
| 个人属性 → 标签；标签 → 团队 | 前区结束 → 区域 gap → 分割线 → 后区起始 padding → 标题起始 margin → 标题行框；各段各承担一次 |
| 水平关系 | 身份信息居中；个人属性、标签、团队使用全部内容宽度，文字起始端对齐 |

字体、常规字重与行高继承 `--ui-font-family-sans`、`--ui-font-weight-regular`、`--ui-line-height-body`。区域标题使用 `--ui-font-size-caption`、`--ui-font-weight-medium`、`--ui-color-text-tertiary`。

## 分割线

分割线是结构装饰，不是业务内容插槽，不作为独立组件选型。

- 标签、团队区域之前存在有效前序内容时，分别显示一条 `1px solid var(--ui-color-border-subtle)` 的边界线。
- 对应区域使用起始边框；边框之后的区域 padding-block-start 为 `--ui-density-field-gap`，其后还保留区域标题起始 margin（1 × 当前标题字号）。因此“分割线 → 标题文字行框”不是单独一个 field gap，而是该 padding 与标题 margin 之和。
- 前序区域结束到边框的距离来自外层 `--ui-density-field-gap`；前序区域有已定义的内部末尾 margin 时也保留。边框自身厚度另计 1px，不再添加独立 Divider 的外边距。
- 身份信息与个人属性之间不加线；成员之间、标签之间不加线。首个有效区域之前不加线，末尾不加线。
- 线条横跨卡片内容内宽，不跨越整卡四边留白。区域缺省时移除该区域所属边框，不遗留孤立线条。

## 自适应、主题与调用边界

- 身份信息始终纵向居中；属性、标签及团队始终保持上述相对顺序，不按视口宽度新增卡内列数或重排区域。
- 属性文字自然换行，组织片段允许换行；标签按可用宽度流式换行。团队姓名单行省略、角色自然换行，不缩小字体或头像维持单行。
- 极窄容器无法容纳必要内容时记录实际适配缺口，不自行新增隐藏、折叠菜单、滚动条或另一套布局。
- 主题 Token 在当前作用域实时解析，不缓存初次像素结果。头像与姓名同时出现时避免重复朗读，属性图标为装饰内容，信息仍以文字表达。
- 资产调用先读取 ezvd-assets/manifest.json，按 Registry 定位 当前子包、公开接口及验证记录。图标从 @easyv/react-icons 导入，不将本地封装名 Person 当作公开导出；Tag 已由 Registry 确认为公开组件。
- 标签资产映射已补齐；组件级验证记录见 Registry，本文不表示整卡已完成运行或可视化验证，也不新增个人资料编辑、成员管理或权限服务。
