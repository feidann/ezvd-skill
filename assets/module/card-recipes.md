# 卡片业务装配

复用 [卡片型模块](card-based-module/card-based-module.md) 的区域职责。以下三种组合优先调用 Card 的公开布局。已由 Card 处理的外框、间距和 Footer 分隔只保留一次。Demo 的 ProjectCard、ApplicationCard 和 ImageCard 是业务示例，见 `<ASSET_ROOT>/apps/demo/src/pro/card-examples.tsx`。

集合层见[列表装配表](list-recipes.md)。列表一次只选一种单卡，项目与应用共用 search-card-grid，图片模板用 template-gallery。单卡复用到个人中心时无需带搜索头或筛选器。

| 任务 | 标题与操作 | 主体 | 底部 |
|---|---|---|---|
| 项目进展 | Card layout=summary。标题含名称和编号，description 为简介，extra 放状态 Badge | 完成数／总数、百分比和 Progress ticks 使用同一口径 | CardFooter 可传 divider={false}。负责人 Avatar、截止日和打开按钮 |
| 应用概况 | Card layout=summary。icon 传 AppMark 对应的 IconTile gradient lg，按应用绑定 tone，extra 放Dropdown（compact，末端对齐） | [卡内指标](../pattern/card-metrics.md) 用 Metric plain + mini。趋势可 inline，valueExtra 可传 Progress pills，无需迷你面积图 | CardFooter 放 Cluster 标签组和打开按钮 |
| 图片模板 | Card layout=media、variant=inset。CardMedia 放封面 | CardBody 内放 CardTitle、分类 Tag、CardDescription、AvatarGroup 和更新时间 | CardFooter 放 mini Switch 和预览 Button |

缺少操作或元数据时省略对应槽位。相邻卡按容器容量降列，标题和操作不交叠。仅展示的图片不增加焦点，切换、打开和菜单各有键盘入口，不互相触发。
