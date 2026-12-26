# List Module 通用 Layout

定义 List 的外层容器、Header 与 Body 装配，以及 List Item 的重复排列和项间分隔。一级插槽保持 **List Header＋List Body**；Header 可选，Body 承载列表内容。

Header 内部规范与 Body 业务分类选型见 [List Module 规范](list-module.md)。Body 类型文件定义单条 Item 的二级插槽、内部排列、对齐、留白、间距、文字主题及适配；本文件只管理外层容器与多条 Item 的重复装配。组件自身内部规则继续由资产规范维护。不套用 Card-based Module 的五区域和 Footer 分隔规则。

## 1. 责任边界

| 位置 | 负责规范 |
|---|---|
| List 与相邻模块的间距、页面内可用宽度 | [Template Layout](../../../layout/template-layout/layout.md) |
| 模块外壳、四边留白、Header → Body 间距 | 本文件 |
| Body 内多条 Item 的顺序、重复排列、项间分隔 | 本文件 |
| Header 内标题／分类、数量、筛选与操作的排列 | List Module 的 Header 规范 |
| 单条 Item 二级插槽的内容职责、选用关系与组件映射 | List Module 的对应 Body 类型文件 |
| 单条 Item 插槽的内部排列、留白、对齐、间距、文字主题及适配 | List Module 的对应 Body 类型文件 |
| 已有组件内部尺寸、文字和交互状态样式 | 当前外部组件规范 |

容器留白与 Item 内部留白是不同边界，分别计数，不互相代替；同一边界只由一层承担。不要给每条 Item 复制一份模块容器 padding，也不要为重复排列重设内容组件的 padding。

## 2. 外部资产定位与调用

使用目标工程安装的子包公开入口。先读取目标工程 `ezvd-assets/manifest.json`，按其中引用的 Registry、API／Token 索引和验证报告定位本次组件；首次接入按 [project-setup.md](../../../project-setup.md) 处理，已有接入成果不重复全量扫描。

| 用途 | 资产名称／公开导出 | 调用责任 |
|---|---|---|
| 外层有壳容器 | `Card`，来自 `@easyv/theme-variables-react` | 复用组件的背景、边框、圆角、阴影；List 自己装配 Header、Body，不引入 Card-based Module 的业务区域 |
| Header 内的实际控件 | `Tabs`（Underline／Text）、`Button`、`Dropdown`、`Input`、`Select`、`DatePicker`、`Tooltip` | 按业务选型，接口及尺寸遵循当前组件规范，不由 Layout 重画 |
| 动态列表 | `Timeline`、`TimelineItem`，来自同一 React 子包 | 复用其重复排列、项内结构和主题样式；不额外插入项分隔线 |
| 基础样式与主题 | `@easyv/theme-variables-styles` 及实际安装的主题子包 | 沿用工程统一入口和主题作用域；主题名称与公开加载入口按 Manifest 核对 |
| 普通集合与 Item 包装 | 原生 `ul`／`ol`、`li` | 应用组合结构，不是同名公共 List 或 ListItem 组件 |
| 项间 Divider | 原生结构边界 | 使用本文件的主题边框规则；不虚构独立 `Divider` 公开导出 |

`List Module`、Header、Body 是装配职责名称，不是资产包公开 API。Header.Categories 调用公开 Tabs / Underline，文字筛选调用 Tabs / Text；内部选项布局与交互由真实组件负责，不虚构独立小类导出或使用临时按钮替代。

只通过公开参数、插槽及应用自有包装层组合资产。不要依赖组件内部 DOM 层级、旧 skill 的私有类名或修改已安装包。公开接口或版本变化时核对并更新受影响映射、组合与验证记录；规范支持主题继承和维护定位，不承诺任意破坏性 API 变更都无需适配。

## 3. 外层容器与区域装配

