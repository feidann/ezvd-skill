// Validate only normalized list samples. Counts describe the supplied rows.
export const listChecks = {
  'ledger-table': rows => {
    checkIds(rows);
    const byStatus = Object.create(null);
    for (const [i, row] of rows.entries()) {
      const status = text(row.status, i, 'status');
      if (row.hours !== undefined && (!Number.isFinite(row.hours) || row.hours < 0))
        fail(i, 'hours 需要非负数');
      byStatus[status] = (byStatus[status] ?? 0) + 1;
    }
    return { byStatus };
  },
  'task-flow': rows => {
    const days = new Set();
    for (const [i, row] of rows.entries()) {
      const day = text(row?.day, i, 'day');
      if (days.has(day)) fail(i, 'day 重复，请先按时间桶合并');
      days.add(day);
      for (const field of ['created', 'completed'])
        if (!Number.isSafeInteger(row[field]) || row[field] < 0) fail(i, field + ' 需要非负整数');
      if (!Number.isSafeInteger(row.velocity)) fail(i, 'velocity 需要整数');
      // The first bucket can include a balance from the preceding period.
      if (i && row.velocity !== rows[i - 1].velocity + row.completed - row.created)
        fail(i, 'velocity 应为上期累计值加完成数减新增数');
    }
    return {};
  },
  'task-distribution': rows => {
    const names = new Set();
    let total = 0;
    for (const [i, row] of rows.entries()) {
      const name = text(row?.name, i, 'name');
      if (names.has(name)) fail(i, 'name 重复，请先合并同一模块');
      names.add(name);
      if (!Number.isSafeInteger(row.count) || row.count < 0) fail(i, 'count 需要非负整数');
      total += row.count;
    }
    for (const [i, { count, pct }] of rows.entries()) {
      const share = total ? count / total * 100 : 0;
      if (!Number.isFinite(pct) || pct < 0 || pct > 100 || Math.abs(pct - share) > 0.5)
        fail(i, 'pct 应与模块数占总数的百分比一致，允许整数舍入');
    }
    return { total };
  },
  'member-directory': rows => {
    const joined = countFlag(rows, 'joined');
    const members = rows.filter(row => row.joined);
    for (const [i, row] of rows.entries())
      if (row.online !== undefined && typeof row.online !== 'boolean') fail(i, 'online 需要布尔值或省略');
    const online = members.every(row => row.online !== undefined)
      ? members.filter(row => row.online).length : null;
    return { joined, pending: rows.length - joined, online };
  },
  'template-gallery': (rows, plan) => {
    if (!plan.filter && !rows.some(row => Object.hasOwn(row ?? {}, 'enabled'))) {
      checkIds(rows);
      return {};
    }
    const enabled = countFlag(rows, 'enabled');
    return { enabled, disabled: rows.length - enabled };
  },
};

function fail(i, message) {
  throw Error('data[' + i + '].' + message);
}

function text(value, i, key) {
  if (typeof value !== 'string' || !value.trim()) fail(i, key + ' 需要非空文本');
  return value.trim();
}

function checkIds(rows) {
  const ids = new Set();
  for (const [i, row] of rows.entries()) {
    const id = Number.isFinite(row?.id) ? String(row.id) : text(row?.id, i, 'id');
    if (ids.has(id)) fail(i, 'id 重复');
    ids.add(id);
  }
}

function countFlag(rows, key) {
  checkIds(rows);
  let count = 0;
  for (const [i, row] of rows.entries()) {
    if (typeof row[key] !== 'boolean') fail(i, key + ' 需要布尔值');
    if (row[key]) count++;
  }
  return count;
}
