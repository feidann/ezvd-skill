import type { ComponentProps, ReactNode } from 'react';
import { Button, Card, Cluster, IconTile, PageFrame, Tabs } from '@easyv/theme-variables-react';
import './regions.css';

export function BusinessPage({ className, ...props }: ComponentProps<typeof PageFrame>) {
  return <PageFrame {...props} className={['ezvd-page', className].filter(Boolean).join(' ')} />;
}

type TabOptions = Pick<ComponentProps<typeof Tabs>, 'options' | 'value' | 'onValueChange' | 'aria-label'>;
type RegionProps = { children: ReactNode; 'aria-label'?: string };

export function RegionTabs(props: TabOptions) {
  return <div className="ezvd-tab-scroll">
    <Tabs {...props} appearance="underline" size="sm" countAppearance="text" style={{ paddingInline: 0 }} />
  </div>;
}

export function ListRegion({ header, children, ...props }: RegionProps & { header?: ReactNode }) {
  return <Card {...props} flush className="ezvd-region">
    <div className="ezvd-list-inner">
      {header}
      <div>{children}</div>
    </div>
  </Card>;
}

export function DetailRegion({ tabs, tools, children, ...props }: RegionProps & { tabs?: TabOptions; tools?: ReactNode }) {
  return <Card {...props} className="ezvd-region">
    {(tabs || tools != null) && <div className="ezvd-detail-bar">
      {tabs && <RegionTabs {...tabs} />}
      {tools}
    </div>}
    <div className="ezvd-detail-content">{children}</div>
  </Card>;
}

export function SearchHeader({ tabs, tools }: { tabs: TabOptions; tools?: ReactNode }) {
  return <div className="ezvd-search-bar">
    <div className="ezvd-tab-scroll">
      <Tabs {...tabs} appearance="underline" size="sm" countAppearance="pill"
        style={{ paddingInline: 0, borderBottom: 0 }} />
    </div>
    {tools != null && <div className="ezvd-search-tools">{tools}</div>}
  </div>;
}

// Keep a short list of frequent actions at its intrinsic width, even on wide pages.
export function ShortcutList({ label, items, onOpen }: {
  label: string;
  items: readonly { id: string; label: string; icon: ReactNode }[];
  onOpen: (id: string) => void;
}) {
  return <nav className="ezvd-shortcuts" aria-label={label}>
    {items.map(item => <Button key={item.id} variant="ghost" onClick={() => onOpen(item.id)}>
      {/* App marks need their intrinsic width. Button.leadingIcon reserves only a glyph-sized slot. */}
      <span className="ezvd-shortcut-content">
        <span aria-hidden="true">{item.icon}</span>
        <span>{item.label}</span>
      </span>
    </Button>)}
  </nav>;
}

export function RecordCopy({ title, summary }: { title: ReactNode; summary?: ReactNode }) {
  return <div className="ezvd-notice-copy">
    <strong>{title}</strong>
    {summary != null && summary !== '' && <div>{summary}</div>}
  </div>;
}

export function NoticeContent({ icon, title, summary, unread }: {
  icon: ReactNode; title: ReactNode; summary: ReactNode; unread: boolean;
}) {
  return <>
    <IconTile size="lg" tone={unread ? 'primary' : 'neutral'}>{icon}</IconTile>
    <RecordCopy title={title} summary={summary} />
  </>;
}

// Use the same vertical budget for different controls in a row of peer cards.
export function PanelTools({ children }: { children: ReactNode }) {
  return <div className="ezvd-card-tools">{children}</div>;
}

export function TableRegion({ scope, label, filters, tools, children }: {
  scope: 'page' | 'section';
  label: string;
  filters?: ReactNode;
  tools?: ReactNode;
  children: ReactNode;
}) {
  const hasFilters = filters != null && filters !== false;
  const hasTools = tools != null && tools !== false;
  const hasStart = scope === 'section' || hasFilters;
  return <Card variant="compact" className="ezvd-records" aria-label={label}>
    {(hasStart || hasTools) && (
      <div className="ezvd-records-bar">
        {hasStart && (
          <Cluster gap="sm" className="ezvd-records-filters">
            {scope === 'section' && <h2>{label}</h2>}
            {filters}
          </Cluster>
        )}
        {hasTools && <Cluster gap="xs" className="ezvd-records-tools">{tools}</Cluster>}
      </div>
    )}
    {children}
  </Card>;
}
