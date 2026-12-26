# 按用途选择变体

先辨认操作作用域、业务对象、可见状态和内容长度，再选组件。按需复制 [变体组合](../layout/template-layout/variants.tsx) 和同目录 variants.css 到目标工程。需要拆分时保留以下对应关系。已有等效组合优先，勿重复实现。核实目标包导出后使用。

| 用途 | 选择与限制 | 检查 |
|---|---|---|
| 页面内分类、搜索结果、详情的主体切换 | 按[宿主布局](../layout/template-layout/layout.md#来源与复用范围)选用 RegionTabs、SearchHeader 或覆盖层原生页签插槽，Tabs underline sm。长分类使用可达的横滚 | 分类改变主体内容，计数在过滤后更新 |
| 卡片右上角切换同一集合的状态、周期或子集 | CardFilter，RadioGroup segmented mini。长选项装不下时用 Select 或换到独立工具行。仅切换独立内容面板时用 Tabs text | 不重复标题，不把整页下划线带进卡头，不挤压标题 |
| 图标 | 按语义优先库中的 Circle 款，缺少对应款再回退 | 保留方向和品牌语义 |
| 同级内容面板 | 图表、列表和表格需要共同的标题与操作区时，用 Card compact 的 title 和 extra | 已有容器时避免重复包裹 |
| 日程与审批 | [时间线装配](module/timeline-recipes.md)。单日事件用 DayTimeline，审批过程用 Timeline approval | 日程时间节点与连线可见，审批保留节点状态 |
| 指标 | 按[指标选型表](pattern/metric-card-group.md#业务语义与适用场景)分组。Metric 启用 animate，保留单位与精度。数值默认主文本色，说明用次要色。业务文案样式只作用于自有类名，避免页面级 p、time 选择器覆盖公共组件 | 检查独立卡片铺满各列、无重复外框，等动效结束后核对实际颜色 |
| 人员身份与团队 | PersonAvatar，有图片优先，回退中文首字、英文首字母。按稳定人员 ID 或统一姓名映射六种 Avatar tone，同人跨页同色。叠放用 MemberStack，启用 people,tooltip，内含 mini AvatarGroup、姓名提示和余量。用 limit 限制数量，给展开态留足宽度。静态平铺按需选 Avatar | 多人样本避免全部主色，允许个别撞色。重排、翻页、刷新不改色。悬停或键盘聚焦展开，移出并失焦后恢复。减少动效时保留展开功能 |
| 应用标识 | AppMark，IconTile gradient lg。按应用或类别登记稳定 tone，卡片使用 lg，密集快捷入口可用 sm，二者沿用同一图形和色调。示例为通信 info、文件 success、协作 primary、绩效 warning、工具 neutral。品牌指定优先 | 核对多类别实色和浅底，勿随机逐项轮色。状态色另按业务语义 |
| 收藏 | FavoriteButton，未选描边，选中实心加强调色，aria-pressed 同步。保持按钮宽度，和打开操作分开 | 切换前后测试图形、可访问状态、收藏入口和持久化 |
| 侧栏未读 | NavCount 放 SidebarMenuButton.trailing，Badge primary soft xs，零隐藏 | 选中态下仍可辨，阅读后同步 |
| 顶栏消息与身份 | HeaderNotice 用 icon-lg 按钮，数字锚定右上角。头像与姓名放在 ezvd-identity 中 | 零隐藏，多位数不遮挡邻项，按钮名称含实际未读数 |
| 搜索与列表 | SearchHeader 自带表面时不外套卡片。按[同屏结构](../project-setup.md#结构登记与浏览器证据)选择 TableRegion。按[工具栏职责](pattern/list-toolbar.md)分配控件。列表末行仅移除分隔线，保留底部内距 | 检查重复圆角、阴影、标题与单条记录间距 |
| 部门分类 | 折叠分组使用 Sidebar 提供上下文，内部组合 SidebarMenu、SidebarSubmenu 和 SidebarMenuButton，选中态绑定实际筛选值 | 子项缩进、左对齐，避免原生展开三角配居中按钮 |
| 同排卡片 | 对齐的是标题。同排工具高度不同时，统一用 [PanelTools](../layout/template-layout/regions.tsx) 承载，不改变控件内部尺寸 | 同一行比较标题中心。堆叠后按各自布局检查 |
| 带摘要的信息列表 | 按[列表布局](module/list-module/layout.md#带摘要的记录)组合 RecordCopy、前缀与操作 | 核对同级文字层级、换行和状态变化后的列对齐 |
| 输入操作与通知 | [InputAction 与 NotificationMatrix](../layout/template-layout/settings.tsx) 分别处理输入框内操作、消息类型与渠道组合 | 检查图标实际中心、开关数量与可访问名称，验证独立保存 |
| 图文快捷入口 | [ShortcutList](../layout/template-layout/regions.tsx) 把图标与文字作为同一按钮的内容。独立尺寸的 IconTile 不放进只容纳字形的 leadingIcon 槽 | 按图标块实际边缘量到文字，保留 --ui-space-2 间距，整项换行 |
| 漏斗与阶段明细 | [FunnelBreakdown](../layout/template-layout/funnel.tsx) 用同一份有序数据绘制图和明细 | 对照色标、数量和相邻阶段的转化率，切换筛选后同步更新 |
| 可编辑字段 | 按[表单规范](pattern/form.md)为输入、选择和日期时间控件提供空值提示 | 清空预填值后检查提示，保留独立的字段标签 |
| 设置 | 紧凑分区菜单图标跟随字号（iconSize="inherit"）。头像上传行用 border-subtle 细边框。密码字段按内容限宽，补充输入提示与独立显隐按钮。分区标题 ezvd-settings-title 使用 h6 medium。SettingsFooter 放在滚动正文外，跨左右栏，状态居左，撤销和保存居右。即时生效项不加保存栏 | 有修改才能撤销与保存，窄屏不遮挡，长正文滚动后仍可用 |
| 单值达成与分类占比 | 前者使用 radial 进度与背景轨道，整环显式传 centerAlign="center" 和真实上限，后者使用 donut 配带颜色标记的分类图例 | 不能将余量伪装成第二个类别。对应数值与标签靠近，不能只凭颜色辨认 |

## 无完整配方时

1. 逐个区域描述用户的阅读或操作任务。从现有模板中找相同信息结构。记录参照、保留的关系、需求差异、可删除插槽及变体。无法承载的功能记为 gap。
2. 先按主任务划分宽窄栏。趋势、表格与连续操作占主栏，身份、入口、短列表适合侧栏。各栏独立堆叠，只有同类同量内容才默认等分等高。短入口并入所属区，不能悬在两组卡片之间。统计按对象分组，例如总数、用工类型、任职状态。切勿为填满布局虚构数据。
3. 人员记录把头像、姓名、岗位作为一组，日期单独对齐。公告标题用正文色，次要时间弱化，悬停和焦点提示可打开。时间序列沿用 Timeline，保留时间与对应事件的邻近关系。仅在需求允许操作时启用动作。
4. 截图按整页、区域、状态三次检查。先查阅读顺序、孤立控件和大片等高留白，再查标题基线、文本与图形、图例对应和同类变体，最后切换选中、空数据、长文本及窄屏。失败时优先换组合与变体，再调整外层布局。不得覆盖组件内部样式来模拟另一种变体。

## 从反馈修正规则

仅在用户要求维护时，从明确反馈和已验收的参考实现中提取适用场景、原因、例外与验证方式。猜测的偏好先作为当前项目候选，确认后再推广。将反例与正确渲染成对验证，能计算的差异加入检查。没有新反馈时只应用已有规则，不自动改写规范。生成的临时业务示例不自动晋升为模板。

## 在项目浏览器中核对插槽

用现有浏览器测试环境导入 scripts/inspect-variants.mjs 中的 inspectVariants。选择器限定到真实插槽容器。先确认已进入目标页面，再采样。例子中的选择器按项目替换。

    const report = await page.evaluate(inspectVariants, [
      {slot:'navIcon', selector:'.ezvd-app__nav'},
      {slot:'shortcut', selector:'.shortcuts-panel'},
      {slot:'funnel', selector:'.conversion-panel'},
      {slot:'placeholder', selector:'form'},
      {slot:'filter', selector:'.members header'},
      {slot:'avatar', selector:'.members', diverse:true},
      {slot:'navCount', selector:'.ezvd-app__nav', visible:unread > 0}
    ])

结构检查 records、peers、metricCards、metricStrip、recordCopy、inputAction 和 matrix 按[装配计划](../project-setup.md#结构登记与浏览器证据)传 region。其余检查支持 schedule（非空分组时间轴）、approval（非空审批时间轴）、stack（具名可聚焦头像组）、metric（默认主色指标）、ring（整环居中）、filter（分段控件）、panels、navCount、avatar、app、favorite、settingsTitle、footer。仅对已知多类别且有回退头像的样本开启 diverse。Select 等替代方案按目标组件另验。保存 evidence 和 issues 到核验记录。逐项处理异常，另测收藏切换图形、页脚滚动、主题实际颜色、上下文和布局。此检查不识别业务含义，也不能从未标注区域推断缺失项。
