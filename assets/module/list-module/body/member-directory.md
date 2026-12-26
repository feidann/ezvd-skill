# 成员名录

按 [member-directory](../../list-recipes.md#标准列表) 组合邀请、在线统计和筛选。与页头同用时只保留一个 PageFrame。

在 [List Module](../list-module.md) 中先按“人”识别记录。若核心任务是跨列比较、排序或批量编辑，转用 [Table Module](../../table-module/table-module.md)。

- 默认以 Card flush 包裹 [搜索与筛选](../../../pattern/list-toolbar.md) 和成员行。身份区用 Avatar、AvatarImage 和 AvatarFallback，姓名优先，邮箱作为辅助信息。在线状态独立用 AvatarBadge，未知时不猜测。
- 角色、部门 Tag、最近活跃时间、加入状态 Badge 与操作按权限启用。待邀请和离线是不同状态。仅在实际邀请或复制成功后反馈，处理中防重复。
- 成员 id 作为行标识。窄屏优先保留身份和操作，辅助信息可换行。筛选空集合用 Empty，长邮箱可断行，键盘可达每个操作。