```text
List 外层容器
└─ 区域装配层：模块四边留白
   ├─ List Header（可选）
   └─ List Body
      ├─ 普通列表：List Item 1 → 分隔线 → List Item 2 → …
      └─ 使用 Timeline 时：Timeline → TimelineItem × N
```

上面 Body 路径按实际内容选用，不嵌套两套重复容器。普通列表不在每条 Item 外增加 Card；整个 List 共用一层外壳。

| 项目 | 通用规则 |
|---|---|
| 宽度 | 服从 Template 分配的宽度；根、Header、Body 和集合包装层均允许收缩，设置 `min-inline-size:0`，不写固定列表宽度 |
| 外观 | 默认使用一层 `Card`；沿用组件主题外观，不另绘第二层背景、边框、圆角或阴影 |
| 高度 | 默认随内容自然增高，不按记录数固定高度、不默认填满视口或强制等高 |
| 区域顺序 | Header 在前，Body 在后；无 Header 时 Body 直接承接容器顶部留白 |
| 区域缺省 | Header 无有效内容时不渲染，其与 Body 的间距同时移除；无记录时显示业务确定的空态，不制造占位 Item 或遗留分隔线 |
| Header 与 Body 分隔 | **不额外添加分隔线。** Tabs 自带的视觉边界由当前组件规范负责，本层不再叠加 |
| 滚动 | 默认沿用页面滚动，不为每个 List 新增滚动条；受限高度、固定 Header、分页或虚拟列表按具体业务另行确定，不从自然高度列表推导 |

