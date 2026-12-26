// The installed declaration entry is the source of truth for both queries and recipes.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export function compile(project, pkg, probe, labels = []) {
  const manifest = resolve(project, 'package.json');
  JSON.parse(readFileSync(manifest, 'utf8'));
  const req = createRequire(manifest);
  const ts = req('typescript');
  const file = resolve(project, '__ezvd_readonly_probe__.tsx');
  const options = {
    noEmit: true, strict: true, skipLibCheck: true, types: [],
    moduleResolution: ts.ModuleResolutionKind.Bundler ?? ts.ModuleResolutionKind.NodeJs,
    module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX
  };
  const host = ts.createCompilerHost(options);
  const entry = ts.resolveModuleName(pkg, file, options, host).resolvedModule;
  if (!entry || !/\.[cm]?tsx?$/.test(entry.resolvedFileName))
    throw Error('无法解析 ' + pkg + ' 的类型入口，请确认目标应用目录与已安装的依赖');
  const source = host.getSourceFile.bind(host);
  host.getSourceFile = (path, ...args) => path === file
    ? ts.createSourceFile(file, probe, options.target, true, ts.ScriptKind.TSX)
    : source(path, ...args);
  const program = ts.createProgram([file], options, host);
  const unit = program.getSourceFile(file);
  if (!unit) throw Error('无法创建类型检查上下文');
  const diagnostics = [...program.getSyntacticDiagnostics(unit), ...program.getSemanticDiagnostics(unit)];
  return {
    ts, unit, checker: program.getTypeChecker(),
    info: {
      version: entry.packageId?.version ?? null,
      types: entry.resolvedFileName,
      diagnostics: diagnostics.map(d => {
        const line = d.start == null ? -1 : unit.getLineAndCharacterOfPosition(d.start).line;
        const label = labels[line] ? '[' + labels[line] + '] ' : '';
        return label + 'TS' + d.code + ' ' + ts.flattenDiagnosticMessageText(d.messageText, ' ');
      })
    }
  };
}

function describe({ ts, checker, unit }, symbol, all) {
  const key = symbol.name;
  const type = checker.getTypeOfSymbolAtLocation(symbol, unit);
  const signature = type.getCallSignatures()[0];
  const format = t => checker.typeToString(t, undefined, ts.TypeFormatFlags.NoTruncation);
  if (type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown))
    throw Error(key + ' 缺少可靠的类型信息，请检查类型依赖');
  if (!signature || !/^[A-Z]/.test(key)) {
    return { kind: signature ? 'function' : 'value', type: format(type) };
  }
  const overloads = type.getCallSignatures().map(call => {
    const arg = call.getParameters()[0];
    if (!arg) return { required: [], props: {} };
    const props = checker.getTypeOfSymbolAtLocation(arg, unit);
    if (props.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown))
      throw Error(key + ' 的参数类型无法确认');
    return describeFields({ ts, checker, unit }, props, all);
  });
  const base = overloads[overloads.length - 1];
  if (overloads.length === 1) return { kind: 'component', ...base };
  const required = base.required.filter(k => overloads.every(shape => shape.required.includes(k)));
  return { kind: 'component', required, props: base.props, overloads };
}

function describeFields({ ts, checker, unit }, props, all) {
  const format = t => checker.typeToString(t, undefined, ts.TypeFormatFlags.NoTruncation);
  const fields = [];
  const required = [];
  for (const field of props.getProperties()) {
    const optional = Boolean(field.flags & ts.SymbolFlags.Optional);
    if (!optional) required.push(field.name);
    // Keep component-specific options and required fields concise by default.
    const inherited = field.declarations?.every(d =>
      /[\\/]@types[\\/]react[\\/]/.test(d.getSourceFile().fileName));
    if (!all && optional && inherited && field.name !== 'children') continue;
    const t = checker.getTypeOfSymbolAtLocation(field, unit);
    const values = (t.isUnion() ? t.types : [t]).filter(x => !(x.flags & ts.TypeFlags.Undefined));
    const literal = values.length && values.every(x => x.isStringLiteral() || x.isNumberLiteral());
    const note = ts.displayPartsToString(field.getDocumentationComment(checker));
    fields.push([field.name, {
      type: format(t),
      ...(literal && { values: values.map(x => x.value) }),
      ...(note && { note })
    }]);
  }
  return { required, props: Object.fromEntries(fields) };
}

