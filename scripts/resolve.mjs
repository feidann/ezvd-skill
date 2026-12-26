#!/usr/bin/env node
import { themePlan } from './theme-style.mjs';
import { projectTheme } from './theme.mjs';
import { assemble } from './assembly.mjs';
import { compile, query } from './registry.mjs';
import { readFileSync } from 'node:fs';

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const catalog = read(new URL('../assets/module/timeline-recipes.json', import.meta.url));

const recipes = {
  ...read(new URL('../assets/module/dashboard-recipes.json', import.meta.url)),
  ...read(new URL('../assets/module/list-recipes.json', import.meta.url)),
  ...read(new URL('../assets/module/form-detail-recipes.json', import.meta.url)),
  ...read(new URL('../assets/module/account-result-recipes.json', import.meta.url)),
  ...catalog.recipes,
  ...read(new URL('../assets/module/recipes.json', import.meta.url)),
};

function checkData(body, data) {
  const array = (value, path) => {
    if (!Array.isArray(value)) throw Error(path + ' 必须为数组');
    const ids = new Set();
    for (const [i, row] of value.entries()) {
      if (!row || !['number', 'string'].includes(typeof row.id) || !String(row.id).trim())
        throw Error(path + '[' + i + '] 缺少有效 id');
      if (ids.has(String(row.id))) throw Error(path + ' 内的 id 必须唯一');
      ids.add(String(row.id));
    }
    return value;
  };
  const required = (value, path) => {
    if (!['string', 'number'].includes(typeof value) || !String(value).trim()) throw Error(path + ' 需要文本或数字');
  };
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error('需要 Timeline 数据对象');
  const { variant } = body.props;
  if (data.variant !== undefined && data.variant !== variant) throw Error('variant 与装配不匹配');
  for (const key of ['groups', 'items', 'children']) {
    if (key !== body.data && Object.hasOwn(data, key)) throw Error(variant + ' 不接收 ' + key);
  }
  const list = array(data[body.data], body.data);
  const flag = (value, path) => {
    if (value !== undefined && typeof value !== 'boolean') throw Error(path + ' 必须为布尔值');
  };
  if (variant === 'grouped') {
    let count = 0;
    list.forEach((group, i) => {
      const path = 'groups[' + i + ']';
      required(group.label, path + '.label');
      flag(group.active, path + '.active');
      const events = array(group.items, path + '.items');
      events.forEach((e, j) => {
        const event = path + '.items[' + j + ']';
        required(e.title, event + '.title');
        flag(e.highlighted, event + '.highlighted');
      });
      count += events.length;
    });
    return count;
  }
  list.forEach((item, i) => {
    required(item.title, 'items[' + i + '].title');
    if (!['done', 'current', 'pending', 'danger'].includes(item.state))
      throw Error('items[' + i + '].state 无效');
  });
  return list.length;
}

function inspect(project, recipe, owner) {
  const { body, extra, empty } = recipe.slots;
  const names = [recipe.container.component, body.component, empty.component, ...owner];
  if (extra.component && !names.includes(extra.component)) names.push(extra.component);
  const probe = [
    'import { ' + names.join(', ') + ', type ' + body.type + ' } from "' + catalog.package + '";',
    'declare const rows: readonly ' + body.type + '[];',
    'const example = <Card {...' + JSON.stringify(recipe.container.props) + '} title="记录" ' +
      (extra.component ? 'extra={<Badge size="' + extra.props.size + '">1/2</Badge>}' : 'description="时间范围" extra="记录数"') + '>',
    '<Timeline variant="' + body.props.variant + '" ' + body.data + '={rows} />',
    '<Empty>暂无记录</Empty></Card>;',
    ...names.map(name => 'const assert' + name + ': 0 extends (1 & typeof ' + name + ') ? never : true = true;')
  ].join('\n');
  return { ...compile(project, catalog.package, probe).info, exportsChecked: names };
}

