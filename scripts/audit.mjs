import { planRegions } from './region-plan.mjs';
import { checkPageEntries } from './page-entries.mjs';
import { isDeepStrictEqual } from 'node:util';
// Inspect actual JSX in a consumer project. Does not execute project source.
import { fileURLToPath } from 'node:url';
import { statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
const project = resolve(process.argv[2] || '.');
const local = createRequire(join(project, 'package.json'));
const ts = local('typescript');
const icons = new Set(readFileSync(join(dirname(local.resolve('@easyv/react-icons')), 'icons.d.ts'), 'utf8')
  .match(/\w+Circle(?:Outlined|Filled)/g));
const issues = [];
const used = new Set();
let hasBrand = false;
const planOnly = process.argv.includes('--plan') && !process.argv.includes('--scope');
const skillRoot = fileURLToPath(new URL('../', import.meta.url));
const counts = { Metric: 0, DataTable: 0 };
function scan(dir) {
  for (const entry of readdirSync(join(project, dir), { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const file = join(dir, entry.name);
    if (entry.isDirectory()) { scan(file); continue; }
    if (!/\.[jt]sx$/.test(file)) continue;
    const src = ts.createSourceFile(file, readFileSync(join(project, file), 'utf8'), ts.ScriptTarget.Latest, true);
    const names = new Map();
    const glyphs = new Set();
    const iconPackages = /^(?:@easyv\/react-icons|@ant-design\/icons|lucide-react|react-icons(?:\/.*)?|@tabler\/icons-react)$/;
    function flag(node, reason) {
      issues.push({ file, line: src.getLineAndCharacterOfPosition(node.getStart()).line + 1, reason });
    }
    for (const imp of src.statements.filter(ts.isImportDeclaration)) {
      const pkg = imp.moduleSpecifier.text;
      if (iconPackages.test(pkg)) {
        const bindings = imp.importClause?.namedBindings;
        if (bindings && ts.isNamespaceImport(bindings)) glyphs.add(bindings.name.text);
        for (const item of bindings?.elements || []) glyphs.add(item.name.text);
        if (imp.importClause?.name) glyphs.add(imp.importClause.name.text);
      }
      for (const spec of imp.importClause?.namedBindings?.elements || []) {
        const name = (spec.propertyName || spec.name).text;
        if (pkg === '@easyv/theme-variables-react') names.set(spec.name.text, name);
        if (pkg === '@easyv/react-icons' && !name.includes('Circle') && !/^(Right|Left|Up|Down)Outlined$/.test(name)) {
          const preferred = name.replace(/(Outlined|Filled)$/, 'Circle$1');
          if (icons.has(preferred)) flag(spec, name + ' → ' + preferred);
        }
      }
    }
    function visit(node) {
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const name = names.get(node.tagName.getText());
        if (name) used.add(name);
        if (name === 'SidebarBrand' || node.tagName.getText() === 'AppLayout') {
          hasBrand = true;
          function checkLogo(child) {
            if ((ts.isJsxOpeningElement(child) || ts.isJsxSelfClosingElement(child)) &&
                glyphs.has(child.tagName.getText().split('.')[0]))
              flag(child, '品牌标识禁止使用通用图标，提供独立品牌资产或文字标识');
            ts.forEachChild(child, checkLogo);
          }
          for (const attr of node.attributes.properties)
            if (ts.isJsxAttribute(attr) && ['logo','collapsedLogo'].includes(attr.name.text)) checkLogo(attr);
        }
        if (Object.hasOwn(counts, name)) {
          counts[name]++;
          const prop = name === 'Metric' ? 'animate' : 'framed';
          const attr = [...node.attributes.properties].reverse().find(x => ts.isJsxSpreadAttribute(x) || x.name.text === prop);
          if (!attr || ts.isJsxSpreadAttribute(attr) || (attr.initializer && attr.initializer.expression?.kind !== ts.SyntaxKind.TrueKeyword))
            flag(node, name + ' 请显式开启 ' + prop + ' 或记录例外');
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(src);
  }
}
if (!planOnly) scan('src');
function readRows(file, key) {
  const path = join(project, 'ezvd-assets', file);
  const rows = JSON.parse(readFileSync(path, 'utf8'))[key];
  if (!Array.isArray(rows) || !rows.length) {
    issues.push({ file, reason: key + ' 缺少页面记录' });
    return [];
  }
  return rows;
}
// Compare the page plan with observations from the browser, including alternate states.
function checkScope(requirements) {
  function index(rows, planned) {
    const entries = new Map();
    for (const row of rows) {
      const fields = ['route', 'module', 'presentation', ...(planned ? ['source', 'requirement'] : [])];
      const valid = value => typeof value === 'string' && value.trim().length > 0;
      if (!fields.every(field => valid(row?.[field])) || !Array.isArray(row.actions) || !row.actions.every(valid)) {
        issues.push({ reason: '缺少页面、模块、展示形式、操作列表或需求依据', row });
        continue;
      }
      const id = JSON.stringify([row.route, row.module]);
      if (planned) {
        if (!['direct', 'compose'].includes(row.mode)) {
          issues.push({ id, reason: row.mode === 'gap' ? '能力缺口未解决' : '缺少有效选型', detail: row.reason });
        } else {
          if (!valid(row.basis) || !/^(assets|layout)\//.test(row.basis) ||
              !resolve(skillRoot, row.basis).startsWith(skillRoot) ||
              !statSync(resolve(skillRoot, row.basis), { throwIfNoEntry: false })?.isFile())
            issues.push({ id, reason: '缺少有效的 Skill 参考文件' });
          if (row.mode === 'compose' && !valid(row.reason))
            issues.push({ id, reason: '缺少组合依据' });
          if (!Array.isArray(row.components) || !row.components.length || !row.components.every(valid))
            issues.push({ id, reason: '缺少组件清单' });
          else if (!planOnly) for (const component of row.components) {
            if (!used.has(component)) issues.push({ id, component, reason: '项目 JSX 未命中登记组件' });
          }
        }
      }
      if (entries.has(id)) issues.push({ reason: '同页模块登记重复', id });
      entries.set(id, row);
    }
    return entries;
  }
  const plan = index(requirements, true);
  const regions = planRegions(plan, issues);
  if (planOnly) return { planned: plan.size, regions };
  const seen = index(readRows('verification-report.json', 'rendered'), false);
  for (const [id, row] of seen) {
    const expected = plan.get(id);
    if (!expected) {
      issues.push({ id, reason: '出现未登记需求的模块' });
      continue;
    }
    if (expected.presentation !== row.presentation)
      issues.push({ id, reason: '展示形式不符', expected: expected.presentation, actual: row.presentation });
    for (const action of row.actions) {
      if (!expected.actions.includes(action)) issues.push({ id, reason: '额外操作', action });
    }
    for (const action of expected.actions) {
      if (!row.actions.includes(action)) issues.push({ id, reason: '缺少操作', action });
    }
  }
  for (const id of plan.keys()) {
    if (!seen.has(id)) issues.push({ id, reason: '需求未实现或缺少渲染证据' });
  }
  for (const region of regions) {
    const observation = seen.get(region.id);
    if (region.slot === 'records' && (region.scroll === 'table' || region.pagination !== 'none')) {
      for (const sample of region.pagination === 'none' ? ['long'] : ['long','single']) {
        const test = observation?.ledger?.find?.(r => r.id === region.id && r.sample === sample);
        if (test?.issues?.length !== 0 ||
            sample === 'long' && (region.scroll === 'table' && !(test.distance > 0) ||
              region.pagination !== 'none' && test.changed !== true))
          issues.push({ id: region.id, sample, reason: '需实测台账滚动和分页', detail: test?.issues });
      }
    }
    const report = observation?.inspection;
    const match = report?.evidence?.find(e => e.id === region.id && e.slot === region.slot);
    if (!match?.states?.length || report?.issues?.length !== 0 ||
        !isDeepStrictEqual(match.region, region))
      issues.push({ id: region.id, reason: '需按当前装配计划在对应面板重新核验', detail: report?.issues });
  }
  if (hasBrand) {
    const brand = JSON.parse(readFileSync(join(project,'ezvd-assets','verification-report.json'),'utf8')).brand;
    for (const mode of ['expanded','collapsed']) {
      const report = brand?.[mode];
      if (!brand?.source?.trim?.() || report?.issues?.length !== 0 ||
          !report?.evidence?.some?.(e => e.slot === 'brand' && e.states?.some?.(s => s.width > 0 && s.height > 0)))
        issues.push({ mode, reason: '请核对品牌来源并记录展开和收起的实际标识', detail: report?.issues });
    }
  }
  return { planned: plan.size, rendered: seen.size, inspected: regions.length };
}

let scope, pages;
const checkPages = process.argv.includes('--pages');
const withScope = planOnly || process.argv.includes('--scope');
if (withScope || checkPages) {
  try {
    const requirements = readRows('asset-registry.json', 'requirements');
    if (withScope) scope = checkScope(requirements);
    if (checkPages && planOnly) issues.push({ reason: '--pages 需在生产构建后执行，请与 --plan 分开运行' });
    else if (checkPages && requirements.length) pages = checkPageEntries(project, ts, requirements, issues);
  } catch (error) { issues.push({ reason: error.message }); }
}
const warnings = planOnly || Object.values(counts).some(Boolean) ? [] : ['未命中直接导入的 Metric 或 DataTable，按实际需求核对，无需补组件'];
console.log(JSON.stringify({ counts, scope, pages, warnings, issues }, null, 2));
if (issues.length) process.exitCode = 1;
