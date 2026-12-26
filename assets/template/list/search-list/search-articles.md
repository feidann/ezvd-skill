# 列表页／搜索列表（文章）Template

按 [Template 使用流程](../../templates-selection.md#template-使用流程) 结合业务选用下列默认组合。Demo 标识 `search-articles`，参考 `<ASSET_ROOT>/apps/demo/src/pro/pages/list/search-list/search-articles.tsx`。业务工程沿用实际路由、权限与数据，不导入 Demo 私有模块。

## 检索和结果

执行 `node "$CLI" recipes search-articles`。按[搜索列表装配](../../../module/list-recipes.md#搜索列表)选用 `category-search-header → article-list`。

按 [分类搜索头](../../../pattern/category-search-header.md) 组合跨页分类与即时检索，当前分类匹配标题、摘要、分类和作者。在分页前统计匹配数。无匹配时在主体用 Empty，保留可清空的搜索入口。加载失败提供重试。

调用 [文章与内容](../../../module/list-module/body/article-content.md)。外框使用 Card flush，单行记录以 IconTile outline + xl 标记来源，标题、摘要、作者为阅读主体，分类用 Tag，发布状态用 Badge。阅读操作需有真实目标。长内容优先换行，避免时间和操作相互覆盖。

按 [通用布局](../../../../layout/template-layout/layout.md) 使用父容器实际可用宽度，检查长标题、零条、单条、多条、分类切换及侧栏展开和折叠。结果区不重复包裹标题或外框。
