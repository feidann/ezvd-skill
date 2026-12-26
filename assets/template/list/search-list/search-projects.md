# 列表页／搜索列表（项目）Template

按 [Template 使用流程](../../templates-selection.md#template-使用流程) 结合业务选用下列默认组合。Demo 标识 `search-projects`，参考 `<ASSET_ROOT>/apps/demo/src/pro/pages/list/search-list/search-projects.tsx`。业务工程沿用实际路由、权限与数据，不导入 Demo 私有模块。

## 检索和结果

执行 `node "$CLI" recipes search-projects`。按[搜索列表装配](../../../module/list-recipes.md#搜索列表)选用 `category-search-header → search-card-grid → project-card`。

按 [分类搜索头](../../../pattern/category-search-header.md) 组合跨页分类与即时检索，当前分类匹配名称、编号、说明和负责人。在分页前统计匹配数。无匹配时在主体用 Empty，保留可清空的搜索入口。加载失败提供重试。

调用 [项目卡](../../../module/card-recipes.md)。页内按容器宽度排列等宽项目卡，Card summary 的 extra 展示状态。进度、负责人、截止日与打开操作来源于同一项目。项目缺少进度时移除该行并保留真实状态。

按 [通用布局](../../../../layout/template-layout/layout.md) 使用父容器实际可用宽度，检查长标题、零条、单条、多条、分类切换及侧栏展开和折叠。结果区不重复包裹标题或外框。
