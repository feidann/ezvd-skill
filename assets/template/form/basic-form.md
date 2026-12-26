# 表单页／基础表单 Template

按 [Template 使用流程](../templates-selection.md#template-使用流程) 结合业务选用下列默认组合。Demo 标识 `basic-form`，参考 `<ASSET_ROOT>/apps/demo/src/pro/pages/form/basic-form.tsx`。业务工程沿用实际路由、权限与数据，不导入 Demo 私有模块。

执行 `node "$CLI" recipes basic-form`。整页核对 `form-shell` 和 [basic-form](../../module/form-detail-recipes.md#基础表单)，局部只核对需要的组合。

## 新建协作任务

优先用支持 layout="sheet" 的 PageFrame，表单放入面板正文。footer 的提交按钮用 form 关联原生表单，核对滚动时的可见性和回车提交。

使用 [同页分组表单](../../pattern/form.md)。PageFrame 标题与简述下放一份表单，分组之间使用贯通分隔，组内说明和字段列对齐。

1. 任务内容包括必填标题、标签和描述。标签可输入、选常用项和删除，去重后计数。
2. 时间与优先级用两列 DatePicker 和 RadioGroup。校验日期次序，业务允许空日期时区分未设定与非法值。
3. 协作包含负责人、主管、范围与通知选项。负责人必填，主管可选。用 Select、RadioGroup 与 Switch 表达不同决策。
4. 附件支持点击选择和拖放，显示文件名和大小。删除用有名称的 Button ghost + icon-sm。文件大小、类型、上传结果以真实服务校验为准。

沿用 [长表单操作栏](../../pattern/form.md#长表单操作栏)。摘要按实际必填项、标签和附件派生。存草稿与提交分别验证，不把本地选择视为上传成功。
