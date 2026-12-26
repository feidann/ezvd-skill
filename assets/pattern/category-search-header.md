# 分类搜索头

用 [category-search-header](../module/list-recipes.md#搜索列表) 核对共享入口。适合文章、项目、应用等多个结果页共享同一搜索区域。复用 [公开 Tabs 与 Input](../components-selection.md)，按 [页面布局](../../layout/template-layout/layout.md) 放在 PageFrame 标题下方、结果集合上方，无额外卡片。示例见 `<ASSET_ROOT>/apps/demo/src/pro/pages/list/search-list/search-frame.tsx` 的 SearchFrame。

## 插槽与布局

- 主体分类使用 Tabs，默认 underline、sm。value 与页面标识同步，通过 onValueChange 导航。每个 option 的 count 统计同一关键词下该分类的结果，保留 0。可用 countAppearance=pill。单一集合的状态过滤才选 RadioGroup segmented。
- 末端用 Cluster 组合当前数量、清空和有名称的 Input。存在有效关键词时显示 Button link 清空，搜索图标作为提示。以主题间距排布，不覆盖控件内部圆角。
- 宽容器同排，窄容器让操作换至下一行，必要时仅分类区横向滚动。页签和工具区底线不重复绘制，结果区不再重复页签标题或数量。

## 交互

默认按输入值去首尾空白后即时匹配，清空后恢复全部。切换类别保留还是清空关键词由路由和业务确定。要求保留时把状态提升到共同宿主或查询参数，避免页面重新挂载丢失。远程检索处理请求顺序、加载、失败和重试。明确要求提交后搜索时才增加搜索按钮，让回车和点击共用提交动作。

核验分类、数量、搜索、清空、键盘焦点、空匹配及直接访问目标 URL。SearchFrame 为应用层组合，不从组件包导入。
