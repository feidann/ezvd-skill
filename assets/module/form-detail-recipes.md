# 表单与详情页装配

用 [CLI](../asset-resolution.md#业务装配) 先查路由，再检查本次启用的 key。[共用布局与详情插槽](form-detail-recipes.json)、[三种表单](recipes.json)和[审批侧栏](timeline-recipes.md)均随 Skill 提供。业务 key 用于选型，应用只从目标版本公开入口导入 `plan` 或时间线检查结果中的组件。

| 路由 | 页面与摘要 | 主体 |
|---|---|---|
| [basic-form](../template/form/basic-form.md) | form-shell | basic-form，分组字段、标签和附件 |
| [step-form](../template/form/step-form.md) | form-shell | step-form，填写、核对、提交和完成 |
| [advanced-form](../template/form/advanced-form.md) | form-shell | advanced-form，头像、档案、可编辑明细和权限 |
| [profile-basic](../template/detail/profile-basic.md) | detail-header、resource-summary | detail-tabs 内按需展示 resource-ledger、detail-info、evidence-files，侧栏 approval-flow |
| [profile-advanced](../template/detail/profile-advanced.md) | detail-header、subscription-plan、quota-usage | detail-tabs 内按需展示 detail-info、audit-log，侧栏 approval-flow |

## 表单

`form-shell` 只提供一层 PageFrame、分区和操作栏位置。同页分组表单核对目标版本后使用 layout="sheet"，原生表单放 children，摘要与按钮放 footer，提交按钮用 form 绑定其 id。旧包不支持 sheet 时用应用层单面板组合。具体按钮由所选表单提供。按[长表单操作栏](../pattern/form.md#长表单操作栏)把可滚动正文与底栏放在同一个容器内。分步时操作栏只属于当前内容区，完成后移除。不要把 Demo 的 FormSection 当成组件包导出。

- 分组表单宽屏参考说明列 180–240px，字段列最多 640px。字段对用两列 Grid，编辑三项的行草稿用三列，正文、长文本、上传和表格占整行。窄屏先收为单列，分隔线贯通外框。使用主题间距，只有页面已处理断点时才关闭 Grid 自适应。
- FieldLabel 关联控件 id，组合控件提供可访问名称。FieldDescription 说明约束，Field.invalid 与 FieldError 同步，提交失败定位首个错误并保留输入。用 `--slot controls=Input,Select` 等按实际字段缩减控件。Input 取事件值，Select、日期时间与单选用 onValueChange，Switch、Checkbox 用 onCheckedChange。按实际签名处理空值。
- 原生表单只保留一个提交动作，其余按钮用 `type="button"`。正在提交时防重复，保存草稿与正式提交分别验证。只有服务端确认后才更新保存基线。

### 基础表单

`basic-form` 按任务内容、日期和优先级、协作、附件分组。必填摘要由实际必填字段派生。推荐标签和手动输入共用去空白与去重逻辑，中文输入法正在组词时忽略回车。移除标签不触发表单提交。标签输入可用原生输入承载，展示使用 Tag。`--omit tags` 同时移除输入与推荐区。

点击和拖放复用文件校验。一个可聚焦的选择入口触发原生文件输入，移除按钮名称包含文件名。文件选择、上传中、成功和失败分别保存，提交时仅传服务确认的文件标识。取消或重选应允许再次选择同一文件。`--omit attachments` 去掉整组，`--omit removeFile` 仅隐藏删除及其提示。

### 分步表单

按[分步表单模板](../template/form/step-form.md)确定阶段和布局。`Steps.items` 与正文使用同一份阶段列表，current 从 0 开始，onStepBack 只允许返回已完成的步骤。使用 `--slot controls=Input,Select` 等组合指定当前业务所需控件。

核对用 `InfoList variant="divided" valueWeight="regular"`。枚举值显示可读名称，多值需标签时启用 tags。完成后停止回跳。restart 重新初始化草稿，share 绑定有效分享目标，两者独立于完成内容，只有允许对应操作时才启用。用 `--include review,back,complete` 选择带核对和返回的流程，按需增减可选插槽。

### 高级表单

`advanced-form` 用[头像编辑区](../pattern/avatar-editor.md)预览，取消或校验失败保留旧图。使用对象 URL 时在替换和卸载后释放。`--omit avatar` 连带省略上传入口、图片与回退。

教育经历用 DataTable，以稳定 id 更新原记录。表下编辑区共用添加和编辑，不嵌套第二个 form。取消只丢弃本行草稿。删除当前编辑行后关闭编辑区。年份未知时保留缺失，禁止自动补当前年份。未保存行应在全表提交前明确保存或取消。只读表省略 `edit,delete,add,editor`，不需要明细时 `--omit records`。

审批人和工作区用 Select。空间权限用 RadioGroup 配动态说明，同步选项用 Switch。工作区变更后重新取授权范围并清掉失效选择，禁止在空值时自动授予最高权限。重置还原已保存数据，同时清理行草稿和临时预览。

## 详情页

`detail-header` 在唯一 PageFrame 中提供单号、状态、说明与允许的操作。复制和导出成功后再提示，不能复制用户无权查看的原值。只读时 `--omit decision`，导出和复制独立按权限省略。审批中防重复，成功后从同一业务版本刷新页头、进度、时间线与日志。批准和实际开通可处于不同阶段，不在业务页提供 Demo 的状态重置。

`detail-tabs` 用一个 Card 和受控 Tabs。只显示授权分区，当前分区失效时回到首个可用项，仅一个分区用 `--omit tabs`。切换主栏不重置侧栏。`detail-info` 按标题分组用 InfoList divided，人员可用 Avatar，标签用 Tag，复制入口单独命名。保留零值，布尔值转换为业务文字。合规摘要只显示真实校验时间、说明和结果，无校验数据时省略 compliance。

[审批流转](timeline-recipes.md) 使用 `approval-flow`。按数据选择申请人或当前复核人及 SLA。无审批时省略整栏。宽屏主侧布局参考 `minmax(0, 1.9fr) minmax(300px, 1fr)`，区域间距 `--ui-space-4`，上沿对齐。容器不足时主栏在前，侧栏在后。宽表只在表格区域横向滚动。

### 基础详情

- `resource-summary` 用独立紧凑 Metric 展示申请额、资源数量与种类、耗时及进度。审批金额未确认时不能将申请额标作实批额。
- `resource-ledger` 的 Tabs.count 为明细行数，数量为各行 count 之和，类别数按 category 去重。按服务端金额原值汇总，不解析带币种、千分位的显示文字。后端分页时用全集统计。
- 单据信息按申请主体、计费、用途等组织。`evidence-files` 的附件表独立展示名称、类型、大小、时间与授权预览。空集合在当前面板显示一次 Empty。表单上传入口无需出现在只读详情。

### 高级详情

- `subscription-plan` 用 Card 与 plain Metric 展示价格及周期。新建的左右键值条款默认 InfoList，复用 Demo 或已有上下三列短信息时指定 `--slot terms=DescList`。DescList 继续冻结兼容。
- `quota-usage` 与订阅方案等宽并排，统一标题和正文起点。用真实用量与上限计算占比，文字保留单位，进度轨道最多显示 100%，超额另用文字标明。无上限、上限为 0 时不绘制比例。回执只在有真实目标时提供。窄屏堆叠，不写死卡高。
- 签约、交付与合规用 detail-info。`audit-log` 使用只读 DataTable，按事件 id 区分同一人员的多次操作，结果用 Badge。审批日志和审批节点分别呈现，避免把日志条数当作审批进度。

## 数据核对

按 [CLI 使用说明](../asset-resolution.md#业务装配) 设置 CLI 后，执行 `node "$CLI" recipe <key> . --data <本地文件>`。下表是最小脱敏样例。校验面向这些样例字段，业务项目可以另有数据模型。不会上传文件、验证服务权限或提交表单。

| key | JSON | dataCheck |
|---|---|---|
| basic-form | `{"start":"2026-12-10","end":"2026-12-12","tags":["设计"],"files":[{"id":"f1"}]}` | 检查有效日期、先后次序、重复标签与附件 id。日期不完整时 rangeComplete 为 false |
| step-form | `{"items":[{"title":"填写"},{"title":"确认"}],"current":1}` | 检查非空步骤、标题和索引边界 |
| advanced-form | `[{"id":"e1","degree":"专业","institution":"院校","year":"2024"}]` | 教育经历行键、必填文本、可选的四位年份 |
| resource-ledger | `[{"id":"r1","category":"存储","count":2,"amount":1200}]` | 返回行数 count、总数量 quantity、类别数 categories 和合计 amount。按同币种同单位传整数行金额，有小数时先转换到最小货币单位 |
| quota-usage | `[{"label":"并发","used":725,"limit":1000}]` | 按输入顺序返回 percent 与 exceeded。limit 为 null 表示无上限，0 表示零配额 |
