import type { ReactNode } from 'react';
import { Switch, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@easyv/theme-variables-react';
import './settings.css';

// Input sizes and centers a native action inside its trailing affix.
export function InputAction({ label, onClick, disabled, children }: {
  label: string; onClick: () => void; disabled?: boolean; children: ReactNode;
}) {
  return <button type="button" aria-label={label} disabled={disabled} onClick={onClick}>
    {children}
  </button>;
}

type Option = { key: string; label: string };
type Cell = { checked: boolean; disabled?: boolean };

export function NotificationMatrix({ label, rows, channels, cell, onChange }: {
  label: string;
  rows: readonly (Option & { description?: string })[];
  channels: readonly Option[];
  cell: (row: string, channel: string) => Cell | undefined;
  onChange: (row: string, channel: string, checked: boolean) => void;
}) {
  return (
    <Table framed density="content" headerAppearance="subtle" aria-label={label} className="ezvd-matrix">
      <TableHeader>
        <TableRow>
          <TableHead scope="col">消息类型</TableHead>
          {channels.map(channel => (
            <TableHead key={channel.key} scope="col" align="center" className="ezvd-channel">{channel.label}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(row => (
          <TableRow key={row.key}>
            <TableCell>
              <strong className="ezvd-option">{row.label}</strong>
              {row.description && <div className="ezvd-hint">{row.description}</div>}
            </TableCell>
            {channels.map(channel => {
              const state = cell(row.key, channel.key);
              return (
                <TableCell key={channel.key} align="center">
                  {state ? <Switch size="sm" aria-label={row.label + '：' + channel.label}
                    checked={state.checked} disabled={state.disabled}
                    onCheckedChange={checked => onChange(row.key, channel.key, checked)} /> : '—'}
                </TableCell>
              );
            })}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
