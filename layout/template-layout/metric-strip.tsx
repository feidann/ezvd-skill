import { useLayoutEffect, useRef } from 'react';
import { Metric } from '@easyv/theme-variables-react';
import './metric-strip.css';

type Reading = { id: string; label: string; value: number | string };

// A compact group inside one panel. An explicit total leads its breakdown.
export function MetricStrip({ label, primary, items }: {
  label: string; primary?: Reading; items: readonly Reading[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const readings = primary ? [primary, ...items] : items;

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const cells = Array.from(root.children) as HTMLElement[];
    const content = cells.map(cell => cell.firstElementChild as HTMLElement);
    const layout = () => {
      const style = getComputedStyle(root);
      const width = root.getBoundingClientRect().width - parseFloat(style.borderLeftWidth) - parseFloat(style.borderRightWidth) - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const gap = parseFloat(style.columnGap);
      const needs = content.map(item => Math.ceil(item.getBoundingClientRect().width));
      const count = cells.length;
      const min = Math.max(0, ...needs.slice(primary ? 1 : 0));
      const unit = (width - (count - 1) * gap) / (count + (primary ? 0.7 : 0));
      const fits = unit >= min && (!primary || unit * 1.7 >= needs[0]!);
      const columns = Math.max(1, Math.floor((width + gap) / (min + gap)));
      cells.forEach((cell, index) => {
        const offset = index - (primary ? 1 : 0);
        const first = index === 0 || (!fits && offset % columns === 0);
        cell.toggleAttribute('data-first', first);
        cell.style.flexGrow = fits && !index && primary ? '1.7' : '1';
        cell.style.flexBasis = fits ? '0px' : offset < 0 ? '100%' : min + 'px';
      });
    };
    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(root);
    content.forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, [primary, items]);

  if (!readings.length) return null;
  return <div ref={ref} role="group" aria-label={label} className="ezvd-metric-strip">
    {readings.map(({ id, ...reading }, i) => (
      <div key={id} data-primary={primary && i === 0 ? '' : undefined}>
        <div><Metric {...reading} variant="plain" size={primary && i === 0 ? 'compact' : 'mini'} animate /></div>
      </div>
    ))}
  </div>;
}