启用 Header 的 Tabs 时统一引用 [Components／Tabs 通用布局规范](../../components-selection.md#tabs-通用布局规范)：文字与模块内容起点对齐，去除根节点重复 padding；Underline 组合底线贯通 Header，不再叠加一条模块分隔线。

Template 明确要求列整体对齐时，List 可作为指定伸展模块：外壳与区域层承接余高，Header 和 Item 保持自然尺寸，余高留在 Body 内容之后，不扩大项间距；独立使用或纵排时恢复自然高度。

### Card 接入的必执行约束

- 使用 `<Card flush className="ezvd-list">`，不传 title／extra。`flush` 必须显式传入：Card 默认内容 padding 与区域装配层 padding 会叠加，不能仅凭“只调用一次 Card”判断没有双层留白。
- 当前 Card 资产根节点默认 `height:100%`。自然高度列表必须在传给 Card 的公开 className／style 上显式设置 `height:auto; block-size:auto`，不能只删除业务固定高度后假定组件会自然增高。规则需在当前工程层叠中生效；不全局改写所有 Card。
- 宿主分组采用顶部对齐，不给自然高度列表分配固定高度、视口高度、最小填充高度或剩余空间伸展。仅 Template 明确要求伸展时才启用例外。
- Header 中 Tabs 通过其公开 className／style 设置 `padding-inline:0`，由装配层承担横向留白。只有 Tabs 的 Header 保留组件自身底线；包含其他控件的组合 Header 按 Components／Tabs 规范统一承接底线。
- 验收必须切换实际内容长度不同的分类，确认 Card 外高随内容变化，短列表之后没有强制余高；检查 Card 内容默认 padding 为 0、装配层仅一份 padding、Tabs 文字与正文起点对齐。不能仅凭构建通过认定布局通过。

## 4. 容器留白与主题映射

下表是本规范的通用装配映射，直接读取当前作用域的真实 Token，不维护固定像素副本、密度档位或 `--list-*` 同义 Token。

| 边界／用途 | 规则／Token |
|---|---|
| 外层容器 → Header／Body 的四边留白 | `var(--ui-density-row-padding)`，由区域装配层承担一次 |
| 有 Header 时 Header → Body | `var(--ui-space-2)`，仅在两个有效区域之间产生 |
| 普通 Item 重复排列的额外 gap／margin | 默认 0；Item 自身留白由对应 Body 类型规范管理，不用集合 gap 重复补同一留白 |
| 相邻 Item 的分隔线 | `1px solid var(--ui-color-border-subtle)` |
| Item 内容到分隔线的距离 | 分隔线两侧各由对应 Item 内部留白承担；Layout 不再插入额外 padding 或带间距的分隔元素 |
| 外壳背景、边框、圆角与阴影 | 继承 `Card` 的资产样式；对应语义为 surface-control、border-subtle、radius-floating、shadow-control，不在业务 CSS 重复设置 |
| 模块之间的外部间距 | 由 Template 使用 页根 `--ui-space-4` 或组内 `--ui-layout-gap` 管理，本模块不叠加 margin |

Header 所属控件、单条 Item、Timeline 及其子组件继续继承当前主题；不通过容器的后代选择器统一覆盖所有文字字号、行高、颜色或控件尺寸。主题切换沿用工程既有方式，如 `UiTheme name`，不在每条 Item 上重复建立主题根。

更换主题后，容器留白、区域间距和边框颜色随 CSS 变量实时变化。不要将初次解析的像素值写入配置或永久缓存；需要尺寸测量的业务组合在主题、字体或内容变化后重新测量。

## 5. 普通 Item 重复排列与 Divider

- Body 的内容规范以**单条 List Item**为单位；实际列表按数据集合重复该单位。每条使用稳定且唯一的业务 key，筛选、排序和删除后仍保持正确关联。
- Item 按业务顺序纵向排列，每条占满集合可用宽度；不默认分成多列，不用 CSS order 或 dense 打乱阅读、焦点顺序。
- 高度由内容决定，某条增高时只推开后续 Item，不强制所有 Item 等高。单条 Item 的空间适配由对应 Body 类型规范管理，组件原生适配沿用组件规范。
- **普通分隔列表仅在相邻 Item 之间显示一条分隔线。** 第一条之前、最后一条之后均不添加项分隔线；单条或零条时没有项分隔线。容器自身边框不属于项分隔线。Timeline 采用下述边界，不套用此项默认线条。
- 分隔线横跨集合的可用内宽，与 Item 包装层边界对齐，不跨越模块四边留白。不要同时使用前项 bottom border、后项 top border 和独立 Divider，造成双线。
- 推荐由相邻兄弟选择器给后一条的应用自有包装层添加 `border-block-start`；边框用于装饰，不创建可聚焦节点或新增朗读内容。
- 删除、过滤或隐藏记录时，对实际渲染集合重新建立相邻关系，不按原始数组下标保留多余线。隐藏项不占位；仅一条可见记录时不显示分隔线。

### 已有集合组件的调用边界

**使用 `Timeline` 业务组件时，不额外添加 Item 分隔线，重复排列及间距遵循 Timeline 自身规范。**

直接在 `Timeline` 内重复 `TimelineItem`，不要再包进普通列表的逐项 `li`，也不要将普通 Item 的分隔类应用到 Timeline 子项。容器仍负责模块留白与 Header → Body 间距；Timeline 负责自身集合间距、Item padding、交互状态及其内部结构，不额外叠加普通列表的间距或清除组件自带样式。

排名由卡片容器调用业务组件 `RankList` 承载，不属于 List Body 类型；其装配按卡片型模块及组件自身规范处理。待办、动态、问题可复用 Timeline，但二级插槽按各自类型文件选择。

## 6. 应用组合示例

下面展示应用自有 Item 的外层重复方式。`ListModuleFrame`、`items` 和 `header` 是应用内示例，不是外部包接口。单条 `content` 的插槽与内部排列按对应 Body 类型规范执行；Timeline 不经过这个逐项包装示例。

```tsx
import type { ReactNode } from 'react';
import { Card } from '@easyv/theme-variables-react';

export function ListModuleFrame({ header, items, empty }: {
  header?: ReactNode;
  items: Array<{ key: string; content: ReactNode }>;
  empty: ReactNode;
}) {
  const hasHeader = header != null && header !== false && header !== '';
  return (
    <Card flush className="ezvd-list">
      <div className="ezvd-list__regions">
        {hasHeader && <div className="ezvd-list__header">{header}</div>}
        <div className="ezvd-list__body">
          {items.length ? (
            <ul className="ezvd-list__items" data-kind="ordinary">
              {items.map(item => (
                <li key={item.key} className="ezvd-list__item">{item.content}</li>
              ))}
            </ul>
          ) : empty}
        </div>
      </div>
    </Card>
  );
}
```

`Card` 不传 `title`／`extra`，避免它再生成一份 Header；公开 `flush` 取消组件内容区默认 padding，再由自有区域层承担本规范留白。Header 的标题、分类及控制组按既有规范组合，不套用外层间距替代内部间距。未启用的 Header 应传空值，不传只渲染空包装层的占位组件。

```css
.ezvd-list {
  height: auto;
  block-size: auto;
  min-inline-size: 0;
}
.ezvd-list__regions {
  display: flex;
  flex-direction: column;
  gap: var(--ui-space-2);
  min-inline-size: 0;
  padding: var(--ui-density-row-padding);
}
.ezvd-list__header, .ezvd-list__body {
  min-inline-size: 0;
}
.ezvd-list__items {
  display: flex;
  flex-direction: column;
  gap: 0;
  min-inline-size: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}
.ezvd-list__item {
  min-inline-size: 0;
}
.ezvd-list__items[data-kind='ordinary'] > .ezvd-list__item + .ezvd-list__item {
  border-block-start: 1px solid var(--ui-color-border-subtle);
}
```

Timeline 路径沿用同一外壳和区域层，但将 Body 内容替换为以下公开组件组合，不经过上述普通 `items` 包装逻辑：

```tsx
import { Timeline, TimelineItem } from '@easyv/theme-variables-react';

// 放入应用自有的 ezvd-list__body；records 来自业务数据。
<Timeline>
  {records.map(record => (
    <TimelineItem key={record.id}
      title={record.title}
      description={record.description}
      media={record.media}
      extra={record.extra}
    />
  ))}
</Timeline>
```

## 7. 验收与实施状态

正式装配时检查：

- 零条、一条、多条以及动态增删后，项分隔线数量正确，无首尾项分隔线、双线或占位项。
- Header 缺省后无空 Header 和遗留间距；Header 与 Body 之间未额外加线；分类／文字筛选实际调用公开 Tabs，且未叠加临时按钮样式或重复底线。
- 模块四边留白只承担一次，Header 内部与组件内部没有被外层样式覆盖；Timeline 没有被重复套集合或插线。
- 主题切换后使用当前 Token 与组件状态，不保留旧颜色或测量值；窄容器和长内容符合单条内容及 Header 的独立规范。
- 外部组件从当前安装包公开入口真实导入，类型、构建及渲染检查分别记录；组件更新后只复用对应版本的验证结论。

本文件只定义外层容器、Header／Body 装配、多条 Item 的重复及分隔边界，不维护各业务类型的单条 Item 内部布局。内部规则按需读取对应 Body 文件；缺失规则在该类型文件补充，不向通用 Layout 增加业务内部布局章节。未新增公共库组件；各校对页只证明其实际执行的范围，不作为全部类型的完整实现或验证证明。

## 带摘要的记录

审批、消息和文章的主信息用 [RecordCopy](../../../layout/template-layout/regions.tsx) 组织。标题用 control-lg、medium、主文本色，摘要用 caption 和三级文本色，间距 space-0-5。无摘要不预留空位。头像或图标、状态与末端操作按各自业务选择，不能改变相同角色的文字层级。表格单元格、紧凑设置项另按对应规范。

有前置图标时，可用 [NoticeContent](../../../layout/template-layout/regions.tsx) 的 lg IconTile 匹配标题层级。相关人员与摘要就近排列。需要纵向比较时，时间、状态与操作各有独立列，按最长操作预留空间。切换状态后核对时间列对齐，窄屏换行时保留阅读顺序。
