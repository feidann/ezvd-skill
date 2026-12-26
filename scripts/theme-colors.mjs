// Skill translates the brief into a seed color and an independent surface mode.
// Only the generated CSS is needed at runtime.
const presets = {
  orange: '#c94a00', blue: '#2463d4', green: '#078358', teal: '#087f83',
  purple: '#7952d6', red: '#ce3a44', pink: '#c03e80', yellow: '#e9a900',
};
const rgb = hex => hex.slice(1).match(/../g).map(x => parseInt(x, 16));
function mix(a, b, weight) {
  const target = rgb(b);
  return '#' + rgb(a).map((v,i) => Math.round(v + (target[i] - v) * weight).toString(16).padStart(2,'0')).join('');
}
function luminance(hex) {
  const [r,g,b] = rgb(hex).map(v => v / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return r * .2126 + g * .7152 + b * .0722;
}
function contrast(a, b) {
  const x = luminance(a) + .05, y = luminance(b) + .05;
  return Math.max(x/y, y/x);
}
function readable(seed, surface, target) {
  for (let i = 0; i <= 20; i++) {
    const value = mix(seed, target, i/20);
    if (contrast(value, surface) >= 4.5) return value;
  }
  return target;
}

export function primaryColor(name) {
  if (Object.hasOwn(presets,name)) return presets[name];
  if (/^#[a-f\d]{3}$/.test(name)) return name.replace(/[a-f\d]/g, digit => digit + digit);
  if (/^#[a-f\d]{6}$/.test(name)) return name;
  throw Error('主色需为三位或六位 HEX 色值或受支持的预设色名');
}

export function colorTokens(mode, seed = '#92a2ff') {
  const dark = mode === 'dark';
  const surface = dark ? '#1a202c' : '#ffffff';
  const ink = dark ? '#ffffff' : '#000000';
  const changes = new Map();
  function scale(group, values, steps = [1,2,3,5,6,7,8]) {
    steps.forEach((n,i) => changes.set('ref-' + group + '-' + n, values[i]));
  }
  if (dark) {
    scale('text',['#f3f5fb','#d9dfec','#aab4c7','#929eb4','#76829a','#57647a','#111620'],[1,2,3,4,5,6,7]);
    scale('bg',['#101520',surface,'#242c3b','#313b4c','#dce3f0','#f5f7fc'],[1,2,3,4,5,6]);
    changes.set('ref-fill-0','#ffffff0a');
    changes.set('button-danger-on','var(--ui-color-on-danger)');
    scale('fill',['#202735','#293243','#343f53','#445169','#5d6b82','#1c2330'],[1,2,3,4,5,'muted']);
    scale('border',['#2c3546','#3e495e','#59677e','#8593ab'],[1,2,3,4]);
    changes.set('color-overlay','#03060cb8');
    changes.set('color-on-tooltip','#101520');
    changes.set('color-tooltip-text','#101520');
    changes.set('color-on-danger','#140a10');
    // Keep status colors distinct from the brand.
    for (const [group,color] of Object.entries({
      success:'#49dca6',info:'#79bbff',warning:'#ffb655',danger:'#ff8398',
      cyan:'#56d5e3',yellow:'#f5d45c',purple:'#bf97ff',
    })) scale(group,[.12,.22,.38,.78,1].map(w=>mix(surface,color,w)).concat(mix(color,ink,.23),color+'20'));
  }

  // Preserve the exact supplied brand at step 6. Text links need stronger
  // contrast against tinted surfaces, particularly for yellow or pastel seeds.
  const accent = readable(seed, surface, ink);
  const faint = mix(surface, accent, dark ? .14 : .09);
  const label = readable(seed, faint, ink);
  const foreground = luminance(seed) > .179 ? '#000000' : '#ffffff';
  const hover = mix(seed, '#ffffff', .14);
  const active = mix(seed, '#000000', .18);
  // Step 8 is a translucent selection/focus tint in the public template.
  scale('primary', [faint, mix(surface,accent,.21), mix(seed,ink,.35),
    active, seed, hover, seed + '1f']);
  changes.set('button-primary-on','var(--ui-color-on-action-primary)');
  changes.set('color-on-action-primary',foreground);
  changes.set('checkbox-icon','var(--ui-color-on-action-primary)');
  if (label !== seed) {
    changes.set('color-text-action',label);
    for (const key of ['sidebar-item-fg-active','button-secondary-on-selected','radio-group-outlined-on-checked','table-sort-fg-active'])
      changes.set(key,'var(--ui-color-text-action)');
  }
  // Default charts have an independent palette. Rebuild all five stops for a custom seed.
  [mix(surface,accent,.45), mix(surface,accent,.74), accent, mix(accent,ink,.18),
    mix(accent,ink,.36)].forEach((value,i) => changes.set('color-chart-' + (i+1), value));

  return changes;
}
