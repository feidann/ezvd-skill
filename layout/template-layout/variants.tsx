import type { ComponentProps, ReactNode } from 'react';
import { AvatarGroup, AvatarGroupCount, Tooltip, Card, CardFooter, Tabs, Select, Timeline, Empty, Avatar, AvatarFallback, AvatarImage, Badge, Button, IconTile, RadioGroup } from '@easyv/theme-variables-react';
import { StarCircleOutlined, StarFilled } from '@easyv/react-icons';
import './variants.css';

const tones = ['info', 'success', 'purple', 'warning', 'danger', 'cyan'] as const;
export function identityTone(key: string) {
  let hash = 0;
  for (const ch of key.trim()) hash = (31 * hash + ch.charCodeAt(0)) >>> 0;
  return tones[hash % tones.length];
}

export function PersonAvatar({ name, identity, src, stacked, size = 'mini' }: {
  name: string; stacked?: boolean; identity?: string; src?: string; size?: ComponentProps<typeof Avatar>['size'];
}) {
  const text = name.trim();
  const initials = /^[a-z]/i.test(text)
    ? (text.includes(' ') ? text.split(/\s+/).slice(0, 2).map(word => word[0]).join('') : text.slice(0, 2)).toUpperCase()
    : Array.from(text)[0] || '?';
  const avatar = <Avatar className={stacked ? "ezvd-member" : undefined} tabIndex={stacked ? 0 : undefined} aria-label={text} size={size} tone={identityTone(identity?.trim() || text)}>
    {src && <AvatarImage src={src} alt={text} />}
    <AvatarFallback>{initials}</AvatarFallback>
  </Avatar>;
  return stacked ? <Tooltip content={text} side="top" delayDuration={120}>{avatar}</Tooltip> : avatar;
}

export function MemberStack({ people, limit = 6 }: {
  people: readonly { id: string; name: string; src?: string; identity?: string }[]; limit?: number;
}) {
  if (!people.length) return null;
  return <AvatarGroup size="mini" className="ezvd-members">
    {people.slice(0, limit).map(({ id, ...person }) => <PersonAvatar key={id} {...person} stacked />)}
    {people.length > limit && <AvatarGroupCount>+{people.length - limit}</AvatarGroupCount>}
  </AvatarGroup>;
}

export function DayTimeline({ events, label, empty }: {
  events: readonly { id: string; time: string; title: string; description?: string }[];
  label: string; empty: string;
}) {
  const times = new Map<string, typeof events[number][]>();
  for (const event of events) {
    if (!times.has(event.time)) times.set(event.time, []);
    times.get(event.time)!.push(event);
  }
  const groups = [...times].sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([time, rows]) => ({ id: time, label: time,
      items: rows.map(({ id, title, description }) => ({ id, title, description })) }));
  return groups.length ? <Timeline aria-label={label} variant="grouped" groups={groups} /> : <Empty>{empty}</Empty>;
}

export function HeaderNotice({ count, icon, onOpen }: { count: number; icon: ReactNode; onOpen: () => void }) {
  return <span className="ezvd-bell">
    <Button variant="ghost" size="icon-lg" aria-label={count > 0 ? '查看消息，未读 ' + count + ' 条' : '查看消息'} onClick={onOpen}>
      {icon}
    </Button>
    {count > 0 && <span aria-hidden="true">{count > 99 ? '99+' : count}</span>}
  </span>;
}

export function NavCount({ value }: { value: number }) {
  return value > 0 ? <Badge variant="primary" appearance="soft" size="xs">{value}</Badge> : null;
}

export function CardFilter({ label, values, value, onChange }: {
  label: string; values: readonly string[]; value: string; onChange: (value: string) => void;
}) {
  return <RadioGroup aria-label={label} appearance="segmented" size="mini"
    options={values.map(item => ({ value: item, label: item }))} value={value} onValueChange={next => { if (next != null) onChange(next); }} />;
}

export function AppMark({ tone, children, size = 'lg' }: {
  tone: NonNullable<ComponentProps<typeof IconTile>['tone']>; children: ReactNode; size?: ComponentProps<typeof IconTile>['size'];
}) {
  return <IconTile appearance="gradient" tone={tone} size={size}>{children}</IconTile>;
}

export function FavoriteButton({ selected, onChange }: { selected: boolean; onChange: (selected: boolean) => void }) {
  return <Button variant="ghost" size="icon-sm" aria-label="收藏" aria-pressed={selected}
    title={selected ? '取消收藏' : '收藏'} onClick={() => onChange(!selected)}>
    {selected ? <StarFilled style={{ color: 'var(--ui-color-warning)' }} /> : <StarCircleOutlined />}
  </Button>;
}

export function SettingsFooter({ status, children }: { status: ReactNode; children: ReactNode }) {
  return <footer className="ezvd-settings-footer"><span aria-live="polite">{status}</span><div>{children}</div></footer>;
}



type SwitchBinding = ComponentProps<typeof CardFilter>;
type PanelControl =
  | { slot: 'filter'; component: 'RadioGroup' | 'Select'; bind: SwitchBinding }
  | { slot: 'panels'; component: 'Tabs'; bind: SwitchBinding };

export function CollectionPanel({ title, control, more, children }: {
  title: string; control?: PanelControl; more?: { label: string; onClick: () => void }; children: ReactNode;
}) {
  const bind = control?.bind;
  const props = bind && { 'aria-label': bind.label, value: bind.value, onValueChange: bind.onChange,
    options: bind.values.map(value => ({ value, label: value })) };
  const selection = bind && props && bind.values.length > 1 && (
    control?.slot === 'panels' ? <Tabs {...props} size="sm" appearance="text" /> :
    control?.component === 'Select' ? <Select {...props} size="sm" /> : <CardFilter {...bind} />
  );
  const link = more && <Button variant="link" onClick={more.onClick}>{more.label}</Button>;
  return <Card variant="compact" title={title} extra={selection && link
    ? <div className="ezvd-panel-tools">{selection}{link}</div> : selection || link}>{children}</Card>;
}

export function ApplicationTile({ title, description, mark, status, favorite, openAction }: {
  title: string; description: ReactNode; mark: ComponentProps<typeof AppMark>;
  status?: { label: string; variant: ComponentProps<typeof Badge>['variant'] };
  favorite?: ComponentProps<typeof FavoriteButton>; openAction?: () => void;
}) {
  return <Card layout="summary" icon={<AppMark {...mark} />} title={title} description={description}
    extra={status && <Badge size="xs" variant={status.variant}>{status.label}</Badge>}>
    {(openAction || favorite) && <CardFooter>
      {openAction && <Button variant="secondary" onClick={openAction}>打开</Button>}
      {favorite && <FavoriteButton {...favorite} />}
    </CardFooter>}
  </Card>;
}
