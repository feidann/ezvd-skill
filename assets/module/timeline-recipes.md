# 时间线的两种业务装配

同一条业务链可能同时有待办、操作历史和审批节点。先看用户要回答哪个问题，再选择 [插槽配置](timeline-recipes.json)。这两份组合分别归入已有的列表型和卡片型模块。不要导入名为 TeamActivityCard 或 ApprovalSideCard 的公共组件。

## 插槽约定

- `container` 提供外框。title、description、extra 对应 Card 公开属性。body、owner、empty 表示装配位置，按顺序放在 children 内，不能原样展开成组件参数。
- `fixed` 指定启用时所用组件与属性。非空时使用 body，空集合切到 empty。请求未完成、失败或字段缺失不能当成空集合。
- `choice` 由 AI 在 allowed 中按业务选取，multiple 允许组合。仅查询实际选中的附加组件。无负责人就省略该区域和分隔线。
- `content` 由页面提供文字或业务数据。没有可选内容就移除对应空位。计数等派生信息从同一数据源计算。
- data 是 Timeline 的数组属性名，type 是元素类型名。不要给同一时间线混传 groups、items 和 TimelineItem 子项。未分组的头像记录仍使用 [普通动态列表](list-module/body/activity-record.md)。

## 单日待办与日程

日期筛选放在卡头，按所选日期和业务时区取得当日记录。复用 [DayTimeline](../../layout/template-layout/variants.tsx)，传 label、empty 和 events，每条包含稳定 id、同一天的 HH:mm、title 和可选 description，时间字段名为 time。它沿用下方 team-activity 的 grouped 结构，把同一时间的事件合并成一个分组，按时间升序展示。核对首末节点、组间连线、同一时刻多条记录和切日空态。不要把时间塞入 TimelineItem.media 代替时间节点。需要逐条办结的任务另选队列。审批详情用下方 approval-flow。

## team-activity · 发生了什么

按日期分组时，业务有摘要就传 description，与时间成行。没有摘要时保留真实时间，避免补造说明。审批场景同时验收单行、长说明和末节点，连线与相邻节点两端留白应相等。

对应 Demo 的 dashboard/workspace/index.tsx / TeamActivityCard。标题为团队动态，可带时间范围，总数取所有事件之和。按业务时区分组，保持业务顺序和稳定 id，过滤空分组。active 标记当前组，highlighted 只表示真正需要强调的事件。有可用目标才传 onClick。限高卡片只滚动主体，不另画连接线。

```tsx
import { Card, Empty, Timeline, type TimelineGroup } from '@easyv/theme-variables-react';

function TeamActivity({ groups }: { groups: readonly TimelineGroup[] }) {
  const visible = groups.filter(group => group.items.length > 0);
  const total = visible.reduce((sum, group) => sum + group.items.length, 0);
  return (
    <Card variant="compact" title="团队动态" extra={total + ' 条'}>
      {total > 0
        ? <Timeline variant="grouped" groups={visible} aria-label="团队动态记录" />
        : <Empty>暂无动态</Empty>}
    </Card>
  );
}
```

## approval-flow · 谁处理到哪一步

对应 detail/shared.tsx / ApprovalSideCard。标题为审批流转，业务明确进度口径时显示 Badge。节点以服务返回的 state 为准，区分 done、current、pending、danger。驳回后不能按数组下标把后续节点标为已完成。申请人、当前复核人和 SLA 均按权限显示。步骤录入或可回退流程使用 Steps。

```tsx
import { Badge, Card, Empty, Timeline, type ApprovalTimelineItem } from '@easyv/theme-variables-react';

function ApprovalFlow({ items, progress }: {
  items: readonly ApprovalTimelineItem[];
  progress?: string;
}) {
  return (
    <Card title="审批流转" extra={progress ? <Badge size="xs">{progress}</Badge> : null}>
      {items.length > 0
        ? <Timeline variant="approval" items={items} aria-label="审批流转" />
        : <Empty>暂无审批记录</Empty>}
    </Card>
  );
}
```

两例只接收已完成加载的业务数据。核对空集合、长标题、分组边界、键盘操作、驳回状态、侧栏收起和主题切换。旧包缺少目标变体时保留已有实现并报告具体差异，避免自动升级或手写替代。
