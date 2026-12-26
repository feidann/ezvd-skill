# 头像编辑区 Pattern 规范

个人资料与员工表单共用紧凑编辑行。容器 flex 居中并允许换行，gap 和 padding 取 space-3，背景 fill-subtle、圆角 control-lg、内描边 border-subtle。
起始侧 Avatar size="lg" 组合 AvatarImage 与 AvatarFallback。中部自适应列放“头像”及格式、大小说明。末侧 Cluster gap="2xs" 放 secondary sm 上传和 ghost sm 移除，无图禁用移除。
隐藏文件输入由按钮触发。按说明验证类型和大小，取消或无效选择保留原图，清空输入以支持重选。保存前只改草稿，撤销时恢复原图。
