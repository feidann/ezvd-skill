# ProLayout 应用骨架

用于搭建或修改带侧边导航、顶部和业务页面承载区的应用骨架。本文件定义 ezvd 的骨架布局与装配规则；ProLayout 是本层规范名称，不是外部组件包的公开导出，也不要求安装 `@ant-design/pro-layout`。不采用 Ant Design 或 Umi Max 的默认布局、菜单样式与响应式规则。

## 1. 职责与接入顺序

| 层级 | 负责 |
|---|---|
| ProLayout | Sidebar 与右侧主体的组合、顶部布局、Template 承载区、宿主高度、滚动交接、导航展示状态 |
| 外部组件 | 自身 API、尺寸、颜色、内部留白、交互状态样式和主题 Token |
| [Template Layout](../template-layout/layout.md) | 页面四周留白、页面标题与操作、模块分组、间距及宽度分配 |
| Umi | 业务页面工程接入、路由组织、页面出口、跳转与运行管理 |

先识别目标工程是否已有骨架、主题作用域和路由入口。已有外壳时在其结构中按需调整，不在业务 Page、Template 或局部父路由中重复创建整套骨架。只修改页面内容时，直接沿用外壳。

新建骨架时依次确定：当前外部资产 → 骨架结构 → 导航及顶部内容 → 高度与滚动 → 业务页面出口。Umi 适配向骨架提供当前路径、跳转回调及页面出口；不负责决定组件设计或页面布局。

## 2. 外部资产调用链

组件、样式与图标以目标工程实际安装的公开入口为准。可选源码按 [接入规则](../../project-setup.md) 定位。

按[资产接入规则](../../project-setup.md)读取目标工程 `ezvd-assets/manifest.json`，由其中的文件映射定位 Registry、API／Token 索引和验证报告。实际调用链为：

```text
Manifest 确认当前工程的资产来源、版本与解析入口
→ Registry 精确定位 Sidebar、Button 及本次实际选用的组件
→ 对应 API／Token 索引与当前版本的公开类型、样式
→ 应用层装配骨架、菜单及状态
→ 路由适配提供当前路径、跳转回调和页面出口
→ Template 按独立规范组织页面内容
```

Registry 使用已有类别和组件名称，例如 `Components/Sidebar`、`Components/Button`；先核对实际条目，不为本文新增一套路由或资产注册系统。Sidebar 子组件沿所属条目的公开导出和 API 定位，不将子组件名当成必然存在的独立 Registry 条目。

映射缺失时，只核对并补充本次所需条目；来源版本、解析入口或相关文件发生变化时，更新受影响项及验证状态，不重跑全量初始化，也不复用不匹配版本的“已验证”结论。实现以目标工程实际解析的包为准，不混用另一份源码或旧包接口。

| 用途 | 真实公开导出 | 包与使用边界 |
|---|---|---|
| 侧栏 | `Sidebar` | `@easyv/theme-variables-react`；受控使用 `collapsed`、`onCollapsedChange`，可用 `label` 设置可访问名称 |
| 品牌／导航区 | `SidebarHeader`、`SidebarBrand`、`SidebarContent` | 组件管理品牌切换和导航留白，分组间使用 `SidebarSeparator` |
| 菜单装配 | `SidebarMenu`、`SidebarMenuItem`、`SidebarMenuButton` | 同包；按钮支持 `active`、`childActive`、`depth`、`icon`、`trailing` 及原生按钮属性 |
| 折叠提示 | `Tooltip` | 同包；`content` 提供名称，`side="right"`；直接包裹可接收 ref 的按钮 |
| 顶部折叠按钮 | `Button` | 同包；`variant="ghost"`、`size="icon-sm"` |
| 顶部项目主题 | `Dropdown`、`Button` | 仅本地开发显示 [ThemeTools](theme/ThemeTools.tsx)，参照[项目主题](theme/integration.md) |
| 可选顶部账户 | `Avatar`、`AvatarImage`、`AvatarFallback` | 同包；按实际业务选用，不强制显示示例用户 |
| 主题作用域 | `UiTheme` | 同包；使用实际主题名及 `name` 属性，沿用工程已有主题管理 |
| 图标 | `MenuCircleOutlined`、`RightOutlined` | `@easyv/react-icons`；前者用于顶部折叠按钮，后者用于面包屑分隔 |

基础样式从 `@easyv/theme-variables-styles` 的公开入口接入；新后台通过 src/theme/index.ts 依次加载基础样式、项目基础主题和覆盖文件。样式及主题尽量在工程入口统一加载，不在每次渲染或每个菜单项内重复加载。

不调用旧 `SidebarNav`、`ConfigProvider`、`useUiThemeStyle` 或私有 `@easyv/application-layout`。当前外部组件不能因为命名相近就套用旧 API。

## 3. 结构与空间分配

