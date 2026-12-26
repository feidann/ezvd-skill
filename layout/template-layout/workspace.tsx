import type { ComponentProps, ReactNode } from 'react';
import { Badge, Card, Checkbox, Grid, Metric } from '@easyv/theme-variables-react';
import { BusinessPage } from './regions';
import './workspace.css';

type Summary = Pick<ComponentProps<typeof Metric>, 'label' | 'value' | 'trends' | 'hint' | 'onActivate'> & { id: string };
type WorkspaceProps = Omit<ComponentProps<typeof BusinessPage>, 'children'> & {
  summary?: Summary[];
  primary?: ReactNode;
  aside?: ReactNode;
  children?: ReactNode;
};

export function WorkspacePage({ summary, primary, aside, children, ...frame }: WorkspaceProps) {
  const columns = ([1, 2, 3] as const)[(summary?.length ?? 0) - 1] ?? 4;
  return <BusinessPage {...frame}>
    <div className="ezvd-workspace">
      {!!summary?.length && <Grid columns={columns}>
        {summary.map(({ id, ...metric }) => <Metric key={id} {...metric} size="compact" animate trendPlacement="inline" />)}
      </Grid>}
      <WorkspaceColumns primary={primary} aside={aside} />
      {children}
    </div>
  </BusinessPage>;
}

export function WorkspaceColumns({ primary, aside }: Pick<WorkspaceProps, 'primary' | 'aside'>) {
  if (!primary || !aside) return <>{primary || aside || null}</>;
  return <div className="ezvd-workspace-main">{primary}{aside}</div>;
}

// Only for tasks that support changing completion state.
type Task = { id: string; date: string; title: string; detail: ReactNode; done: boolean; status: ReactNode };
export function PriorityQueue({ title, tasks, actions, onToggle, empty }: {
  title: string; tasks: Task[]; actions?: ReactNode;
  onToggle: (id: string) => void; empty: ReactNode;
}) {
  return <Card variant="compact" title={title} extra={actions}>
    {tasks.length ? <div className="ezvd-priority">
      {tasks.map(task => <article key={task.id} data-done={task.done}>
        <Checkbox checked={task.done} aria-label={task.title} onCheckedChange={() => onToggle(task.id)} />
        <time dateTime={task.date}>{Number(task.date.slice(5, 7))} 月<strong>{task.date.slice(8, 10)}</strong></time>
        <div><strong>{task.title}</strong> <Badge size="xs" variant={task.done ? 'success' : 'primary'}>{task.done ? '已完成' : task.status}</Badge>
          <div>{task.detail}</div></div>
      </article>)}
    </div> : empty}
  </Card>;
}
