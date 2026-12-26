# 列表页／卡片列表 Template

按 [Template 使用流程](../templates-selection.md#template-使用流程) 结合业务选用下列默认组合。Demo 标识 `card-list`，参考 `<ASSET_ROOT>/apps/demo/src/pro/pages/list/card-list/index.tsx`。业务工程沿用实际路由、权限与数据，不导入 Demo 私有模块。

## 图片模板集合

执行 `node "$CLI" recipes card-list`。外层 [template-gallery](../../module/list-recipes.md#卡片列表) 管理集合，每个模板单独调用 `image-card`。

- PageFrame.extra 的「新建模板」打开无页签 Dialog 表单。本例名称去空格后必填，分类、描述与启用状态按需配置。成功后插入首位，当前筛选不包含新记录时切至全部。通用提交行为见[卡片列表装配](../../module/list-recipes.md#卡片列表)。RadioGroup segmented 按全部、已启用和已停用筛选，计数随数据变化。业务需要 [首格创建](../../pattern/add-card-entry.md) 时替换页头按钮。
- 使用 [图片卡配方](../../module/card-recipes.md)。封面由业务提供，优先内联 SVG 或项目素材。标题、分类、描述、协作者与更新日期按需出现，Switch 独立控制启停，预览有独立 Button。
- 以容器宽度决定列数。卡片对齐页脚，不固定卡片高度导致长描述截断。无匹配显示 Empty，保留筛选入口。
- 验证切换导致条目离开当前分类时计数、键盘焦点与空态。写入失败恢复旧状态。预览必须有可用目标。
