import { densityTokens, initialTheme, themeOptions } from './theme-style.mjs';
import { renameSync, writeFileSync, existsSync, readFileSync, realpathSync, mkdirSync, copyFileSync, constants, lstatSync, statSync } from 'node:fs';
import { join, resolve, extname, dirname } from 'node:path';
import { randomUUID, createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../layout/prolayout/theme/', import.meta.url));
const files = ['base.css', 'custom.css', 'index.ts', 'ThemeTools.tsx', 'project-theme.cjs'];

// The first project writer only accepts token declarations. It remains usable
// for already generated projects without a native color-scheme declaration.
function compatibleWriter(file, baseCss) {
  const actual = readFileSync(file);
  if (actual.equals(readFileSync(join(source, 'project-theme.cjs')))) return true;
  return !baseCss.includes('color-scheme:') &&
    createHash('sha256').update(actual).digest('hex') === 'a649e56eea6263d21cb2d700e2543c46ab4fad7a840016a7a6c47d74c2630b3d';
}

export function projectTheme(action, dir, file, options = []) {
  if (!dir || !['init','import','density','check'].includes(action) || (['import','density'].includes(action)) !== Boolean(file))
    throw Error('用法 theme init <项目目录> 或 theme import <项目目录> <主题文件> 或 theme density <项目目录> <档位>');
  const root = realpathSync(dir);
  if (root === resolve(source,'../../..') || !existsSync(join(root,'package.json'))) throw Error('请指定含 package.json 的业务项目');
  const paths = files.map(name => join(root, name.endsWith('.cjs') ? 'scripts' : 'src/theme', name));
  const baseCss = action === 'init' && initialTheme(readFileSync(join(source,'base.css'),'utf8'), options);
  const missing = [];
  for (const path of paths) {
    for (let part = path; part !== root; part = dirname(part)) {
      if (lstatSync(part, {throwIfNoEntry:false})?.isSymbolicLink()) throw Error('路径含符号链接 ' + part);
    }
    if (!existsSync(path)) missing.push(path);
    else if (action === 'init' && path === paths[0]) {
      if (options.length && readFileSync(path,'utf8') !== baseCss)
        throw Error('项目已有不同的 base.css，保留原文件。更换基础主题前请核对现有定制。');
    } else if (action === 'init' && path !== paths[1]) {
      const same = path === paths.at(-1)
        ? compatibleWriter(path, existsSync(paths[0]) ? readFileSync(paths[0], 'utf8') : baseCss)
        : readFileSync(path).equals(readFileSync(join(source,files[paths.indexOf(path)])));
      if (!same) throw Error('已存在不同文件，请手动合并 ' + path);
    }
  }
  if (action === 'init') {
    for (const path of missing) {
      mkdirSync(dirname(path), { recursive:true });
      if (path === paths[0]) writeFileSync(path, baseCss, {flag:'wx'});
      else copyFileSync(join(source,files[paths.indexOf(path)]), path, constants.COPYFILE_EXCL);
    }
    console.log(JSON.stringify({created:missing, next:'安装开发依赖 css-tree 和 fflate，注册本地插件并在应用入口接入项目主题，详见 layout/prolayout/theme/integration.md'}));
    return;
  }
  if (missing.length) throw Error('缺少项目文件，请先执行 theme init 或手动合并 '+missing.join(', '));
  if (action === 'density') return setDensity(paths[0], paths[1], file);
  const fromApp = createRequire(join(root, 'package.json'));
  if (action === 'check') {
    const templateTokens = readFileSync(paths[0], 'utf8').match(/--ui-[a-z0-9-]+\s*:/g)?.length;
    if (!templateTokens) throw Error('项目基础主题没有可用变量');
    for (const name of ['css-tree','fflate','@easyv/theme-variables-styles','@easyv/react-icons']) fromApp.resolve(name);
    return { templateTokens, files: paths };
  }
  if (!compatibleWriter(paths.at(-1), readFileSync(paths[0], 'utf8')))
    throw Error('项目写入脚本版本不同，请核对后使用工程内的导入命令');
  if (statSync(file).size > 1024 * 1024) throw Error('主题文件过大');
  const importer = fromApp(paths.at(-1));
  const count = importer.save(readFileSync(file), extname(file).slice(1).toLowerCase());
  console.log(JSON.stringify({saved:join(root,'src/theme/custom.css'), count}));
}

// Keep imported overrides intact. Reset removes only the block we own.
function setDensity(basePath, path, level) {
  if (level !== 'reset') level = themeOptions(['--density', level]).density;
  const start = '/* ezvd-density:start */', end = '/* ezvd-density:end */';
  const current = readFileSync(path, 'utf8');
  const parts = current.split('\n' + start);
  if (parts.length > 2 || parts[0].includes(start) || parts[0].includes(end) ||
      (parts.length === 2 && (!parts[1].trimEnd().endsWith(end) || parts[1].split(end).length !== 2)))
    throw Error('密度区块已手动修改，请核对 custom.css');
  let next = parts[0];
  if (level !== 'reset') {
    const base = readFileSync(basePath, 'utf8');
    const values = densityTokens(base, level);
    const rows = Array.from(values, ([key,value]) => {
      if (!base.includes('--ui-' + key + ':')) throw Error('项目主题缺少 ' + key);
      return '  --ui-' + key + ': ' + value + ';';
    });
    next += ['\n' + start, '[data-ui-theme="project"] {', ...rows, '}', end, ''].join('\n');
  }
  if (current !== next) {
    const temp = path + '.' + randomUUID() + '.tmp';
    writeFileSync(temp, next, { flag:'wx' });
    renameSync(temp, path);
  }
  console.log(JSON.stringify({saved:path, density:level, changed:current !== next}));
}
