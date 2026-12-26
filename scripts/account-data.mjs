// Only inspect local, normalized samples. Never read account identifiers or contact details.
function entries(value, path) {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw Error(path + ' 需要键值对象');
  const pairs = Object.entries(value);
  if (!pairs.length || pairs.some(([key]) => !key.trim() || key.trim() !== key))
    throw Error(path + ' 需要有效且无首尾空白的键');
  return pairs;
}

export const accountChecks = {
  'profile-summary': (data, plan) => {
    if (!plan.metrics) throw Error('已省略 metrics，不能校验文章统计');
    if (!Array.isArray(data?.articles)) throw Error('articles 需要完整的可见文章数组');
    if (data.total !== undefined && data.total !== data.articles.length)
      throw Error('样本数与 total 不符，不能用分页结果推算总数');
    const counts = { like: 0, star: 0 };
    for (const [i, row] of data.articles.entries()) {
      for (const key of ['like', 'star']) {
        const n = row?.[key];
        if (!Number.isSafeInteger(n) || n < 0 || !Number.isSafeInteger(counts[key] + n))
          throw Error('articles[' + i + '].' + key + ' 及合计必须为非负安全整数');
        counts[key] += n;
      }
    }
    return { count: data.articles.length, ...counts };
  },
  'notification-matrix': data => {
    const rows = entries(data, '通知设置');
    const channels = Object.keys(rows[0][1] ?? {});
    let enabled = 0;
    for (const [type, row] of rows) {
      const cells = entries(row, type);
      if (cells.length !== channels.length || !channels.every(key => Object.hasOwn(row, key)))
        throw Error(type + ' 的渠道与首行不一致');
      for (const [channel, value] of cells) {
        if (typeof value !== 'boolean') throw Error(type + '.' + channel + ' 必须为布尔值');
        if (value) enabled++;
      }
    }
    return { count: rows.length, channels: channels.length, enabled, disabled: rows.length * channels.length - enabled };
  },
};
