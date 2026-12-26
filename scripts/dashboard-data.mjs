// Validate normalized rows passed to Chart, without loading the application.
function checkFlow(rows) {
  const outgoing = new Map(), incoming = new Map();
  for (const { source, target } of rows) {
    if (!outgoing.has(source)) outgoing.set(source, []);
    outgoing.get(source).push(target);
    if (!incoming.has(source)) incoming.set(source, 0);
    incoming.set(target, (incoming.get(target) ?? 0) + 1);
  }
  // Consume source nodes layer by layer. Any nodes left belong to or follow a cycle.
  const sources = [...incoming.keys()].filter(key => !incoming.get(key));
  const total = rows.reduce((sum, row) => sum + (incoming.get(row.source) ? 0 : row.value), 0);
  for (const key of sources) {
    for (const next of outgoing.get(key) ?? []) {
      incoming.set(next, incoming.get(next) - 1);
      if (!incoming.get(next)) sources.push(next);
    }
  }
  if (sources.length !== incoming.size) throw Error('工时流向存在环路，请检查来源和去向');
  return total;
}

export function checkChartRows(type, rows) {
  if (!Array.isArray(rows)) throw Error('请提供 Chart.data 对应的 JSON 数组');
  for (const [i, row] of rows.entries()) {
    const invalid = msg => { throw Error('data[' + i + ']' + msg); };
    const text = k => {
      if (typeof row?.[k] !== 'string' || !row[k].trim()) invalid('.' + k + ' 需要非空文本');
    };
    if (type === 'area') {
      text('date');
      for (const k of ['current', 'previous'])
        if (!Number.isFinite(row[k])) invalid('.' + k + ' 需要有效数值');
    } else if (type === 'sankey') {
      text('source');
      text('target');
      if (!Number.isFinite(row.value) || row.value <= 0) invalid('.value 需要正数');
    } else if (type === 'gantt') {
      text('task');
      for (const k of ['start', 'end']) {
        const v = row[k];
        if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v) ||
            !Number.isFinite(Date.parse(v)) || new Date(v).toISOString().slice(0, 10) !== v)
          invalid('.' + k + ' 需要有效日期 YYYY-MM-DD');
      }
      if (row.end < row.start) invalid('.end 早于开始日期');
    } else throw Error('不支持该图表类型');
  }
  return { count: rows.length, render: rows.length ? 'body' : 'empty',
    ...(type === 'sankey' && { sourceTotal: checkFlow(rows) }) };
}
