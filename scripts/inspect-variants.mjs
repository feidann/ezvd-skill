// Pass this function to page.evaluate. Only inspect explicit, visible regions.
export function inspectVariants(regions) {
  const issues = [], evidence = [];
  const expected = {
    brand: ['.ui-sidebar__brand', {}],
    records: ['.ui-card', {}],
    overlay: ['.ui-drawer, .ui-dialog[data-type="form"]', {}],
    exception: ['.ui-result', { variant: 'illustrated' }],
    peers: ['.ui-card', {}],
    inputAction: ['.ui-input-group', {}],
    matrix: ['.ui-table[data-framed] table', {}],
    recordCopy: ['strong', {}],
    schedule: ['.ui-timeline', { variant: 'grouped' }],
    approval: ['.ui-timeline', { variant: 'approval' }],
    metric: ['.ui-metric [data-slot="value"]', {}],
    metricCards: ['.ui-metric', { variant: 'card' }],
    metricStrip: ['.ezvd-metric-strip', {}],
    ring: ['.ui-chart[data-type="radial"]', { centerAlign: 'center' }],
    stack: ['.ezvd-members', {}],
    filter: ['.ui-radio-group', { appearance: 'segmented', size: 'mini' }],
    panels: ['.ui-tabs', { appearance: 'text', size: 'sm' }],
    navCount: ['.ui-badge', { variant: 'primary', appearance: 'soft', size: 'xs' }],
    navIcon: ['.ui-sidebar__icon', {}],
    avatar: ['.ui-avatar', {}],
    app: ['.ui-icon-tile', {}],
    shortcut: ['.ezvd-shortcuts button', {}],
    funnel: ['.ui-chart[data-type="funnel"]', {}],
    placeholder: ['input.ui-input:not(:disabled):not([readonly]), textarea.ui-input:not(:disabled):not([readonly]), [contenteditable="true"][role="textbox"]', {}],
    favorite: ['button[aria-pressed]', {}],
    settingsTitle: ['h2,h3', {}],
    footer: ['footer', {}],
  };
  for (const { slot, selector, region, visible = true, diverse = false } of regions) {
    if (!Object.hasOwn(expected, slot)) throw Error('未知变体检查 ' + slot);
    const [part, props] = expected[slot];
    const roots = [...document.querySelectorAll(selector)];
    const nodes = roots.flatMap(root => root.matches(part) ? [root] : [...root.querySelectorAll(part)])
      .filter(node => node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden');
    const fail = reason => issues.push({ slot, selector, reason });
    if (!!nodes.length !== visible) fail(visible ? '未呈现目标组件' : '未启用的插槽仍可见');
    const tones = new Set();
    if (region && slot !== region.slot) fail('与装配计划不一致');
    if (slot === 'peers' && region?.count !== nodes.length) fail('并排模块数量不符');
    if (slot === 'metricCards' && visible) {
      if (region?.count !== nodes.length) fail('独立指标数量与登记不符');
      if (nodes.some(node => node.closest('.ezvd-metric-strip'))) fail('独立指标不应放在指标条内');
    }
    if (slot === 'metricStrip' && visible && nodes.length !== 1) fail('关联指标应组成一块');
    const rowCenters = [];
    const center = n => {
      const rect = n.getBoundingClientRect();
      return rect.top + rect.height / 2;
    };
    const states = nodes.map(node => {
      for (const [key, value] of Object.entries(props)) {
        if (node.dataset[key] !== value) fail(key + ' 应为 ' + value);
      }
      if (node.dataset.tone) tones.add(node.dataset.tone);
      const style = getComputedStyle(node);
      const size = style.fontSize;
      const measured = {};
      if (slot === 'navIcon') {
        const sidebar = node.closest('.ui-sidebar');
        const button = node.closest('button');
        const glyph = node.querySelector('svg') || node;
        const rect = glyph.getBoundingClientRect();
        measured.state = sidebar?.dataset.state;
        measured.iconWidth = rect.width;
        if (button && measured.state === 'collapsed') {
          const target = button.getBoundingClientRect();
          const probe = document.createElement('span');
          probe.style.cssText = 'position:absolute;width:var(--ui-menu-icon-size,var(--ui-space-4,16px))';
          button.append(probe);
          const expectedSize = probe.getBoundingClientRect().width;
          probe.remove();
          if (Math.abs(rect.width - expectedSize) > .5 || Math.abs(rect.height - expectedSize) > .5)
            fail('收起时主导航图标应使用 --ui-menu-icon-size');
          if (Math.abs(rect.left + rect.width / 2 - target.left - target.width / 2) > 1 ||
              Math.abs(center(button) - center(glyph)) > 1)
            fail('收起时主导航图标应在按钮内居中');
        }
      }
      if (slot === 'shortcut') {
        const mark = node.querySelector('.ui-icon-tile, .ezvd-shortcut-content > [aria-hidden], [data-slot="icon"]');
        const text = node.querySelector('.ezvd-shortcut-content > :last-child') || node.querySelector('[data-slot="label"]');
        if (!mark || !text?.textContent.trim()) fail('快捷入口缺少图标或名称');
        else {
          const icon = (mark.querySelector('.ui-icon-tile') || mark).getBoundingClientRect();
          const label = text.getBoundingClientRect();
          measured.gap = style.direction === 'rtl' ? icon.left - label.right : label.left - icon.right;
          if (measured.gap <= 0 || measured.gap < parseFloat(style.columnGap) - .5)
            fail('快捷入口图标挤占图文间距');
        }
      }
      if (slot === 'placeholder') {
        measured.hint = (node.placeholder || node.getAttribute('aria-placeholder') || '').trim();
        if (!measured.hint) fail('可编辑字段缺少空值提示');
      }
      if (slot === 'funnel') {
        const table = node.closest('.ezvd-funnel')?.querySelector('table');
        measured.stages = table?.tBodies[0]?.rows.length || 0;
        if (!measured.stages || table.tHead?.rows[0]?.cells.length !== 3 ||
            [...table.tBodies[0].rows].some(row => row.cells.length !== 3 ||
              [...row.cells].slice(1).some(cell => cell.dataset.align !== 'end')))
          fail('漏斗明细需分列显示阶段、数量和转化率，数值靠末端对齐');
        if (node.querySelector('.ui-chart__legend')) fail('避免与阶段明细重复显示图例');
      }
      if (slot === 'app' && node.closest('.ui-card[data-layout="summary"]') &&
          (node.dataset.size !== 'lg' || node.dataset.appearance !== 'gradient'))
        fail('应用卡标识应使用 lg 渐变图标');
      if (slot === 'metricStrip') {
        const cells = [...node.children];
        if (cells.length !== region?.count || node.querySelectorAll('.ui-metric[data-variant="plain"]').length !== cells.length)
          fail('核对指标数量及无独立外框的 Metric');
        const primary = cells.filter(cell => cell.hasAttribute('data-primary'));
        if (primary.length !== Number(region?.primary) || (primary.length && primary[0] !== cells[0]))
          fail('主指标应与数据关系一致并排在首位');
        measured.rows = [];
        let top;
        for (const cell of cells) {
          const rect = cell.getBoundingClientRect();
          const first = rect.top !== top;
          if (first) measured.rows.push([]);
          top = rect.top;
          const row = measured.rows.at(-1);
          row.push(rect.width);
          if (cell !== cells[0]) {
            const divider = getComputedStyle(cell, '::before');
            if (divider.content === 'none' || (first ? parseFloat(divider.width) <= 1 : parseFloat(divider.height) <= 1))
              fail('缺少分区线或换行后分区线方向不符');
          }
        }
        measured.rows.forEach((widths, i) => {
          const [lead, ...rest] = widths;
          if (!i && region?.primary && rest.length && lead <= rest[0]) fail('主指标宽度不足');
          const peers = !i && region?.primary ? rest : widths;
          if (peers.some(width => Math.abs(width - peers[0]) > 1)) fail('同级读数宽度不一致');
        });
      }
      if (slot === 'inputAction') {
        const button = node.querySelector('[data-slot="trailing"] button');
        const icon = button?.querySelector('svg,img');
        if (!button?.getAttribute('aria-label') || !icon?.getClientRects().length)
          fail('缺少具名尾部操作或图标');
        else {
          measured.offset = center(icon) - center(node);
          if (Math.abs(measured.offset) > 1 || Math.abs(center(button) - center(node)) > 1)
            fail('尾部操作与输入框中心偏离超过 1px');
        }
      }
      if (slot === 'matrix') {
        const heads = [...node.querySelectorAll('thead th')].slice(1);
        const rows = [...node.querySelectorAll('tbody tr')];
        measured.types = rows.length;
        measured.channels = heads.length;
        if (rows.length !== region?.types || heads.length !== region?.channels) fail('通知矩阵维度不符');
        for (const row of rows) {
          const type = row.querySelector('strong')?.textContent?.trim();
          const cells = [...row.cells].slice(1);
          if (!type || cells.length !== heads.length) fail('缺失消息类型或渠道');
          heads.forEach((head, i) => {
            const name = cells[i]?.querySelector('[role="switch"]')?.getAttribute('aria-label');
            if (!name || !name.includes(type) || !name.includes(head.textContent.trim()))
              fail('开关名称需同时包含消息类型与渠道');
          });
        }
      }
      if (slot === 'recordCopy') {
        for (const [part, token] of [['strong', '--ui-font-size-control-lg'], ['div', '--ui-font-size-caption']]) {
          const child = part === 'strong' ? node : node.nextElementSibling;
          if (!child && part === 'div') continue;
          if (!child) { fail('缺少主标题'); continue; }
          const probe = document.createElement('span');
          probe.style.fontSize = 'var(' + token + ')';
          child.append(probe);
          measured[part] = getComputedStyle(child).fontSize;
          if (!getComputedStyle(child).getPropertyValue(token) || getComputedStyle(probe).fontSize !== measured[part])
            fail('列表字号应使用 ' + token);
          probe.remove();
        }
      }
      if (slot === 'peers') {
        const title = node.querySelector('header [data-slot="title"]');
        if (!title) fail('缺少同级标题');
        else {
          const top = node.getBoundingClientRect().top;
          measured.offset = center(title) - top;
          if (rowCenters.some(row => Math.abs(row.top - top) < 1 && Math.abs(row.offset - measured.offset) > 0.5))
            fail('同排卡片的标题未对齐');
          rowCenters.push({ top, offset: measured.offset });
        }
      }
      if (slot === 'brand') {
        const mark = node.querySelector('[data-slot="logo"]');
        const image = mark?.querySelector('img,svg');
        const box = (image || mark)?.getBoundingClientRect();
        measured.width = box?.width;
        measured.height = box?.height;
        measured.source = image?.currentSrc || image?.tagName || mark?.textContent.trim();
        if (!box?.width || !box.height || !measured.source || getComputedStyle(image || mark).visibility === 'hidden' ||
            image?.tagName === 'IMG' && (!image.complete || !image.naturalWidth))
          fail('品牌标识未加载或尺寸无效');
      }
      if (slot === 'records') {
        const bar = node.querySelector('.ezvd-records-bar');
        const title = node.querySelector('h2');
        measured.title = title?.innerText.trim() || '';
        if (!node.querySelector('.ui-table-layout[data-framed]')) fail('缺少带框数据表格');
        if (region?.scope === 'page' && title) fail('整页台账不重复标题');
        if (region?.scope === 'section' && measured.title !== region.label) fail('缺少独立明细标题');
        const start = bar?.querySelector('.ezvd-records-filters');
        const end = bar?.querySelector('.ezvd-records-tools');
        const quick = start?.querySelector(':scope > :not(h2)');
        measured.toolbar = [quick && 'filters', end && 'tools'].filter(Boolean);
        for (const group of region?.toolbar ?? [])
          if (!measured.toolbar.includes(group)) fail('缺少工具栏分组 ' + group);
        if (bar) {
          if ((!start && !end) || (title && !start?.contains(title))) fail('工具栏缺少起始组或末端组');
          if (end?.querySelector('.ui-tabs, .ui-radio-group[data-appearance="segmented"]'))
            fail('视图和快捷筛选应在起始组');
          if (start?.querySelector('input:not([type="radio"]):not([type="hidden"]), [role="searchbox"]'))
            fail('关键词搜索应在末端组');
          const frame = bar.getBoundingClientRect(), css = getComputedStyle(bar);
          const rtl = css.direction === 'rtl';
          const fromStart = box => rtl ? frame.right - box.right : box.left - frame.left;
          const fromEnd = box => rtl ? box.left - frame.left : frame.right - box.right;
          const first = start?.firstElementChild, last = end?.lastElementChild;
          if (first && Math.abs(fromStart(first.getBoundingClientRect()) - parseFloat(css.paddingInlineStart)) > 1)
            fail('标题或快捷筛选未靠起始侧');
          if (last && bar.scrollWidth <= bar.clientWidth + 1 &&
              Math.abs(fromEnd(last.getBoundingClientRect()) - parseFloat(css.paddingInlineEnd)) > 1)
            fail('搜索和操作未靠末端');
          if (title && quick) {
            const a = title.getBoundingClientRect(), b = quick.getBoundingClientRect();
            if (b.top < a.bottom && (Math.abs(center(quick) - center(title)) > 1 ||
                Math.abs(fromStart(b) - fromStart(a) - a.width - parseFloat(getComputedStyle(start).columnGap)) > 1))
              fail('同排快捷筛选应紧随标题并居中');
          }
        }
      }
      if (slot === 'overlay') {
        measured.host = node.matches('.ui-drawer') ? 'Drawer' : 'Dialog';
        if (region && region.host !== measured.host) fail('页签宿主与计划不符');
        const title = node.querySelector('[data-slot="title"]');
        const tabs = node.querySelector(':scope > [data-slot="tabs"]');
        const tab = tabs?.querySelector(':scope > .ui-tabs[data-appearance="underline"] [role="tab"]');
        const body = node.querySelector(':scope > [data-slot="body"]');
        if (!title || !tab || !body?.firstElementChild) fail('宿主需直接承接页签和正文');
        else {
          const css = getComputedStyle(body);
          const edge = el => el.getBoundingClientRect()[css.direction === 'rtl' ? 'right' : 'left'];
          const inset = parseFloat(css.paddingInlineStart);
          measured.inset = Math.abs(edge(tab) - edge(body));
          if (Math.abs(edge(title) - edge(tab)) > 1 || Math.abs(measured.inset - inset) > 1)
            fail('页签、标题与正文起始边未对齐');
          const info = body.querySelector(':scope > .ui-info-list[data-variant="divided"]:first-child');
          if (region?.first === 'InfoList' && !info) fail('首项属性列表应由正文直接承接');
          const label = info?.querySelector('[data-slot="label"]');
          if (label && measured.host === 'Drawer') {
            measured.gap = label.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop;
            if (Math.abs(edge(label) - edge(title)) > 1 ||
                Math.abs(measured.gap - parseFloat(css.paddingTop)) > 1) fail('首行属性与正文留白不符');
          }
        }
      }
      if (slot === 'exception') {
        measured.code = node.querySelector('[data-slot="hero"] [data-slot="code"]')?.textContent.trim();
        if (!node.hasAttribute('data-illustrated') || measured.code !== region?.code)
          fail('异常状态与插画反馈编码不符');
        if (node.closest('.ui-card, .ui-page')) fail('独立异常页不嵌套普通业务页或卡片');
        if (!node.querySelector('[data-slot="extra"] :is(button:not(:disabled), a[href])'))
          fail('缺少可用的恢复入口');
      }
      if (slot === 'metric') {
        const probe = document.createElement('span');
        probe.style.color = 'var(--ui-color-text-primary)';
        node.append(probe);
        const primary = getComputedStyle(probe).color;
        probe.remove();
        if (!style.getPropertyValue('--ui-color-text-primary') || style.color !== primary)
          fail('指标值应使用主题主文本色');
      }
      if (slot === 'schedule') {
        const groups = [...node.querySelectorAll('.ui-timeline__group')];
        if (!groups.length) fail('缺少时间分组');
        groups.forEach((group, index) => {
          for (const part of index === groups.length - 1 ? ['::before'] : ['::before', '::after']) {
            const mark = getComputedStyle(group, part);
            if (mark.content === 'none' || mark.display === 'none' || !parseFloat(mark.width) || !parseFloat(mark.height))
              fail('缺少时间节点或连接线');
          }
        });
      }
      if (slot === 'approval') {
        const steps = [...node.querySelectorAll('.ui-approval-timeline__item[data-state]')];
        if (!steps.length) fail('缺少审批节点状态');
        const dots = steps.map(step => step.querySelector('.ui-approval-timeline__node')?.getBoundingClientRect());
        steps.slice(0, -1).forEach((step, i) => {
          const line = step.querySelector('.ui-approval-timeline__line')?.getBoundingClientRect();
          if (!line?.height || !dots[i] || !dots[i + 1] ||
              Math.abs((line.top - dots[i].bottom) - (dots[i + 1].top - line.bottom)) > 1)
            fail('审批连线两端间距不一致');
        });
      }
      if (slot === 'stack' && !node.querySelector('.ezvd-member[tabindex="0"][aria-label]'))
        fail('缺少可聚焦的具名头像');
      if (slot === 'settingsTitle') {
        const h6 = getComputedStyle(node).getPropertyValue('--ui-font-size-h6').trim() || '15px';
        if (h6.endsWith('px') && size !== h6) fail('标题字号应为 ' + h6);
      }
      if (slot === 'footer') {
        const button = [...node.querySelectorAll('button')].pop();
        if (!button || button.getBoundingClientRect().right < node.getBoundingClientRect().right - node.clientWidth * .2)
          fail('检查保存操作末端对齐');
      }
      if (slot === 'favorite' && !['true','false'].includes(node.getAttribute('aria-pressed')))
        fail('缺少收藏状态');
      return { ...node.dataset, ...measured, color: style.color, sizePx: size, pressed: node.getAttribute('aria-pressed') };
    });
    if (diverse && visible && tones.size < 2) fail('多类别样本未区分色调');
    evidence.push({ slot, selector, states, ...(region && { id: region.id, region }) });
  }
  return { evidence, issues };
}

// Run in a disposable browser test page, starting at page one. The caller supplies
// a long and a single-page fixture separately. This never writes business data.
export async function inspectLedger({ selector, region, sample, sizeSelector = '[role="combobox"],select' }) {
  const card = document.querySelector(selector);
  const table = card?.querySelector('.ui-table-layout[data-framed]');
  const body = table?.querySelector(':scope > .ui-table');
  const pager = table?.querySelector(':scope > .ui-table__pager');
  const issues = [];
  const out = { id: region.id, sample, issues, width: innerWidth };
  const visible = el => el && el.getBoundingClientRect().height > 0 &&
    el.getBoundingClientRect().width > 0 && getComputedStyle(el).visibility !== 'hidden';
  if (!visible(body) || document.querySelectorAll(selector).length !== 1) {
    issues.push('选择器须命中唯一可见台账');
    return out;
  }
  const pause = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const paged = region.pagination !== 'none';
  const next = pager?.querySelector('[data-direction="next"]');
  const prev = pager?.querySelector('[data-direction="previous"]');
  const current = () => pager?.querySelector('[aria-current="page"]')?.textContent;
  if (paged) {
    if (!visible(pager) || !visible(pager.querySelector('.ui-table__pager-total')) ||
        !visible(prev) || !visible(next) || card.querySelectorAll('.ui-pagination').length !== 1 ||
        !prev.disabled || current() !== '1') issues.push('从第一页检查表内唯一分页、总数及翻页状态');
    if (region.pagination === 'select' && ![...(pager?.querySelectorAll(sizeSelector) ?? [])].some(visible))
      issues.push('表内底栏缺少可见的每页条数选择器');
    if (sample === 'single' && !next?.disabled) issues.push('单页必须禁用下一页');
  } else if (pager) issues.push('无分页计划出现分页栏');
  const fixed = [body.querySelector('th'), card.querySelector('.ezvd-records-bar'), pager].filter(Boolean);
  const tops = () => fixed.map(el => el.getBoundingClientRect().top);
  const rows = () => body.querySelector('tbody')?.innerText;
  if (region.scroll === 'table') {
    for (let parent = table.parentElement; parent; parent = parent.parentElement) {
      if (parent.scrollHeight > parent.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(parent).overflowY))
        issues.push('表外存在第二个纵向滚动区域');
    }
    const page = card.closest('.ezvd-page');
    const room = el => el.getBoundingClientRect().bottom - parseFloat(getComputedStyle(el).paddingBottom || 0);
    if (page && room(page) - card.getBoundingClientRect().bottom > 3 ||
        room(card) - table.getBoundingClientRect().bottom > 3) issues.push('台账未填满分配的余高');
    if (!visible(body.querySelector('th')) || fixed.some(el => {
      const rect = el.getBoundingClientRect();
      return rect.top < -1 || rect.bottom > innerHeight + 1;
    })) issues.push('表头、工具栏或分页超出可见区域');
    body.scrollTop = 0;
    await pause();
    out.before = tops();
    body.scrollTop = body.scrollHeight;
    await pause();
    out.after = tops();
    out.distance = body.scrollTop;
    if (sample === 'long' && out.distance < 1) issues.push('长表样本未产生实际表内滚动');
    if (out.after.some((y,i) => Math.abs(y - out.before[i]) > 1)) issues.push('滚动时固定区域发生位移');
  }
  if (sample === 'long' && paged) {
    const old = rows();
    if (next && !next.disabled) next.click();
    const end = performance.now() + 4000;
    while (performance.now() < end && (current() !== '2' || old === rows() || !rows() || body.scrollTop > 1))
      await pause();
    out.changed = current() === '2' && !!rows() && old !== rows() && body.scrollTop <= 1;
    if (!out.changed) issues.push('翻页未切换记录或没有回顶，请检查多页样本');
  }
  return out;
}
