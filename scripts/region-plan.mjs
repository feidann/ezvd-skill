// Resolve visible siblings in the same page/panel, independent of business names.
export function planRegions(entries, issues) {
  const regions = [];
  for (const [id, row] of entries) {
    const shape = row.structure;
    if (!shape) continue;
    const siblings = [...entries.values()].filter(other =>
      other.route === row.route && other.structure && other.structure.panel === shape.panel);
    const region = { id, route: row.route, module: row.module };
    const requireComponents = (...names) => {
      for (const component of names) if (!row.components?.includes(component))
        issues.push({ id, component, reason: '结构所需组件未登记' });
    };
    switch (shape.kind) {
      case 'overview':
        if (shape.metrics) {
          const { count, relation } = shape.metrics;
          requireComponents('Metric');
          if (!Number.isSafeInteger(count) || count < 1 ||
              !['breakdown', 'peers', 'independent'].includes(relation)) {
            issues.push({ id, reason: '指标需登记正整数数量和有效关系' });
            continue;
          }
          if (relation === 'independent') {
            regions.push({ ...region, slot: 'metricCards', count });
          } else if (count > 1) {
            regions.push({ ...region, slot: 'metricStrip', count, primary: relation === 'breakdown' });
          }
        }
        if (!shape.peerGroup) continue;
        region.slot = 'peers';
        region.count = siblings.filter(x => x.structure.peerGroup === shape.peerGroup).length;
        if (region.count < 2) continue;
        break;
      case 'records': {
        requireComponents('DataTable');
        const separate = siblings.some(x => x !== row && ['overview', 'records'].includes(x.structure.kind));
        region.slot = 'records';
        region.scope = separate ? 'section' : 'page';
        region.label = row.module;
        // Only a primary collection owns the remaining viewport by default.
        region.scroll = shape.scroll ?? (separate ? 'host' : 'table');
        region.pagination = shape.pagination ?? (separate ? 'none' : 'select');
        if (!['table', 'host'].includes(region.scroll) ||
            !['select', 'fixed', 'none'].includes(region.pagination))
          issues.push({ id, reason: '请核对滚动归属与分页模式' });
        if (!separate && (region.scroll === 'host' || region.pagination !== 'select') &&
            !row.reason?.trim?.())
          issues.push({ id, reason: '请说明嵌入宿主、固定页容量或无分页的业务依据' });
        if (shape.toolbar != null) {
          if (!Array.isArray(shape.toolbar) || shape.toolbar.some(key => !['filters', 'tools'].includes(key)))
            issues.push({ id, reason: 'toolbar 只能登记 filters 和 tools 分组' });
          else region.toolbar = [...new Set(shape.toolbar)];
        }
        break;
      }
      case 'overlay': {
        if (!['Drawer', 'Dialog'].includes(shape.host)) {
          issues.push({ id, reason: '页签宿主需指定 Drawer 或 Dialog' });
          continue;
        }
        requireComponents(shape.host, 'Tabs');
        if (shape.first === 'InfoList') {
          requireComponents('InfoList');
          region.first = shape.first;
        } else if (shape.first != null) {
          issues.push({ id, reason: '仅在首项为属性列表时声明 first 为 InfoList' });
        }
        Object.assign(region, { slot: 'overlay', host: shape.host });
        break;
      }
      case 'exception': {
        if (!['403', '404', '500'].includes(shape.code)) {
          issues.push({ id, reason: '需指定组件支持的异常编码' });
          continue;
        }
        requireComponents('Result');
        Object.assign(region, { slot: 'exception', code: shape.code });
        break;
      }
      case 'list':
        region.slot = 'recordCopy';
        break;
      case 'inputAction':
        requireComponents('Input');
        region.slot = 'inputAction';
        break;
      case 'preferences':
        requireComponents('Switch');
        if (!Number.isSafeInteger(shape.types) || shape.types < 1 ||
            !Number.isSafeInteger(shape.channels) || shape.channels < 1) {
          issues.push({ id, reason: '通知类型数和渠道数必须为正整数' });
          continue;
        }
        if (shape.channels === 1) continue;
        requireComponents('Table');
        Object.assign(region, { slot: 'matrix', recipe: 'notification-matrix',
          types: shape.types, channels: shape.channels });
        break;
      default:
        issues.push({ id, reason: '未识别的结构 ' + shape.kind });
        continue;
    }
    regions.push(region);
  }
  return regions;
}
