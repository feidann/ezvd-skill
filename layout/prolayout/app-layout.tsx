import { Fragment, useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { Button, Input, Sidebar, SidebarBrand, SidebarSeparator, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarContent, SidebarMenu } from '@easyv/theme-variables-react';
import { MenuCircleOutlined, RightOutlined, SearchCircleOutlined } from '@easyv/react-icons';
// Keep the uploader and its endpoint out of the production bundle.
const ThemeTools = process.env.NODE_ENV === 'development'
  ? (require('../theme/ThemeTools') as typeof import('../theme/ThemeTools')).ThemeTools
  : null;

/** App composition, not an export from the external component package. Mount inside UiTheme. */
export function AppLayout({ brandName, logo, collapsedLogo, collapsed, onCollapsedChange, menuItems, menuGroups, breadcrumb, trail, search, headerActions, children }: {
  brandName: string;
  logo: ReactNode;
  collapsedLogo?: ReactNode;
  collapsed: boolean;
  onCollapsedChange: (value: boolean) => void;
  menuItems?: ReactNode;
  menuGroups?: readonly { id: string; label: string; items: ReactNode }[];
  breadcrumb?: ReactNode;
  trail?: readonly string[];
  search?: { value: string; placeholder?: string; onChange: (value: string) => void; onSearch: (value: string) => void };
  headerActions?: ReactNode;
  children: ReactNode;
}) {
  const sidebarId = useId();
  const header = useRef<HTMLElement>(null);
  const location = useRef<HTMLDivElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const measure = () => {
      if (!header.current || !location.current || !actions.current) return;
      header.current.dataset.wrapped = String(actions.current.offsetTop > location.current.offsetTop + location.current.offsetHeight / 2);
    };
    const observer = new ResizeObserver(measure);
    [header.current, location.current, actions.current].forEach(el => { if (el) observer.observe(el); });
    measure();
    return () => observer.disconnect();
  }, []);
  return <div className="ezvd-app">
    <Sidebar appearance="subtle" iconSize="inherit" id={sidebarId} label="主导航" collapsed={collapsed} onCollapsedChange={onCollapsedChange}>
      <SidebarHeader>
        <SidebarBrand logo={logo} collapsedLogo={collapsedLogo}>{brandName}</SidebarBrand>
      </SidebarHeader>
      <SidebarContent className="ezvd-app__nav">
        {menuGroups?.length ? menuGroups.map((group, index) => (
          <Fragment key={group.id}>
            {index > 0 && <SidebarSeparator />}
            <SidebarGroup>
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarMenu aria-label={group.label}>{group.items}</SidebarMenu>
            </SidebarGroup>
          </Fragment>
        )) : <SidebarMenu aria-label="页面">{menuItems}</SidebarMenu>}
      </SidebarContent>
    </Sidebar>
    <div className="ezvd-app__frame">
      <header className="ezvd-app__header" ref={header}>
        <div className="ezvd-app__location" ref={location}>
          <Button variant="ghost" size="icon-sm" aria-label={collapsed ? '展开侧栏' : '收起侧栏'}
            aria-expanded={!collapsed} aria-controls={sidebarId} onClick={() => onCollapsedChange(!collapsed)}><MenuCircleOutlined /></Button>
          <nav className="ezvd-app__breadcrumb" aria-label="当前位置">
            {breadcrumb ?? trail?.map((label, index) => (
              <Fragment key={index}>
                {index > 0 && <RightOutlined className="ezvd-app__separator" aria-hidden="true" />}
                {index === trail.length - 1 ? <strong aria-current="page">{label}</strong> : <span>{label}</span>}
              </Fragment>
            ))}
          </nav>
        </div>
        <div className="ezvd-app__actions" ref={actions}>
          {search && <div className="ezvd-app__search">
            <Input inheritFontSize size="sm" aria-label="全局搜索" leadingIcon={<SearchCircleOutlined />}
              placeholder={search.placeholder ?? '搜索'} value={search.value}
              onChange={event => search.onChange(event.currentTarget.value)}
              onKeyDown={event => {
                if (event.key === 'Enter' && !event.nativeEvent.isComposing) search.onSearch(event.currentTarget.value);
              }} />
          </div>}
          {ThemeTools && <ThemeTools />}
          {headerActions}
        </div>
      </header>
      <div className="ezvd-app__content">{children}</div>
    </div>
  </div>;
}