function describeType(ctx, symbol, all) {
  const { ts, checker } = ctx;
  const t = checker.getDeclaredTypeOfSymbol(symbol);
  const type = checker.typeToString(t, undefined, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.InTypeAlias);
  const result = { kind: 'type', type };
  if (t.getCallSignatures().length === 0 && (t.flags & (ts.TypeFlags.Object | ts.TypeFlags.Intersection))
      && !checker.isArrayType(t) && !checker.isTupleType(t)) {
    Object.assign(result, describeFields(ctx, t, all));
  }
  return result;
}

export function query(pkg, action, args, checks = []) {
  const list = action === 'list';
  const keys = list ? [] : [...new Set((args.shift() ?? '').split(','))];
  if (keys.some(k => !/^[A-Za-z_$][\w$]*$/.test(k)))
    throw Error('请使用公开导出名，多个名称用英文逗号分隔');
  const project = args.length && !args[0].startsWith('--') ? args.shift() : '.';
  let all = false, props;
  while (args.length) {
    const flag = args.shift();
    if (!list && flag === '--all') all = true;
    else if (!list && flag === '--props' && keys.length === 1 && props === undefined) {
      props = JSON.parse(args.shift());
      if (!props || typeof props !== 'object' || Array.isArray(props)) throw Error('--props 需要一个 JSON 对象');
    } else throw Error('选项不适用 ' + flag + '，请查看 --help');
  }
  const probe = ['import * as ui from ' + JSON.stringify(pkg) + ';'];
  // Input has separate input and textarea call signatures. Parameters alone only sees the last.
  if (props !== undefined || checks.length) {
    probe.push('type Options<F> = F extends { (p: infer A): unknown; (p: infer B): unknown } ? A | B : never;');
  }
  if (props !== undefined) {
    if (!/^[A-Z]/.test(keys[0])) throw Error('--props 只支持单个组件');
    probe.push('type Props = Options<typeof ui.' + keys[0] + '>;',
      'const options: Partial<Props> = ' + JSON.stringify(props) + ';');
  }
  const labels = [];
  for (const { slot, component, props, bind = [] } of checks) {
    if (!keys.includes(component)) throw Error('未选中的组件 ' + component);
    const i = probe.length;
    labels[i] = slot + '/' + component;
    const fields = bind.map(k => JSON.stringify(k)).join(' | ') || 'never';
    // One line per slot keeps diagnostics associated with the correct use of a component.
    probe.push('type P' + i + ' = Options<typeof ui.' + component + '>; ' +
      'type Bound' + i + ' = Pick<P' + i + ', ' + fields + '>; ' +
      'const props' + i + ': Partial<P' + i + '> = ' + JSON.stringify(props) + ';');
  }
  const ctx = compile(project, pkg, probe.join('\n'), labels);
  const { checker, unit, info } = ctx;
  const ns = unit.statements[0].importClause.namedBindings.name;
  const entries = new Map(checker.getTypeAtLocation(ns).getProperties().map(s => [s.name, s]));
  const module = checker.getSymbolAtLocation(unit.statements[0].moduleSpecifier);
  if (!module) throw Error('类型入口无法解析');
  const typeEntries = new Map();
  for (const symbol of checker.getExportsOfModule(module)) {
    const target = symbol.flags & ctx.ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    if (!entries.has(symbol.name) && (target.flags & ctx.ts.SymbolFlags.Type))
      typeEntries.set(symbol.name, target);
  }
  const report = { package: pkg, ...info };
  if (list) {
    report.keys = [...entries.keys()].sort();
    report.typeKeys = [...typeEntries.keys()].sort();
  } else {
    report.entries = Object.create(null);
    for (const key of keys) {
      if (typeEntries.has(key)) {
        if (props !== undefined) throw Error('--props 需要组件名，当前名称为类型');
        report.entries[key] = {
          import: 'import type { ' + key + ' } from ' + JSON.stringify(pkg) + ';',
          ...describeType(ctx, typeEntries.get(key), all)
        };
        continue;
      }
      if (!entries.has(key)) {
        info.diagnostics.push('当前类型入口未导出 ' + key + '，可用 list 查询');
        continue;
      }
      const data = describe(ctx, entries.get(key), all);
      if (props !== undefined && data.kind !== 'component') throw Error('该导出不接受组件参数');
      report.entries[key] = {
        import: 'import { ' + key + ' } from ' + JSON.stringify(pkg) + ';',
        ...data,
        ...(key === 'DescList' && { note: '保留旧调用，新增详情优先选 InfoList' })
      };
    }
    if (props !== undefined) report.checkedProps = Object.keys(props);
  }
  return { ok: !info.diagnostics.length, ...report };
}
