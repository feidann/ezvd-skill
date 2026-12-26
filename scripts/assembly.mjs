// Resolve named slots before asking TypeScript about the selected components.
import { readFileSync } from 'node:fs';
import { checkChartRows } from './dashboard-data.mjs';
import { listChecks } from './list-data.mjs';
import { formDetailChecks } from './form-detail-data.mjs';
import { accountChecks } from './account-data.mjs';
import { query } from './registry.mjs';

const sampleChecks = { ...formDetailChecks, ...accountChecks };

function options(slots, args, canCheckData) {
  let dataPath, included;
  const choices = new Map();
  const omitted = new Set();
  for (let i = 0; i < args.length; i += 2) {
    const flag = args[i], value = args[i + 1];
    if (!value) throw Error(flag + ' 缺少参数');
    if (flag === '--data' && canCheckData) {
      if (dataPath) throw Error('--data 重复指定');
      dataPath = value;
    } else if (flag === '--include') {
      if (included) throw Error('--include 重复指定');
      included = new Set();
      for (const name of value === 'none' ? [] : value.split(',')) {
        if (!Object.hasOwn(slots, name) || !slots[name].optional || slots[name].wrapper)
          throw Error(name + ' 不是可选内容插槽');
        for (let parent = name; parent; parent = slots[parent].parent) {
          if (included.has(parent)) break;
          included.add(parent);
        }
      }
    } else if (flag === '--omit') {
      for (const name of value.split(',')) {
        if (!Object.hasOwn(slots, name) || !slots[name].optional)
          throw Error(name + ' 不存在或不能省略');
        omitted.add(name);
      }
    } else if (flag === '--slot') {
      const [name, list, ...extra] = value.split('=');
      if (!Object.hasOwn(slots, name) || slots[name].kind !== 'choice' || !list || extra.length)
        throw Error('请使用可选插槽名=组件名，当前输入为 ' + value);
      if (choices.has(name)) throw Error(name + ' 重复指定');
      const selected = [...new Set(list.split(','))];
      const { allowed, multiple } = slots[name];
      if ((!multiple && selected.length > 1) || selected.some(c => !allowed.includes(c)))
        throw Error(name + ' 可选范围为 ' + allowed.join(','));
      choices.set(name, selected);
    } else throw Error('未知选项 ' + flag);
  }
  if (included && omitted.size) throw Error('--include 与 --omit 不能同时使用');
  for (const [name, slot] of Object.entries(slots)) {
    if (slot.optional && (included ? !included.has(name) : slot.defaultOff)) omitted.add(name);
  }
  for (const [name, slot] of Object.entries(slots).reverse()) {
    if (slot.wrapper && !Object.entries(slots).some(([id, child]) => child.parent === name && !omitted.has(id)))
      omitted.add(name);
  }
  return { choices, omitted, dataPath };
}

export function assemble(pkg, key, recipe, project, args) {
  const { slots } = recipe;
  const listCheck = Object.hasOwn(listChecks, key) && listChecks[key];
  const sampleCheck = Object.hasOwn(sampleChecks, key) && sampleChecks[key];
  const { choices, omitted, dataPath } = options(slots, args, sampleCheck || listCheck || slots.chart?.component === 'Chart');
  const plan = {};
  const checks = [];
  for (const [name, slot] of Object.entries(slots)) {
    if (slot.parent && !Object.hasOwn(plan, slot.parent) && !omitted.has(slot.parent))
      throw Error(name + ' 需要已定义的父插槽 ' + slot.parent);
    if (omitted.has(name) || omitted.has(slot.parent)) {
      if (choices.has(name)) throw Error(name + ' 已省略，不能指定组件');
      omitted.add(name);
      continue;
    }
    if (slot.kind === 'content') {
      plan[name] = slot;
      continue;
    }
    if (!['fixed', 'choice'].includes(slot.kind)) throw Error('无法解析插槽 ' + name);
    const fixed = slot.kind === 'fixed';
    const selected = fixed ? [slot.component] : choices.get(name) ?? slot.default;
    if (!selected?.length || (!fixed && selected.some(c => !slot.allowed.includes(c))))
      throw Error(name + ' 未指定有效组件');
    const parts = selected.map(component => {
      const props = (fixed ? slot.props : slot.presets?.[component]) ?? {};
      const bind = slot.bindByComponent?.[component] ?? slot.bind;
      const part = { component, props, ...(slot.when && { when: slot.when }), ...(slot.renderer && { renderer: slot.renderer }), ...(bind && { bind }) };
      if (slot.targetByComponent) {
        const target = slot.targetByComponent[component];
        if (!target) throw Error(name + ' 缺少 ' + component + ' 的目标插槽');
        part.target = target;
      }
      checks.push({ slot: name, ...part });
      return part;
    });
    plan[name] = { kind: slot.kind, ...(slot.parent && { parent: slot.parent }), parts };
  }
  for (const group of recipe.exclusive ?? []) {
    if (group.filter(name => Object.hasOwn(plan, name)).length > 1)
      throw Error('互斥插槽不能同时启用 ' + group.join(','));
  }
  const names = [...new Set(checks.map(c => c.component))];
  const result = { key, package: pkg, recipe, plan, omitted: [...omitted] };
  if (dataPath) {
    if (!project) throw Error('校验数据需要指定项目目录');
    const rows = JSON.parse(readFileSync(dataPath, 'utf8'));
    if (sampleCheck) {
      result.dataCheck = sampleCheck(rows, plan);
    } else if (listCheck) {
      if (!Array.isArray(rows)) throw Error('请提供列表数据对应的 JSON 数组');
      result.dataCheck = { count: rows.length, render: rows.length ? 'body' : 'empty', ...listCheck(rows, plan) };
    } else {
      result.dataCheck = checkChartRows(slots.chart.props.type, rows);
    }
  }
  if (!project) return { ...result, checked: false, components: names };
  const report = query(pkg, 'get', [names.join(','), project], checks);
  const { version, types, diagnostics, entries } = report;
  const required = {};
  for (const name of names) {
    if (!entries[name]) continue;
    if (entries[name].kind !== 'component') diagnostics.push(name + ' 不是可用的组件');
    else if (entries[name].required.length) required[name] = entries[name].required;
  }
  const ok = !diagnostics.length;
  return { ...result, checked: true, ok, version, types, exportsChecked: names, required, diagnostics,
    ...(ok && { import: 'import { ' + names.join(', ') + ' } from ' + JSON.stringify(pkg) + ';' }) };
}