```text
既有主题作用域／UiTheme
└─ 骨架根：横向 flex，全高
   ├─ Sidebar：全高
   │  ├─ SidebarHeader → SidebarBrand（标识与品牌名称）
   │  └─ SidebarContent：独立滚动
   │     └─ SidebarMenu
   │        └─ SidebarMenuItem → SidebarMenuButton
   └─ 右侧主体：纵向 flex，占剩余宽度
      ├─ 顶部：折叠按钮 → 面包屑 → 右侧操作区
      └─ Template 承载区：占剩余高度，承载页面出口
```

顶栏仅在右侧主体内，不横跨 Sidebar；Sidebar 品牌区与顶栏上边缘对齐。全局顶部、主导航和页面内容出口各只有一份。

Sidebar 宽度与折叠宽度直接沿用资产样式及其变量，不在骨架额外保留固定宽度占位，不用 `margin-left:240px` 等偏移模拟侧栏。当前组件默认回退值为展开 240px、折叠 64px；这些是核对值，不能据此覆盖外部资产未来的更新。

右侧主体及 Template 承载区必须可收缩：`min-inline-size:0`、`min-block-size:0`。Sidebar 与主体之间没有额外 gap；分隔线由 Sidebar 自身负责。骨架和 Template 承载区不添加业务页 padding、圆角、阴影或卡片壳。

宿主提供从挂载点到骨架的完整高度链。独立全屏应用可设 `html, body, #root { height:100%; margin:0 }` 并由 body 禁止页面级滚动；已有宿主或内嵌场景只约束本应用容器，不全局覆盖宿主页 body。盒模型约束作用于本应用范围，不全局重置组件的 padding、margin 或字体。

## 4. 品牌区与顶部规范

### 品牌资产来源

依次使用用户提供的 Logo、项目已有授权品牌资产、依据品牌规范生成的专属标识、根据产品名称与业务原创的矢量字标。缺少可用视觉资产且无法原创时使用产品名与可辨认的文字简称。记录来源、路径或文字回退原因。

禁止用菜单图标、通用功能图形、Emoji、头像或图标库导出物代替品牌，改色、套底、改文件名或转为 SVG 也不成立。项目专属标识独立存放。展开、收起和 Favicon 使用同一品牌识别，保留可访问名称。检查两种侧栏状态下的加载、尺寸、裁切与辨识度，人工核对来源和原创质量。仅有文件扩展名、通过尺寸检查或静态扫描未命中均不足以证明原创。

### 装配

默认组装参照 [基础组件选型](../../assets/components-selection.md)。Sidebar 折叠只保留居中的品牌标识或单独的折叠入口，避免头像占位和双图标挤压。一级导航优先采用对应 Circle 图标，计数放 trailing。用户入口用 AvatarFallback。外壳使用项目已有主题状态，不重复注册 Provider。

在 `SidebarHeader` 内使用 `SidebarBrand`。业务方传入 `logo`，需要精简标识时传 `collapsedLogo`。品牌名称作为文本子节点，组件收起时隐藏文字并保留可访问名称。使用完整字标时省略子节点，传入 `aria-label` 和精简标识。保留 `iconSize="inherit"`，收起时由组件切换到主题图标尺寸。先核对目标包已导出 `SidebarBrand` 并配套更新样式包。

| 顶部对象 | 布局规则 |
|---|---|
| 高度 | 最小高度 `var(--ui-sidebar-header-height)`，与 Sidebar 品牌区读取同一 Token；正常单行时不随正文滚动 |
| 排列 | 横向 flex、交叉轴居中；元素间 gap 为 `--ui-space-2` |
| 留白 | 块方向 0，行起始 `--ui-space-4`，行结束 `--ui-space-6` |
| 背景／分隔 | `--ui-color-surface-page`；底边 `1px solid var(--ui-color-border-subtle)` |
| 折叠按钮 | 不压缩；`Button` 承载 `MenuCircleOutlined`；名称随状态为“展开侧栏／收起侧栏”，`aria-expanded` 表示侧栏展开状态，`aria-controls` 关联 Sidebar 的唯一 id |
| 面包屑 | 原生 `nav`，名称“当前位置”；可伸缩、最小宽度 0；gap 为 `--ui-space-1-5`，字号为 `--ui-font-size-body` |
| 面包屑文字 | 祖先 `--ui-color-text-tertiary`；当前项 `--ui-color-text-primary`、`--ui-font-weight-medium`，设置 `aria-current="page"`；分隔符用 `--ui-color-text-placeholder` 且 `aria-hidden` |
| 右侧操作区 | 行末对齐、横排居中；内部 gap 为 `--ui-space-2`；缺省时不保留占位宽度 |

本地开发时顶部右侧先放项目主题菜单，再接业务 `headerActions`。菜单仅提供下载主题模板和上传并替换主题。生产构建排除主题工具，不保留空位。已有业务外壳沿用原约定。