const help = `用法  node resolve.mjs <命令> [项目目录] [选项]

  recipes [Demo路由]                 列出装配 key，可按路由筛选
  recipe <key>                      查看装配，不检查项目
  recipe <key> <目录>                核对组件与固定参数
  recipes analysis
  recipes workspace
  recipe workspace-summary .
  recipe trend-comparison . --slot granularity=Select
  recipe allocation-flow . --data links.json
  recipe project-overview-table . --omit filters,open
  recipes table-list
  recipes task-ledger
  recipe ledger-table . --data ledger.json
  recipes search-projects
  recipe application-card . --include status,openAction,favorite
  recipe collection-panel . --include filter --slot filter=RadioGroup
  recipe task-flow . --data flow.json
  recipe task-distribution . --data modules.json
  recipe basic-form . --slot controls=Input,Select
  recipe member-directory . --omit online,action
  recipes account-center
  recipes account-settings
  recipe article-list . --omit container
  recipe notification-matrix . --data notices.json
  recipe result-success . --omit print
  recipe exception-500 . --omit refresh
  recipes advanced-form
  recipes profile-basic
  recipe advanced-form . --omit avatar,records
  recipe step-form . --data steps.json
  recipe resource-ledger . --data resources.json
  recipe quota-usage . --data quotas.json
  recipe detail-header . --omit decision
  recipe subscription-plan . --slot terms=DescList
  theme [目录]                       核对组件公开入口及项目主题文件
  theme plan [风格参数] [--skip]      只读，返回已知值和仍需询问的风格问题
  theme init <目录> [风格参数]         创建项目主题
    --mode light|dark  --primary 色名或HEX  --density compact|comfortable|spacious
    --spacing tight|normal|relaxed  --radius square|small|normal|large  --elevation flat|subtle|elevated
  theme density <目录> compact|comfortable|spacious|reset  调整项目本地密度
  theme import <目录> <文件>          校验后替换项目自定义主题
  list [目录]                        列出当前包的公开值和类型导出
  get Badge,Card [目录]              查看实际导入、必填项、组件参数与可选值
  get TimelineGroup [目录]           查询公开数据类型及字段
  get Badge [目录] --all             同时显示继承的 React 原生属性
  get Badge [目录] --props '{"size":"xs"}'  检查单个组件的部分 JSON 参数
  team-activity <目录> [--data 文件]  核对团队动态组合
  approval-flow <目录> [--owner Avatar,Badge] [--data 文件]  核对审批组合

目录指应用 package.json 所在位置，list 和 get 默认使用当前目录。
需项目可解析 TypeScript 和组件包。仅 theme init/import/density 写入项目，其余命令只读。
退出码  0 通过  1 缺失导出或类型不匹配  2 输入或环境异常`;

function main([key, ...rest]) {
  if (!key || key === '--help' || key === '-h') return console.log(help);
  if (key === 'theme') {
    if (rest[0] === 'plan') return console.log(JSON.stringify(themePlan(rest.slice(1)), null, 2));
    if (rest[0] === 'init') return projectTheme('init', rest[1], undefined, rest.slice(2));
    if (rest[0] === 'import' || rest[0] === 'density') {
      if (rest.length !== 3) throw Error('主题命令参数错误');
      return projectTheme(...rest);
    }
    if (rest.length > 1) throw Error('theme 检查只接受一个项目目录');
    const report = query(catalog.package, 'get', ['UiTheme,Dropdown,DropdownItem,Button,message', ...rest]);
    report.projectTheme = projectTheme('check', rest[0] ?? '.');
    console.log(JSON.stringify(report, null, 2));
    if (!report.ok) process.exitCode = 1;
    return;
  }
  if (key === 'list' || key === 'get') {
    const report = query(catalog.package, key, rest);
    console.log(JSON.stringify(report, null, 2));
    if (!report.ok) process.exitCode = 1;
    return;
  }
  if (key === 'recipes') {
    const route = rest[0] === 'workplace' ? 'workspace' : rest[0];
    if (rest.length > 1) throw Error('recipes 只接受一个可选路由');
    const items = Object.entries(recipes)
      .filter(([, r]) => !route || r.routes.includes(route))
      .map(([key, { title, module, routes, spec }]) => ({ key, title, module, routes, spec }));
    if (route && !items.length) throw Error('该路由暂无装配规则 ' + route);
    return console.log(JSON.stringify({ recipes: items }, null, 2));
  }
  if (key === 'recipe') {
    // Keep legacy commands working without duplicating entries in the catalog.
    const name = rest.shift()?.replace(/^workplace-(actions|summary)$/, 'workspace-$1');
    if (!Object.hasOwn(recipes, name)) throw Error('未知装配，请运行 recipes 查看可用 key');
    const project = rest[0]?.startsWith('--') ? undefined : rest.shift();
    if (Object.hasOwn(catalog.recipes, name)) {
      if (project) return main([name, project, ...rest]);
      if (rest.length) throw Error('校验时间线选项需要指定项目目录');
      return console.log(JSON.stringify({ key: name, checked: false, package: catalog.package, recipe: recipes[name] }, null, 2));
    }
    const report = assemble(catalog.package, name, recipes[name], project, rest);
    console.log(JSON.stringify(report, null, 2));
    if (report.ok === false) process.exitCode = 1;
    return;
  }
  const [project, ...args] = rest;
  if (!Object.hasOwn(catalog.recipes, key) || !project)
    throw Error('命令或项目目录无效，请查看 --help');
  const recipe = catalog.recipes[key];
  let owner = [], count;
  for (let i = 0; i < args.length; i += 2) {
    const value = args[i + 1];
    if (!value) throw Error('缺少选项值');
    if (args[i] === '--owner') {
      owner = [...new Set(value.split(','))];
      if (!owner.every(x => recipe.slots.owner?.allowed.includes(x))) throw Error('owner 候选超出范围');
    } else if (args[i] === '--data') count = checkData(recipe.slots.body, read(value));
    else throw Error('未知选项 ' + args[i]);
  }
  const api = inspect(project, recipe, owner);
  const ok = !api.diagnostics.length;
  console.log(JSON.stringify({ok, key, checked: true, package: catalog.package, ...api, recipe, count,
    render: count == null ? undefined : count ? 'body' : 'empty'}, null, 2));
  if (!ok) process.exitCode = 1;
}
try { main(process.argv.slice(2)); }
catch (e) {
  console.error(JSON.stringify({ok: false, error: e.message}));
  process.exitCode = 2;
}
