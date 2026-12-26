// Local, normalized samples only. Never load a business application or upload files.
function text(value, path) {
  if (typeof value !== 'string' || !value.trim()) throw Error(path + ' 需要非空文本');
  return value.trim();
}

function records(rows) {
  if (!Array.isArray(rows)) throw Error('需要 JSON 数组');
  const ids = new Set();
  for (const [i, row] of rows.entries()) {
    const id = Number.isFinite(row?.id) ? String(row.id) : text(row?.id, 'data[' + i + '].id');
    if (ids.has(id)) throw Error('data[' + i + '].id 重复');
    ids.add(id);
  }
  return { count: rows.length, render: rows.length ? 'body' : 'empty' };
}

export const formDetailChecks = {
  'basic-form': (data, plan) => {
    if (!data || typeof data !== 'object' || Array.isArray(data) ||
        !['start', 'end', 'tags', 'files'].some(k => Object.hasOwn(data, k)))
      throw Error('需要至少一项日期、标签或附件数据');
    for (const k of ['start', 'end']) {
      const v = data[k];
      if (v == null || v === '') continue;
      if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v) ||
          !Number.isFinite(Date.parse(v)) || new Date(v).toISOString().slice(0, 10) !== v)
        throw Error(k + ' 需要有效日期 YYYY-MM-DD');
    }
    if (data.start && data.end && data.start > data.end) throw Error('结束日期早于开始日期');
    const result = { rangeComplete: !!(data.start && data.end) };
    if (data.tags !== undefined) {
      if (!plan.tags || !Array.isArray(data.tags)) throw Error('需要启用 tags 并传入数组');
      const tags = new Set(data.tags.map((v, i) => text(v, 'tags[' + i + ']')));
      if (tags.size !== data.tags.length) throw Error('标签去除首尾空白后重复');
      result.tagCount = tags.size;
    }
    if (data.files !== undefined) {
      if (!plan.attachments) throw Error('已省略附件');
      result.fileCount = records(data.files).count;
    }
    return result;
  },
  'step-form': data => {
    if (!Array.isArray(data?.items) || !data.items.length) throw Error('items 需要非空步骤数组');
    const { items, current } = data;
    items.forEach((item, i) => text(item?.title, 'items[' + i + '].title'));
    if (!Number.isInteger(current) || current < 0 || current >= items.length)
      throw Error('current 超出步骤范围，索引从 0 开始');
    return { count: items.length, current };
  },
  'advanced-form': (rows, plan) => {
    if (!plan.records) throw Error('已省略教育经历表');
    const result = records(rows);
    for (const [i, row] of rows.entries()) {
      const path = 'data[' + i + '].';
      text(row.degree, path + 'degree');
      text(row.institution, path + 'institution');
      if (row.year != null && row.year !== '' &&
          (!['number', 'string'].includes(typeof row.year) || !/^\d{4}$/.test(String(row.year))))
        throw Error(path + 'year 需要四位年份');
    }
    return result;
  },
  'resource-ledger': rows => {
    const result = records(rows);
    const categories = new Set();
    let quantity = 0, amount = 0;
    for (const [i, row] of rows.entries()) {
      const path = 'data[' + i + '].';
      categories.add(text(row.category, path + 'category'));
      for (const k of ['count', 'amount'])
        if (!Number.isSafeInteger(row[k]) || row[k] < 0) throw Error(path + k + ' 需要非负安全整数');
      quantity += row.count;
      amount += row.amount;
      if (!Number.isSafeInteger(quantity) || !Number.isSafeInteger(amount)) throw Error('合计超出安全整数范围');
    }
    return { ...result, quantity, categories: categories.size, amount };
  },
  'quota-usage': rows => {
    if (!Array.isArray(rows)) throw Error('需要配额数组');
    const usage = rows.map((row, i) => {
      const path = 'data[' + i + '].';
      text(row?.label, path + 'label');
      const { used, limit } = row;
      if (!Number.isFinite(used) || used < 0) throw Error(path + 'used 需要非负数');
      if (limit !== null && (!Number.isFinite(limit) || limit < 0)) throw Error(path + 'limit 需要非负数或 null');
      const percent = limit > 0 ? used / limit * 100 : null;
      if (percent !== null && !Number.isFinite(percent)) throw Error(path + '占比超出有效范围');
      return { percent, exceeded: limit !== null && used > limit };
    });
    return { count: rows.length, render: rows.length ? 'body' : 'empty', usage };
  },
};
