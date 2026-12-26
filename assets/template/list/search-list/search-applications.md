# 列表页／搜索列表（应用）Template

按[用途和变体](../../../variants.md)核对默认值与实际状态，局部筛选和页面分类分别选型。

按 [Template 使用流程](../../templates-selection.md#template-使用流程) 结合业务选用下列默认组合。Demo 标识 `search-applications`，参考 `<ASSET_ROOT>/apps/demo/src/pro/pages/list/search-list/search-applications.tsx`。业务工程沿用实际路由、权限与数据，不导入 Demo 私有模块。

## 检索和结果

执行 `node "$CLI" recipes search-applications`。按[搜索列表装配](../../../module/list-recipes.md#搜索列表)选用 `category-search-header → search-card-grid → application-card`。

按 [分类搜索头](../../../pattern/category-search-header.md) 组合跨页分类与即时检索，当前分类匹配应用名、简介和标签。在分页前统计匹配数。无匹配时在主体用 Empty，保留可清空的搜索入口。加载失败提供重试。

仅需求明确指定时增加常用或收藏入口。优先复用 layout/template-layout/regions.tsx 的 ShortcutList 组合紧凑图标列表，按内容宽度排列并换行，避免少量入口均分整行。不能仅因支持收藏就额外生成独立通栏卡片。

调用 [应用卡](../../../module/card-recipes.md)。仅有真实业务数据时展示活跃用户、访问量、趋势及负载。更多菜单的编辑和分享按权限启用，不触发打开应用。

按 [通用布局](../../../../layout/template-layout/layout.md) 使用父容器实际可用宽度，检查长标题、零条、单条、多条、分类切换及侧栏展开和折叠。结果区不重复包裹标题或外框。
