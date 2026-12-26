# 详情页／高级详情页 Template

按 [Template 使用流程](../templates-selection.md#template-使用流程) 结合业务选用下列默认组合。Demo 标识 `profile-advanced`，参考 `<ASSET_ROOT>/apps/demo/src/pro/pages/detail/profile-advanced.tsx`。业务工程沿用实际路由、权限与数据，不导入 Demo 私有模块。

执行 `node "$CLI" recipes profile-advanced`。共用 [detail-header、detail-tabs 和 detail-info](../../module/form-detail-recipes.md#详情页)，按需选取[subscription-plan、quota-usage 和 audit-log](../../module/form-detail-recipes.md#高级详情)。

## 订阅交付单

- PageFrame 展示订单号、状态 Badge、合同编号和服务周期，extra 按权限提供导出和审批。导出范围与实际数据一致。
- 头部并排两个 [卡片](../../module/card-based-module/card-based-module.md)。订阅方案用 Metric plain 展示年度金额与单位，付款方式、续费日期和发票类型沿用 Demo 的三列布局时使用 `--slot terms=DescList`。新建左右键值布局用默认 InfoList。配额区按资源展示已用量、上限及 Progress ticks。无上限时保留文字，不算伪百分比。
- 两卡统一标题行与正文起始位置，利用短属性行平衡下沿。长文、窄屏优先自然换行或上下堆叠，不写死卡高。
- 主栏 Tabs 默认签约与合规，按业务提供合规摘要、签约信息和交付能力，用 InfoList divided 排列左右键值。操作日志用 [DataTable](../../module/table-module/table-module.md)，显示操作、人员、时间和结果。
- 审批下方按需显示当前复核人、部门和 SLA。SLA 是业务信息，不用演示时间推算真实超时。

## 审批侧栏与交互

调用 [approval-flow](../../module/timeline-recipes.md)。只读节点以实际审批状态为准，切换主栏 Tabs 不重置流程。没有审批的详情省略整块，主栏占用可用宽度。通过、驳回仅在允许操作的状态展示。按业务校验驳回理由，提交中防重复，服务确认后刷新状态、进度和日志。演示中的本地状态不能作为提交依据。

按 [页面布局](../../../layout/template-layout/layout.md) 让主栏和侧栏顶部对齐，容量不足按主栏、审批顺序堆叠。长编号可换行，宽表只在表内横向滚动。验证待处理、通过、驳回、无权限、空集合与加载错误。
