// Project-local importer. The CLI and the development server use the same writer.
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { parse, generate, walk } = require('css-tree');
const { unzipSync } = require('fflate');

const limit = 512 * 1024;
const directory = path.resolve(__dirname, '../src/theme');
const target = path.join(directory, 'custom.css');
const selector = '[data-ui-theme="project"]';

function declarations(source, isBase = false) {
  const tokens = new Map();
  const css = source.replace(/^\uFEFF/, '').trim().replace(/^@charset\s+["']utf-8["']\s*;/i, '');
  const ast = parse(css, { parseCustomProperty: true, onParseError() { throw Error('CSS 语法无效'); } });
  let id;
  for (const rule of ast.children) {
    if (rule.type === 'Comment') continue;
    if (rule.type !== 'Rule') throw Error('只允许主题变量，不支持 @ 规则');
    const match = /^\[data-ui-theme=["']?([a-z0-9_-]{1,64})["']?\]$/.exec(generate(rule.prelude));
    if (!match || (id && id !== match[1])) throw Error('请仅使用一个 data-ui-theme 主题标识');
    id = match[1];
    for (const decl of rule.block.children) {
      if (isBase && decl.type === 'Declaration' && decl.property === 'color-scheme' &&
          ['light','dark'].includes(generate(decl.value))) continue;
      if (decl.type !== 'Declaration' || !/^--ui-[a-z0-9-]+$/.test(decl.property) || decl.important)
        throw Error('只允许 --ui-* 变量');
      if (tokens.has(decl.property)) throw Error('重复变量 ' + decl.property);
      walk(decl.value, node => {
        if (['Url','Raw','Brackets'].includes(node.type) ||
            (node.type === 'Function' && !/^(var|calc|clamp|min|max|rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|color|color-mix|linear-gradient|radial-gradient|cubic-bezier|blur|saturate|brightness|contrast|drop-shadow|steps)$/i.test(node.name)))
          throw Error('不支持外部资源或未知表达式');
      });
      const value = generate(decl.value).trim();
      if (/[\\{};<>]/.test(value) || /\/\*/.test(value)) throw Error('变量值无效 ' + decl.property);
      tokens.set(decl.property, value);
    }
  }
  if (!id) throw Error('缺少主题选择器');
  return { id, tokens };
}

function unpack(bytes, format) {
  if (!bytes.length || bytes.length > (format === 'zip' ? 2 : 1) * limit) throw Error('文件为空或超出大小限制');
  if (format === 'css') return declarations(bytes.toString('utf8')).tokens;
  let manifest, css;
  if (format === 'zip') {
    const names = new Set();
    const files = unzipSync(bytes, { filter(entry) {
      if (!['theme.json','theme.css'].includes(entry.name) || names.has(entry.name) || entry.originalSize > limit)
        throw Error('ZIP 仅支持根目录的 theme.json 和 theme.css，单文件不超过 512 KB');
      names.add(entry.name);
      return true;
    } });
    if (names.size !== 2) throw Error('ZIP 需要 theme.json 及 theme.css');
    manifest = JSON.parse(Buffer.from(files['theme.json']).toString('utf8'));
    if (manifest.formatVersion !== 1 || manifest.css !== 'theme.css') throw Error('主题清单版本或 CSS 入口无效');
    css = Buffer.from(files['theme.css']).toString('utf8');
  } else if (format === 'json') {
    manifest = JSON.parse(bytes.toString('utf8'));
    css = manifest.cssText ?? manifest.css;
    if (manifest.tokens && typeof manifest.tokens === 'object' && !Array.isArray(manifest.tokens)) {
      const entries = Object.entries(manifest.tokens);
      if (entries.some(([k,v]) => !/^--ui-[a-z0-9-]+$/.test(k) || typeof v !== 'string' || /[;{}]/.test(v))) throw Error('tokens 格式错误');
      css = selector + '{' + entries.map(([k,v]) => k + ':' + v + ';').join('') + '}';
      return declarations(css).tokens;
    }
  } else throw Error('请选择 CSS、JSON 或 ZIP');
  if (typeof css !== 'string') throw Error('缺少 CSS 内容');
  const parsed = declarations(css);
  if (manifest.id !== parsed.id) throw Error('主题标识不匹配');
  return parsed.tokens;
}

function defaults() {
  if (fs.realpathSync(directory) !== directory) throw Error('主题目录不能使用符号链接');
  return declarations(fs.readFileSync(path.join(directory, 'base.css'), 'utf8'), true).tokens;
}
function template() {
  return ['/* 填写需要覆盖的值，空项使用项目基础值。上传会替换上一次配置。 */', selector + ' {',
    ...Array.from(defaults().keys(), key => '  ' + key + ': ;'), '}', ''].join('\n');
}
function save(bytes, format) {
  const base = defaults();
  const changes = unpack(bytes, format);
  const rows = [];
  for (const [key,value] of changes) {
    if (!value) continue;
    if (!base.has(key)) throw Error('未知主题变量 ' + key);
    base.set(key, value);
    rows.push('  ' + key + ': ' + value + ';');
  }
  if (!rows.length) throw Error('请至少填写一个主题变量');
  const active = new Set(), done = new Set();
  function check(key) {
    if (!base.has(key)) throw Error('未定义的主题变量 ' + key);
    if (active.has(key)) throw Error('循环引用 ' + key);
    if (done.has(key)) return;
    active.add(key);
    for (const ref of base.get(key).matchAll(/var\(\s*([\w-]+)/gi)) check(ref[1]);
    active.delete(key);
    done.add(key);
  }
  for (const key of base.keys()) check(key);
  const content = [selector + ' {', ...rows, '}', ''].join('\n');
  if (Buffer.byteLength(content) > limit) throw Error('主题文件过大');
  const temp = target + '.' + randomUUID() + '.tmp';
  try {
    fs.writeFileSync(temp, content, {flag: 'wx'});
    fs.renameSync(temp, target);
  } finally { fs.rmSync(temp, { force: true }); }
  return rows.length;
}

function middleware(req, res, next) {
  if (process.env.NODE_ENV !== 'development' || req.url !== '/__ezvd/theme') return next();
  const host = req.headers.host || '';
  const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  const fail = (status, msg) => { res.statusCode = status; res.end(msg); };
  if (!local || !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)) return fail(403,'仅限本机开发');
  if (req.method === 'GET') {
    res.setHeader('Content-Disposition', 'attachment; filename="theme-template.css"');
    return res.end(template());
  }
  const format = req.headers['x-ezvd-theme'];
  if (req.method !== 'POST' || !['css','json','zip'].includes(format) ||
      req.headers.origin !== (req.socket.encrypted ? 'https://' : 'http://') + host ||
      req.headers['content-type'] !== 'application/octet-stream') return fail(403,'请从本地项目上传');
  const chunks = [];
  let total = 0;
  req.on('data', chunk => {
    total += chunk.length;
    if (total <= limit * 2) chunks.push(chunk);
    else if (!res.writableEnded) fail(413,'主题文件过大');
  });
  req.on('end', () => {
    if (res.writableEnded) return;
    try { res.end('主题已写入项目，共 ' + save(Buffer.concat(chunks), format) + ' 项'); }
    catch (err) { fail(400, err.code ? '主题写入失败，请检查项目目录和权限' : err.message); }
  });
}

module.exports = function projectTheme(api) {
  if (process.env.NODE_ENV === 'development') api.addBeforeMiddlewares(() => [middleware]);
};
module.exports.middleware = middleware;
module.exports.save = save;
module.exports.template = template;
if (require.main === module) {
  const file = process.argv[2];
  if (!file || process.argv.length !== 3) throw Error('请指定一个 CSS、JSON 或 ZIP 文件');
  if (fs.statSync(file).size > limit * 2) throw Error('主题文件过大');
  console.log('已替换 src/theme/custom.css，共 ' + save(fs.readFileSync(file),path.extname(file).slice(1).toLowerCase()) + ' 项');
}