顶部与品牌共用 `--ui-sidebar-header-height`，始终由主题决定。

空间不足时采用以下装配规则，不使用未经确认的视口断点自动隐藏导航或顶部内容：

- 折叠按钮保持可操作；面包屑先在其分配宽度内单行省略，完整名称保留在可访问内容中。祖先、分隔符和当前项组成一条行内文字流，避免多个不可收缩 flex 项撑宽顶部。
- 右侧操作组使用 `flex-wrap:wrap`；整组无法与折叠按钮、面包屑同排时换到下一行并靠行末。换行间距为 `--ui-space-2`，顶部自然增高；第二行之后补一份 `--ui-space-3` 的块方向结束留白，不挤占正文或覆盖正文。
- 操作区域、控件包装层允许收缩；控件最小可用尺寸按自身规范处理。超长业务内容应在该业务操作中采用可访问的溢出处理，不全局隐藏顶部操作、不缩小字体、不将横向滚动转嫁给整个应用。

这是骨架的空间不足处理约定，需在实际装配中验证。没有移动抽屉导航或按视口自动折叠的默认行为；需要此类产品形态时单独明确需求。

## 5. 导航数据与交互契约

菜单数据、展开状态和路由关联属于应用层，不是 Sidebar 自动生成的能力。可沿用目标工程已有数据结构；下面字段描述必要信息，不是组件 Props 或必须新增的公共 API：

| 信息 | 装配要求 |
|---|---|
| 唯一标识 | 全树唯一且稳定，用于 React key、展开和选中关系 |
| 名称／图标 | 名称用于按钮、折叠提示及面包屑；折叠后仍可见的顶层项提供真实图标和明确可访问名称 |
| 路由关联 | 可导航项关联真实可访问路径；动态路由需由业务绑定具体参数，不能跳往字面量 `:id` |
| 子项与分组 | 分组点击展开／收起，不自动跳转；同时具有分组与页面入口的需求应分开明确交互 |
| 隐藏页面 | 不生成菜单项，仍关联真实路由、所属可见菜单和面包屑；隐藏不等于权限控制 |

实现规则：

1. 当前 URL 是页面与菜单选中的依据，不额外用 `pageId` 维护独立的页面切换系统。菜单点击调用应用跳转回调，页面内容由路由出口更新。
2. 使用工程实际路由匹配结果确定当前页面；静态 `/new` 与动态 `/:id` 正确区分，不用字符串前缀作为通用匹配算法。查询参数变化默认不改变所属菜单；若业务明确以查询区分菜单，单独映射并验证。
3. 当前可见叶子使用 `active`，其祖先使用 `childActive`。侧栏收起后保留 `childActive`，由 Sidebar 让父菜单沿用单层选中项的底色和图标色，`aria-current="page"` 仅标记当前页面。隐藏详情映射到所属可见叶子。未知路径不残留上一个选中项，404 由真实路由提供，顶部显示对应页面名称。
4. 分组展开以唯一标识记录，进入页面时展开其祖先，保留无关分组的手动状态。当前路径未变时，用户可以手动收起分组；不在每次渲染强制展开。
5. 展开导航在 SidebarMenu 内直接使用 SidebarSubmenu（已包含 SidebarMenuItem 和子菜单），通过 label、open、onOpenChange 及 childActive 绑定业务状态；展开时输出子项，收起时移除不可见子项的键盘访问。子项以 `SidebarMenuItem` 直接传给 `SidebarSubmenu`；按阅读顺序渲染，不能在 ul 下直接插入 div。
6. `depth` 使用资产支持的 `0 | 1 | 2`。更深菜单不简单截断深度并宣称支持，应调整信息架构或记录能力缺口。
7. 折叠时只显示顶层项，并用 `Tooltip` 提供名称；同时给按钮设置明确的 `aria-label`，不依赖已被隐藏的视觉标签作为唯一名称。点击折叠的分组，先展开 Sidebar 再展开该分组；点击顶层叶子直接导航。
8. 顶部按钮与 Sidebar 共用同一折叠状态。顶部按钮位于 Sidebar 外，使用受控状态和 `Button`；不将依赖 Sidebar 内部上下文的 `SidebarTrigger` 放到顶部。
9. 折叠偏好可由应用按命名空间持久化，存储不可用时仍能交互；分组展开不要求跨会话持久化。折叠不得卸载当前业务页或丢失表单状态。

面包屑由当前路由及应用导航关系生成，URL 层级、菜单层级、嵌套渲染层级分别识别。默认祖先为文本；业务要求点击时，只有真实可达目标才使用框架链接，当前页不生成链接。未映射页面须补充展示信息，不因为缺少菜单项就误报为 404。菜单目标、隐藏页关联及重定向需在路由接入时校验。

