# 详情页／基础详情页 Template

按 [Template 使用流程](../templates-selection.md#template-使用流程) 结合业务选用下列默认组合。Demo 标识 `profile-basic`，参考 `<ASSET_ROOT>/apps/demo/src/pro/pages/detail/profile-basic.tsx`。业务工程沿用实际路由、权限与数据，不导入 Demo 私有模块。

执行 `node "$CLI" recipes profile-basic`。共用 [detail-header、detail-tabs 和 detail-info](../../module/form-detail-recipes.md#详情页)，按需选取[resource-summary、resource-ledger 和 evidence-files](../../module/form-detail-recipes.md#基础详情)。

## 资源审批单

- PageFrame 标题组合单号与 Badge，说明给出时间、所属项目等信息。复制按钮提供明确名称，确认写入剪贴板后才提示成功。
- 页头下采用 [指标卡组合](../../pattern/metric-card-group.md)，只展示可核对的概要。详情使用 [卡片](../../module/card-based-module/card-based-module.md) 与侧栏组合。
- 主栏 Tabs 分为资源明细、单据信息、立项附件。明细和附件采用 [DataTable](../../module/table-module/table-module.md)，区分页签行数、资源总数量与类别数。单据信息按组使用 InfoList。附件为空显示区域 Empty，有下载权限和地址时才提供下载。
- 审批下方可显示申请人头像、所属团队和授权查看的联系方式。退款、退货等非审批任务可改用申请信息、用户信息和商品表，无需推断流程。

## 审批侧栏与交互

调用 [approval-flow](../../module/timeline-recipes.md)。只读节点以实际审批状态为准，切换主栏 Tabs 不重置流程。没有审批的详情省略整块，主栏占用可用宽度。通过、驳回仅在允许操作的状态展示。按业务校验驳回理由，提交中防重复，服务确认后刷新状态、进度和日志。演示中的本地状态不能作为提交依据。

按 [页面布局](../../../layout/template-layout/layout.md) 让主栏和侧栏顶部对齐，容量不足按主栏、审批顺序堆叠。长编号可换行，宽表只在表内横向滚动。验证待处理、通过、驳回、无权限、空集合与加载错误。
