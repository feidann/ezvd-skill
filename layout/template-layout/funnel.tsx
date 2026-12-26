import { Chart, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@easyv/theme-variables-react';
import './funnel.css';

// Preserve stage order, including zeros. The first stage is the baseline.
export function FunnelBreakdown({ label, stages, valueLabel }: {
  label: string;
  stages: readonly { stage: string; value: number }[];
  valueLabel: string;
}) {
  return <div className="ezvd-funnel">
    <div className="ezvd-funnel-body">
      <Chart aria-label={label} type="funnel" data={stages} xKey="stage"
        series={[{ key: 'value', label: valueLabel }]} legend={false} tooltip height={245} />
      <Table aria-label={label + '阶段明细'} size="mini" framed headerAppearance="subtle">
        <TableHeader>
          <TableRow>
            <TableHead scope="col">阶段</TableHead>
            <TableHead scope="col" align="end">{valueLabel}</TableHead>
            <TableHead scope="col" align="end" title="首阶段为基准，后续阶段与上一阶段比较">转化率</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {stages.map(({ stage, value }, index) => {
            const base = index === 0 ? value : stages[index - 1]?.value;
            return <TableRow key={stage}>
              <TableCell>
                <span className="ezvd-funnel-stage">
                  <span aria-hidden="true" style={{ backgroundColor: `var(--ui-color-chart-${index % 5 + 1})` }} />
                  {stage}
                </span>
              </TableCell>
              <TableCell align="end">{value.toLocaleString('zh-CN')}</TableCell>
              <TableCell align="end">{base ? Math.round(value * 100 / base) + '%' : '—'}</TableCell>
            </TableRow>;
          })}
        </TableBody>
      </Table>
    </div>
  </div>;
}
