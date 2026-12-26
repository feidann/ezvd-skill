import { Children, Fragment, forwardRef, isValidElement } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Card } from '@easyv/theme-variables-react';
import './layout.css';

export type RegionName = 'header' | 'body' | 'metadata' | 'footer';
export interface CardModuleLayoutProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** Card's title content; pass text or inline content, not another heading. */
  header?: ReactNode;
  /** Card's public extra slot: status or a local action. */
  headerExtra?: ReactNode;
  body?: ReactNode;
  metadata?: ReactNode;
  footer?: ReactNode;
  /** @deprecated Unsupported by the audited three-card specification; ignored. */
  strategy?: 'stack' | 'main-aside';
  /** @deprecated Read spacing from the installed theme instead; ignored. */
  density?: 'compact' | 'regular' | 'spacious';
  /** @deprecated Height is determined by the parent layout; ignored. */
  heightMode?: 'content' | 'fill';
  /** @deprecated No body-only scrolling rule was established; ignored. */
  overflowMode?: 'grow' | 'body-scroll';
  /** @deprecated Not enabled in the three audited samples; ignored. */
  bodyInset?: 'inset' | 'flush';
  /** @deprecated A visible Footer always owns the only divider; ignored. */
  dividers?: readonly RegionName[];
}
function hasContent(node: ReactNode): boolean {
  return Children.toArray(node).some(child => {
    if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) return hasContent(child.props.children);
    return typeof child === 'string' ? child.trim().length > 0 : true;
  });
}
/** Implements layout.md. Reuses public asset Card after checking its styles against the MD. */
export const CardModuleLayout = forwardRef<HTMLElement, CardModuleLayoutProps>(function CardModuleLayout({
  header, headerExtra, body, metadata, footer, className,
  strategy: _strategy, density: _density, heightMode: _height, overflowMode: _overflow,
  bodyInset: _inset, dividers: _dividers, ...rest
}, ref) {
  const present = { header: hasContent(header), extra: hasContent(headerExtra), body: hasContent(body), metadata: hasContent(metadata), footer: hasContent(footer) };
  if (!Object.values(present).some(Boolean)) return null;
  return <Card {...rest} ref={ref} className={['cbm', className].filter(Boolean).join(' ')}
    title={present.header ? header : undefined} extra={present.extra ? headerExtra : undefined}>
    <div className="cbm__content-group">
      {present.body && <div className="cbm__region" data-region="body">{body}</div>}
      {present.metadata && <div className="cbm__region" data-region="metadata">{metadata}</div>}
      {present.footer && <footer className="cbm__region cbm__footer" data-region="footer">
        <div className="cbm__divider" role="separator" aria-orientation="horizontal"/>
        <div className="cbm__footer-content">{footer}</div>
      </footer>}
    </div>
  </Card>;
});
