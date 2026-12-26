# 结果页／失败页 Template

按 [Template 使用流程](../templates-selection.md#template-使用流程) 结合业务选用下列默认组合。Demo 标识 `result-fail`，参考 `<ASSET_ROOT>/apps/demo/src/pro/pages/result/result-fail.tsx`。业务工程沿用实际路由、权限与数据，不导入 Demo 私有模块。

按[结果页装配](../../module/account-result-recipes.md#结果页)核对 `result-fail`。

## 失败反馈

使用 status="danger"。说明失败原因和可恢复动作。可安全重试时提供重新提交，需改数据时优先返回修改并保留原值。超时先核实原请求，避免重复写入。没有明细时不加问题列表。

直接使用 [Result](../../procomponents-selection.md) 的 `variant="illustrated"`，由组件根据状态或错误码选择插画。title、description 负责文字，extra 承载 Button。内容在应用外壳剩余空间居中，短屏允许纵向滚动，按钮按需换行。默认不再套 Card、重复绘图或追加 Steps。

只在实际结果明确后渲染，处理加载与网络异常。验证文案与错误码一致、键盘操作、深浅主题、减少动态效果偏好、长标题和目标路由。目标版本不支持插画时保留原 Result 调用并报告差异。
