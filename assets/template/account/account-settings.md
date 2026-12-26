# 个人页／个人设置 Template

按[用途和变体](../../variants.md)核对默认值与实际状态，局部筛选和页面分类分别选型。

按 [Template 使用流程](../templates-selection.md#template-使用流程) 结合业务选用下列默认组合。Demo 标识 `account-settings`，参考 `<ASSET_ROOT>/apps/demo/src/pro/pages/account/account-settings.tsx`。业务工程沿用实际路由、权限与数据，不导入 Demo 私有模块。

按[个人设置装配](../../module/account-result-recipes.md#个人设置)核对 `settings-shell` 和当前分区的装配规则。

## 个人设置

左侧分组导航，右侧当前面板，共用一层外框。窄屏允许导航换行或改为横向可达的选择区。注销入口与普通设置分开，确认后再执行，保留取消路径。

- 资料区使用 [表单](../../pattern/form.md) 和 [头像编辑](../../pattern/avatar-editor.md)，按身份信息、联系方式、偏好分组。只读字段显示原因。
- 安全和绑定调用 [设置项](../../module/list-module/body/account-notification-settings.md)。当前状态与修改操作分开，只有可直接生效的布尔设置用 Switch。
- 消息通知采用 [通知矩阵](../../module/table-module/table-module.md#通知矩阵)，同一类型的站内信与邮件独立控制。

页脚按 [长表单操作栏](../../pattern/form.md#长表单操作栏) 处理。左右区域共用底边、阴影与贯通分隔，正文独立滚动。区分立即保存的开关和显式提交的资料，撤销只恢复未提交字段。核验分组切换时草稿策略、不可修改项、资料恢复和窄屏滚动。
