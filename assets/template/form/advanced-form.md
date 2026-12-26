# 表单页／高级表单 Template

按 [Template 使用流程](../templates-selection.md#template-使用流程) 结合业务选用下列默认组合。Demo 标识 `advanced-form`，参考 `<ASSET_ROOT>/apps/demo/src/pro/pages/form/advanced-form.tsx`。业务工程沿用实际路由、权限与数据，不导入 Demo 私有模块。

执行 `node "$CLI" recipes advanced-form`。整页核对 `form-shell` 和 [advanced-form](../../module/form-detail-recipes.md#高级表单)，局部只核对需要的组合。

## 成员档案

优先用支持 layout="sheet" 的 PageFrame，表单放入面板正文。footer 的提交按钮用 form 关联原生表单，核对滚动时的可见性和回车提交。

用一份 [分组表单](../../pattern/form.md) 承载资料、教育经历、审批权限，共用提交状态。说明与字段在宽容器分栏，窄容器降列。

- 基础资料包含 [头像编辑](../../pattern/avatar-editor.md)、姓名、办公地、部门、角色、入职日、性别与职责。按权限展示字段，关联字段成对排列，职责独占一行。
- 教育经历用 DataTable，稳定行键区分重复记录。添加与编辑共用可校验的行草稿，保存后更新对应记录，取消不污染原值。操作使用 Button link 并核对删除权限。零条时保留添加入口。
- 权限区按审批人、工作区、空间权限和同步设置组合 Select、RadioGroup 与 Switch。可选范围由服务端授权决定。

使用 [长表单操作栏](../../pattern/form.md#长表单操作栏)。重置还原已保存版本，草稿允许部分填写，提交前检查未完成的行编辑。短屏须能滚动看到最后一项。
