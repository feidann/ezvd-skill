# 表单页／分步表单 Template

按 [Template 使用流程](../templates-selection.md#template-使用流程) 结合业务选用下列默认组合。Demo 标识 `step-form`，参考 `<ASSET_ROOT>/apps/demo/src/pro/pages/form/step-form.tsx`。业务工程沿用实际路由、权限与数据，不导入 Demo 私有模块。

执行 `node "$CLI" recipes step-form`。整页核对 `form-shell` 和 [step-form](../../module/form-detail-recipes.md#分步表单)，局部只核对需要的组合。

## 阶段与数据

需要依次完成且存在前后依赖的任务使用分步表单。根据业务流程生成阶段列表、顺序和每步进入条件。仅需切换并列内容时，按[任务与上下文](../../components-selection.md#任务与上下文)选型。

同一份[表单草稿](../../pattern/form.md)管理各阶段数据。宽容器左侧显示步骤，右侧显示当前内容与操作。窄容器将步骤移到上方。保留一份导航和当前阶段的一组操作。控件与校验由对应阶段的数据决定。

## 核对与完成

- 需要提交前核对时启用 review。回退编辑保留输入，依赖项变动后重新校验后续阶段。核对内容从当前草稿派生。
- 最后一个可提交阶段负责写入。等待期间防重复提交，失败留在当前阶段并允许重试。未设置核对阶段也要完成校验。
- 有独立完成态时启用 complete。保留步骤区，在正文可用区域居中展示 Result，解除录入限宽，移除保存栏，不另套卡片。没有完成态时按业务约定返回或刷新。

组件参数与可选操作见[分步表单装配](../../module/form-detail-recipes.md#分步表单)。验证阶段数量变化、回退后修改、提交失败和再次进入时的状态。
