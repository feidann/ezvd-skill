// Inspect the build, including convention routes and computed config, without executing app code.
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, posix } from 'node:path';

function umiRoutes(project, ts) {
  const file = join(project, 'src/.umi-production/core/route.tsx');
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  const components = new Map();
  let routes;
  function visit(node) {
    if (ts.isVariableDeclaration(node) && node.name.getText() === 'routes' && node.initializer) {
      const value = ts.isAsExpression(node.initializer) ? node.initializer.expression : node.initializer;
      if (ts.isObjectLiteralExpression(value)) routes = JSON.parse(value.getText());
    }
    if (ts.isPropertyAssignment(node) && node.name.text === 'routeComponents' &&
        ts.isObjectLiteralExpression(node.initializer)) {
      for (const field of node.initializer.properties) {
        if (!ts.isPropertyAssignment(field)) continue;
        const imports = [];
        function findImport(part) {
          if (ts.isCallExpression(part) && part.expression.kind === ts.SyntaxKind.ImportKeyword &&
              part.arguments.length && ts.isStringLiteral(part.arguments[0])) imports.push(part.arguments[0].text);
          ts.forEachChild(part, findImport);
        }
        findImport(field.initializer);
        if (imports.length === 1) components.set(field.name.text, imports[0]);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  if (!routes || !components.size) throw Error('无法解析 Umi 生产路由，请核对构建产物并人工检查页面入口');

  const paths = new Map();
  function pathOf(row) {
    if (row.path?.startsWith('/')) return row.path;
    const parent = routes[row.parentId];
    return posix.join(parent ? pathOf(parent) : '/', row.path || '');
  }
  // Index children own the URL shared with their parent outlet.
  const parents = new Set(Object.values(routes)
    .filter(row => routes[row.parentId] && pathOf(row) === pathOf(routes[row.parentId]))
    .map(row => row.parentId));
  for (const [id, row] of Object.entries(routes)) {
    if (row.isLayout || row.isWrapper || row.redirect || parents.has(id) || !components.has(id)) continue;
    const path = pathOf(row);
    const spec = components.get(id);
    if (spec === './EmptyRoute') continue;
    const entry = spec.startsWith('@/') ? resolve(project, 'src', spec.slice(2)) : resolve(dirname(file), spec);
    if (!paths.has(path)) paths.set(path, []);
    paths.get(path).push(entry);
  }
  return paths;
}

export function checkPageEntries(project, ts, requirements, issues) {
  const paths = umiRoutes(project, ts);
  const entries = [];
  const owners = new Map();
  const pages = new Set(requirements.map(row => row.pageRoute ?? row.route));
  if (!pages.size) issues.push({ reason: '缺少待核验的业务页面' });
  for (const route of pages) {
    const files = paths.get(route);
    if (files?.length !== 1) {
      issues.push({ route, reason: '未匹配到唯一的 Umi 业务页面，请核对路由模式、页面登记和生产构建' });
      continue;
    }
    const [file] = files;
    if (!statSync(file, { throwIfNoEntry: false })?.isFile()) {
      issues.push({ route, file: relative(project, file), reason: '页面入口文件不存在' });
      continue;
    }
    const entry = relative(realpathSync(project), realpathSync(file));
    entries.push({ route, entry });
    if (!owners.has(entry)) owners.set(entry, []);
    owners.get(entry).push(route);
  }
  for (const [entry, routes] of owners) {
    if (routes.length > 1) issues.push({ entry, routes, reason: '独立业务页面共用入口，请按业务拆分并分别注册' });
  }
  return entries;
}
