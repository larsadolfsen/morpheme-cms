import { existsSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { parseSync } from 'vite';
import { APP_API } from './contracts.mjs';
import { SANDBOX_IMPORTS } from './public-imports.mjs';

/** The files of an app the Worker imports (worker/apps.js). */
const SERVER_ENTRIES = Object.freeze(['worker.js', 'texts.ts']);

const IMPORTS = new Set(['@morphemecms/cms/gateway', '@app/self', ...SANDBOX_IMPORTS]);
const FILE = /\.(?:js|mjs|ts|mts|json)$/;
const GLOBALS = new Set(
  `AbortController AbortSignal AggregateError Array ArrayBuffer BigInt BigInt64Array BigUint64Array Blob Boolean
  CompressionStream DOMException DataView Date DecompressionStream Error EvalError Event EventTarget File Float32Array
  Float64Array FormData Headers Infinity Int16Array Int32Array Int8Array Intl JSON Map Math NaN Number Object Promise
  RangeError ReadableStream ReferenceError RegExp Request Response Set String Symbol SyntaxError TextDecoder
  TextDecoderStream TextEncoder TextEncoderStream TransformStream TypeError URIError URL URLPattern URLSearchParams
  Uint16Array Uint32Array Uint8Array Uint8ClampedArray WeakMap WeakRef WeakSet WritableStream arguments atob btoa
  clearInterval clearTimeout console crypto decodeURI decodeURIComponent encodeURI encodeURIComponent isFinite isNaN
  parseFloat parseInt performance queueMicrotask setInterval setTimeout structuredClone undefined`.split(/\s+/),
);
const MEMBERS = new Set(
  `__defineGetter__ __defineSetter__ __lookupGetter__ __lookupSetter__ __proto__ constructor getOwnPropertyDescriptor
  getOwnPropertyDescriptors getPrototypeOf prototype setPrototypeOf`.split(/\s+/),
);
const WRITERS = new Set(['assign', 'defineProperties', 'defineProperty']);
const WRAPPERS = new Set([
  'ParenthesizedExpression',
  'TSAsExpression',
  'TSInstantiationExpression',
  'TSNonNullExpression',
  'TSSatisfiesExpression',
  'TSTypeAssertion',
]);
const FUNCTIONS = new Set(['ArrowFunctionExpression', 'FunctionDeclaration', 'FunctionExpression']);
const LOOPS = new Set(['ForInStatement', 'ForOfStatement', 'ForStatement']);

const childrenOf = (node) =>
  Object.values(node)
    .flat()
    .filter((child) => typeof child?.type === 'string');

/** @returns {string[]} */
function namesIn(pattern) {
  if (!pattern) return [];
  if (pattern.type === 'Identifier') return [pattern.name];
  if (pattern.type === 'ObjectPattern') return pattern.properties.flatMap((p) => namesIn(p.argument ?? p.value));
  if (pattern.type === 'ArrayPattern') return pattern.elements.flatMap(namesIn);
  return namesIn(pattern.left ?? pattern.argument ?? pattern.parameter);
}

/** The names a list of statements declares in its own block. */
function declared(statements) {
  return statements.flatMap((statement) => {
    const node = statement.type.startsWith('Export') ? statement.declaration : statement;
    if (!node || node.declare || node.importKind === 'type') return [];
    if (node.type === 'ImportDeclaration') return node.specifiers.filter((s) => s.importKind !== 'type').map((s) => s.local.name);
    if (node.type === 'VariableDeclaration') return node.kind === 'var' ? [] : node.declarations.flatMap((d) => namesIn(d.id));
    return ['ClassDeclaration', 'FunctionDeclaration', 'TSEnumDeclaration'].includes(node.type) && node.id ? [node.id.name] : [];
  });
}

/** The names `var` declares in a function or a module, however deep in its blocks. */
function hoisted(node) {
  if (node.declare || FUNCTIONS.has(node.type) || node.type === 'StaticBlock') return [];
  const own = node.type === 'VariableDeclaration' && node.kind === 'var' ? node.declarations.flatMap((d) => namesIn(d.id)) : [];
  return [...own, ...childrenOf(node).flatMap(hoisted)];
}

/** The names a function or a module body declares. */
const scopeOf = (statements) => [...declared(statements), ...statements.flatMap(hoisted)];

function bare(node) {
  while (node && WRAPPERS.has(node.type)) node = node.expression;
  return node;
}

function textOf(node, computed) {
  const at = bare(node);
  if (at.type === 'Literal') return String(at.value);
  if (!computed) return at.name;
  return at.type === 'TemplateLiteral' && !at.expressions.length ? at.quasis[0].value.cooked : undefined;
}

function rootOf(node) {
  let at = node;
  while (at && (at.type === 'MemberExpression' || at.type === 'ChainExpression' || WRAPPERS.has(at.type))) at = at.object ?? at.expression;
  return at;
}

/** The names and member expressions a pattern or a target writes to. */
function written(target) {
  if (!target) return [];
  if (target.type === 'MemberExpression' || target.type === 'Identifier') return [target];
  if (WRAPPERS.has(target.type)) return written(target.expression);
  if (target.type === 'ObjectPattern') return target.properties.flatMap((p) => written(p.argument ?? p.value));
  if (target.type === 'ArrayPattern') return target.elements.flatMap(written);
  return written(target.left ?? target.argument);
}

/** What a module imports, and what in it server code can't do. @param {any} program */
function inspect(program) {
  /** @type {{ at: number, message: string }[]} */
  const issues = [];
  /** @type {{ at: number, spec: string }[]} */
  const imports = [];
  const refuse = (node, message) => issues.push({ at: node.start, message });
  const imported = (source) => imports.push({ at: source.start, spec: source.value });
  const unreadable = 'This syntax can\u2019t be checked, so server code can\u2019t use it.';

  function walk(node, names, inClass) {
    if (!node || node.declare) return;
    const local = (name) => names.some((set) => set.has(name));
    const inside = (more, classThis = inClass) => {
      for (const child of childrenOf(node)) walk(child, [...names, new Set(more)], classThis);
    };
    const go = (child, classThis = inClass) => walk(child, names, classThis);
    const shared = (at, target) => {
      const root = rootOf(target);
      if (root?.type === 'Identifier' && !local(root.name))
        refuse(at, `Server code can\u2019t change ${root.name}, which the whole website shares.`);
    };
    const writes = (target) => {
      for (const member of written(target)) shared(member, member);
    };
    const member = (at, key, computed) => {
      const name = key && textOf(key, computed);
      if (MEMBERS.has(name)) refuse(at, `Server code can\u2019t use .${name}.`);
    };
    if (node.type.startsWith('TS')) {
      if (WRAPPERS.has(node.type)) go(node.expression);
      else if (node.type === 'TSParameterProperty') go(node.parameter);
      else if (node.type === 'TSEnumDeclaration') for (const member of node.body.members) go(member.initializer);
      else if (['TSExportAssignment', 'TSImportEqualsDeclaration', 'TSModuleDeclaration'].includes(node.type)) refuse(node, unreadable);
      return;
    }
    if (node.type.startsWith('JSX')) return refuse(node, unreadable);
    switch (node.type) {
      case 'Identifier':
        if (!local(node.name) && !GLOBALS.has(node.name))
          refuse(
            node,
            node.name === 'fetch'
              ? 'Server code can\u2019t use fetch. Call out with gateway.api.fetch.'
              : `Server code can\u2019t use ${node.name}.`,
          );
        return;
      case 'ImportDeclaration':
        if (node.importKind !== 'type') imported(node.source);
        return;
      case 'ExportAllDeclaration':
        if (node.exportKind !== 'type') imported(node.source);
        return;
      case 'ExportNamedDeclaration':
        if (node.exportKind === 'type') return;
        if (node.source) return imported(node.source);
        go(node.declaration);
        for (const specifier of node.specifiers) if (specifier.exportKind !== 'type') go(specifier.local);
        return;
      case 'ImportExpression':
        if (node.source.type === 'Literal' && typeof node.source.value === 'string') imported(node.source);
        else refuse(node, 'Server code must write out the name of the file in import().');
        go(node.options);
        return;
      case 'MetaProperty':
        if (node.meta.name === 'import') refuse(node, 'Server code can\u2019t use import.meta.');
        return;
      case 'ThisExpression':
        if (!inClass) refuse(node, 'Server code can use this only in a class.');
        return;
      case 'WithStatement':
        refuse(node, unreadable);
        return;
      case 'LabeledStatement':
        go(node.body);
        return;
      case 'BreakStatement':
      case 'ContinueStatement':
        return;
      case 'MemberExpression':
        member(node, node.property, node.computed);
        go(node.object);
        if (node.computed) go(node.property);
        return;
      case 'ObjectPattern':
        for (const property of node.properties) {
          member(property, property.key, property.computed);
          go(property);
        }
        return;
      case 'Property':
      case 'PropertyDefinition':
      case 'AccessorProperty':
        if (node.computed) go(node.key);
        for (const decorator of node.decorators ?? []) go(decorator);
        go(node.value, node.type === 'Property' ? inClass : true);
        return;
      case 'MethodDefinition':
        if (node.computed) go(node.key);
        for (const decorator of node.decorators ?? []) go(decorator);
        walkFunction(node.value, names, true);
        return;
      case 'AssignmentExpression':
        writes(node.left);
        break;
      case 'UpdateExpression':
        writes(node.argument);
        break;
      case 'UnaryExpression':
        if (node.operator === 'delete') writes(node.argument);
        break;
      case 'CallExpression': {
        const callee = bare(node.callee);
        const { object, property, computed } = callee.type === 'MemberExpression' ? callee : {};
        if (bare(object)?.name === 'Object' && !local('Object') && WRITERS.has(textOf(property, computed))) shared(node, node.arguments[0]);
        break;
      }
    }
    if (FUNCTIONS.has(node.type)) return walkFunction(node, names, node.type === 'ArrowFunctionExpression' && inClass);
    if (node.type === 'BlockStatement') return inside(declared(node.body));
    if (node.type === 'StaticBlock') return inside(scopeOf(node.body), true);
    if (node.type === 'SwitchStatement') {
      go(node.discriminant);
      const block = [...names, new Set(declared(node.cases.flatMap((c) => c.consequent)))];
      for (const branch of node.cases) walk(branch, block, inClass);
      return;
    }
    if (LOOPS.has(node.type)) {
      writes(node.left);
      const head = node.init ?? node.left;
      return inside(head?.type === 'VariableDeclaration' ? declared([head]) : []);
    }
    if (node.type === 'CatchClause') return inside(namesIn(node.param));
    if (node.type === 'ClassExpression' && node.id) return inside([node.id.name]);
    for (const child of childrenOf(node)) go(child);
  }

  function walkFunction(node, names, classThis) {
    const params = [...names, new Set([...(node.id ? [node.id.name] : []), ...node.params.flatMap(namesIn)])];
    for (const param of node.params) walk(param, params, classThis);
    if (!node.body) return;
    if (node.body.type !== 'BlockStatement') return walk(node.body, params, classThis);
    const body = [...params, new Set(scopeOf(node.body.body))];
    for (const statement of node.body.body) walk(statement, body, classThis);
  }

  walk(program, [new Set(scopeOf(program.body))], false);
  return { issues, imports };
}

/** The contract of an app.json written to an older one than this CMS reads. @param {string} appDir @returns {number | undefined} */
export function olderApi(appDir) {
  try {
    const { api } = JSON.parse(readFileSync(join(appDir, 'app.json'), 'utf8'));
    return typeof api === 'number' && api < APP_API ? api : undefined;
  } catch {
    return undefined;
  }
}

/** Why an app's server code can't go into the Worker: none when it may, or when the app has none.
 * @param {string} appDir @returns {{ file: string, line?: number, message: string }[]} */
export function serverCodeProblems(appDir) {
  appDir = resolve(appDir);
  const queue = SERVER_ENTRIES.map((name) => join(appDir, name)).filter((file) => existsSync(file));
  if (!existsSync(join(appDir, 'worker.js'))) return [];
  const api = olderApi(appDir);
  if (api !== undefined) return [{ file: 'app.json', message: `"api" is ${api}, and server code needs ${APP_API}.` }];

  const root = realpathSync(appDir);
  const within = (file) => realpathSync(file).startsWith(root + sep);
  /** @type {{ file: string, line?: number, message: string }[]} */
  const problems = [];
  const seen = new Set();
  while (queue.length) {
    const path = /** @type {string} */ (queue.shift());
    if (seen.has(path)) continue;
    seen.add(path);
    const file = relative(appDir, path).split(sep).join('/');
    if (!within(path)) {
      problems.push({ file, message: 'The file is a link to a file outside the app\u2019s folder.' });
      continue;
    }
    for (let dir = dirname(path); dir.length >= appDir.length; dir = dirname(dir))
      if (existsSync(join(dir, 'package.json'))) {
        problems.push({ file, message: 'Server code can\u2019t have a package.json beside it, which can change what is imported.' });
        break;
      }
    if (path.endsWith('.json')) continue;
    const code = readFileSync(path, 'utf8');
    const lineOf = (at) => code.slice(0, at).split('\n').length;
    const parsed = parseSync(path, code, { sourceType: 'module' });
    if (parsed.errors.length) {
      problems.push({ file, message: `The file can\u2019t be read as code: ${parsed.errors[0].message}` });
      continue;
    }
    if (!parsed.module.hasModuleSyntax) {
      problems.push({ file, message: 'The file has no import or export, so it can\u2019t be checked.' });
      continue;
    }
    const { issues, imports } = inspect(parsed.program);
    const add = (at, message) => problems.push({ file, line: lineOf(at), message });
    for (const { at, message } of issues) add(at, message);
    for (const { at, spec } of imports) {
      if (IMPORTS.has(spec)) continue;
      if (!/^\.\.?(\/|$)/.test(spec)) {
        add(at, `Server code can\u2019t import "${spec}". It imports only its own files, @app/self and @morphemecms/cms/gateway.`);
        continue;
      }
      const target = resolve(dirname(path), spec);
      if (!target.startsWith(appDir + sep)) add(at, `Server code can\u2019t import "${spec}", which is outside the app\u2019s folder.`);
      else if (!FILE.test(target) || !existsSync(target) || !statSync(target).isFile())
        add(at, `Server code must name an imported file in full: "${spec}" is no .js, .mjs, .ts, .mts or .json file.`);
      else queue.push(target);
    }
  }
  return problems;
}