## 6. Template 承载与滚动交接

骨架的正文承载区（当前实现为 `.ezvd-app__content`）负责提供 Template 页根可用的外部宽高；Template 页根的外边界必须落在该区域内，其页面留白计入该分配尺寸，再由 Template 分配模块外宽，Module 负责内部排列。承载区的 `overflow:hidden` 用于隔离骨架滚动，不能代替页面宽度适配。Template 内部继续执行[独立规范](../template-layout/layout.md)。普通页与固定底栏页采用同一骨架、不同滚动承担者：

| 区域／页面形态 | 高度与滚动 |
|---|---|
| 骨架根与右侧主体 | 全高／剩余空间，`min-block-size:0`，不承担正文滚动 |
| SidebarContent | 沿用组件的独立纵向滚动；品牌区不随导航滚动 |
| 顶部 | `flex-shrink:0`，在正文滚动体之外 |
| Template 承载区 | `flex:1; min-inline-size:0; min-block-size:0; overflow:hidden`，无页面 padding |
| 独立台账 | 页头和筛选不收缩，余高传至 DataTable，数据区独立滚动，分页留在表框内 |
| 普通业务页 | 路由返回的页根由本页专属类承接 `flex:1; min-inline-size:0; min-block-size:0; overflow:auto`，页面内部留白与排列仍归 Template |
| PageFrame 固定底栏页 | 页根填满可用空间并 `overflow:hidden`；复用 PageFrame body 的滚动与 footer 的布局，不再给承载区和页根叠加滚动 |

Umi 的 Outlet 不构成可设置高度的 DOM 容器。若路由页面返回额外 div、加载容器或局部父布局，每一层都要正确传递 flex 和最小尺寸约束；不能假定 `承载区 > .ui-page` 永远直接成立。

滚动样式通过应用专属类作用于实际页根，固定底栏模式单独处理。不要使用覆盖所有后代的通配样式修改 PageFrame、Module 或组件内部结构，也不按未公开的旧 `.tpl` 类名推测当前页面能力。已有工程使用不同滚动方案时，先确认承担者并使其符合单一正文滚动原则，不在本页叠加第二套。

## 7. 装配入口

复用 [AppLayout](app-layout.tsx) 和[外壳样式](app-layout.css)，按[主题接入](theme/integration.md)加载。Sidebar 使用 `appearance="subtle"`。展开时 `iconSize="inherit"` 跟随文字字号，收起时自动使用主题菜单尺寸 `--ui-menu-icon-size` 并保持在按钮中心。无需给各页图标单独指定尺寸。按业务导航数据生成 menuGroups，分区使用 SidebarGroup、SidebarGroupLabel、SidebarMenu，相邻分区之间插入 `SidebarSeparator`。导航间距、品牌对齐、分组留白和 trailing 徽标宽度由组件处理，不添加局部 CSS 覆盖。无分区时传 menuItems。分区标签和可展开菜单是不同层级，不把标题转成可点击入口。

传入当前路由的 trail 生成面包屑，已有可导航面包屑用 breadcrumb。需要全局搜索时给 search 传 value、onChange、onSearch 和业务提示文案，回车接真实查询，不重复放搜索按钮。headerActions 接业务工具，children 接路由出口。

## 8. 验收与完成边界

在目标业务工程中通过当前外部包的公开入口实际导入、类型检查、构建及浏览器检查。至少覆盖：

- 骨架只挂载一次；顶部位于右侧，Sidebar 和正文可独立滚动；长导航底项及长正文末尾均可访问。
- 折叠及恢复后宽度由资产控制，无遗留占位；按钮名称、提示、键盘访问、分组展开和当前页状态正确，业务页不被重新挂载。
- 菜单、页面链接、直接访问、刷新、前进后退同步更新当前项与面包屑；静态页、动态详情、隐藏页和未知路径正确处理。
- 长品牌、长面包屑、多操作、窄容器和增大字体时顶部不覆盖正文，换行后高度和留白正确；不可只检查常规窗口截图。
- 普通页只有一份页面留白与正文滚动；固定底栏页由 PageFrame body 滚动，footer 保持可访问。
- 使用 [navIcon 检查](../../assets/variants.md#在项目浏览器中核对插槽) 验证主导航展开、收起和再次展开。覆盖叶子与分组，确认收起后图标居中并使用主题菜单尺寸，再展开后恢复。
- 替换项目主题后 Sidebar、顶部背景、分隔线、文字和 Tooltip 保持同一主题；顶部高度随真实 Token 更新，不遗留初次测量值。

本文件是骨架规范及装配参考。已核对当前外部资产的相关公开组件、类型与样式；不代表完整业务骨架已经实现或通过浏览器验收。Umi 工程规则与运行模板需在对应后续步骤接入，不能把文档完成当成路由运行能力已完成。
