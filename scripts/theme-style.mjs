// The host interprets the brief and presents the questions. The CLI only handles
// structured choices, without guessing a style from business names or keywords.
import { colorTokens, primaryColor } from './theme-colors.mjs';

const densities = {
  compact:     { label: '紧凑', height: 28, body: 12, line: 1.5,  spacing: 'tight', radius: 'small' },
  comfortable: { label: '标准', height: 32, body: 14, line: 1.55, spacing: 'normal', radius: 'normal' },
  spacious:    { label: '宽松', height: 36, body: 16, line: 1.6,  spacing: 'relaxed', radius: 'large' },
};
const spaces = {
  tight: [4,8,12,16,20,24],
  normal: [5,10,16,20,24,28],
  relaxed: [6,12,20,24,28,32],
};
// Compact controls, regular controls, panels.
const radii = { square: [0,0,0], small: [3,4,4], normal: [6,8,12], large: [8,12,16] };
// Transparent layers remain valid in multi-shadow declarations with inset borders.
const flat = '0 0 0 transparent';
const shadows = {
  flat: [flat, flat, flat],
  subtle: ['0 1px 2px rgb(0 0 0 / 6%)', '0 8px 24px rgb(0 0 0 / 10%), 0 2px 6px rgb(0 0 0 / 6%)', '0 1px 2px rgb(0 0 0 / 8%)'],
  elevated: ['0 3px 10px rgb(0 0 0 / 16%)', '0 12px 32px rgb(0 0 0 / 24%)', '0 2px 5px rgb(0 0 0 / 16%)'],
};
const modes = { light: '浅色', dark: '深色' };
const fields = { mode: modes, density: densities, spacing: spaces, radius: radii, elevation: shadows };
const prompts = [
  ['mode', '界面模式', modes],
  ['primary', '主色倾向', { blue: '科技蓝', teal: '青绿色', orange: '活力橙' }],
  ['density', '信息密度', Object.fromEntries(Object.entries(densities).map(([k,v]) => [k,v.label]))],
];

export function themeOptions(args) {
  const values = {};
  for (let i = 0; i < args.length; i += 2) {
    const flag = args[i], key = flag.slice(2), value = args[i+1]?.toLowerCase();
    if (!flag.startsWith('--') || (key !== 'primary' && !Object.hasOwn(fields,key)))
      throw Error('未知主题参数 ' + flag);
    if (!value || value.startsWith('--') || Object.hasOwn(values,key))
      throw Error('主题参数缺值或重复 ' + flag);
    if (key === 'primary') values.primary = primaryColor(value);
    else {
      if (!Object.hasOwn(fields[key],value)) throw Error(flag + ' 可选 ' + Object.keys(fields[key]).join('|'));
      values[key] = value;
    }
  }
  return values;
}

export function themePlan(args) {
  const skip = args.includes('--skip');
  const flags = [...args];
  if (skip) flags.splice(flags.indexOf('--skip'),1);
  const values = themeOptions(flags);
  const questions = skip ? [] : prompts.filter(([id]) => !Object.hasOwn(values,id))
    .map(([id,title,choices]) => ({
      id, title, options: Object.entries(choices).map(([value,label]) => ({label,value})),
    }));
  return { values, questions };
}

export function densityTokens(base, density, spacing = densities[density]?.spacing) {
  const values = new Map();
  const px = (key, n) => values.set(key, n + 'px');
  if (spacing) {
    const scale = spaces[spacing];
    scale.forEach((value,i) => px('space-' + (i+1),value));
    for (const key of ['layout-gap','density-row-padding','density-field-gap']) px(key,scale[2]);
  }
  if (!density) return values;
  const { height, body, line } = densities[density];
  px('density-row-height',height + 2 * spaces[spacing][1]);
  ['xs','mini','sm','lg','xl'].forEach((key,i) => px('control-height-' + key, height + (i-2)*4));
  px('ref-font-size-body-mini',body);
  px('ref-font-size-body-small',body+2);
  px('font-size-body',body);
  for (const key of ['xs','mini','sm','lg']) px('font-size-control-' + key, key === 'lg' ? body+2 : body);
  values.set('line-height-body',line);
  const baseSize = Number(base.match(/--ui-ref-font-size-body-mini:\s*(\d+)px;/)?.[1] ?? 12);
  for (const [,key,size] of base.matchAll(/--ui-([\w-]*icon-size-[\w-]+):\s*(\d+)px;/g))
    px(key,Number(size)+body-baseSize);
  return values;
}

export function initialTheme(template, args) {
  const { mode = 'light', primary, density, spacing, radius = densities[density]?.radius, elevation } = themeOptions(args);
  const changes = densityTokens(template, density, spacing);
  if (radius) {
    const [small,control,panel] = radii[radius];
    for (const key of ['radius-control-xs','radius-control-mini']) changes.set(key,small + 'px');
    for (const key of ['radius-control-sm','radius-control-lg','radius-menu']) changes.set(key,control + 'px');
    for (const key of ['radius-floating','radio-group-segmented-track-radius']) changes.set(key,panel + 'px');
  }
  if (elevation) {
    const [card,overlay,button] = shadows[elevation];
    changes.set('shadow-control',card);
    changes.set('shadow-floating',overlay);
    for (const role of ['primary','danger']) changes.set('button-' + role + '-shadow',button);
    if (elevation === 'flat') changes.set('switch-thumb-shadow',flat);
  }
  const colored = mode === 'dark' || primary !== undefined;
  if (colored) for (const [key,value] of colorTokens(mode,primary)) changes.set(key,value);
  const css = template.replace(/^(  --ui-([\w-]+): )[^;]+;/gm, (line,prefix,key) => {
    if (!changes.has(key)) return line;
    const value = changes.get(key);
    changes.delete(key);
    return prefix + value + ';';
  });
  if (changes.size) throw Error('基础主题缺少变量 ' + Array.from(changes).join(', '));
  return colored ? css.replace('[data-ui-theme="project"] {', '[data-ui-theme="project"] {\n  color-scheme: ' + mode + ';') : css;
}
