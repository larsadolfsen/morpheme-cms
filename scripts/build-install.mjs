import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { appWorkersFile, writeAppWorkers } from '../lib/apps.mjs';
import { installsFile, planInstall } from '../lib/buildInstall.mjs';
import { folderChanges } from '../lib/folderChanges.mjs';
import { blobId } from '../lib/git.mjs';
import { newAsks } from '../lib/newAsks.mjs';
import { isItemId, RECORD } from '../lib/storeEntries.mjs';
import { STORE_URL } from '../lib/storeUrl.mjs';

export const INSTALLS_PATH = `.morpheme/${installsFile}`;

function filesUnder(dir, base = dir) {
  /** @type {{ path: string, oid: string, bytes: Uint8Array }[]} */
  const out = [];
  let names;
  try {
    names = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of names) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...filesUnder(path, base));
    else out.push({ path: path.slice(base.length + 1).replaceAll('\\', '/'), oid: '', bytes: new Uint8Array(readFileSync(path)) });
  }
  return out;
}

const jsonOf = (bytes) => JSON.parse(bytes ? new TextDecoder().decode(bytes) : '{}');

const wordsOf = (value) => (value && typeof value === 'object' ? Object.values(value).flatMap(wordsOf) : [String(value)]);

async function itemsIn(cwd, folders) {
  const items = [];
  for (const [kind, root] of /** @type {const} */ ([
    ['theme', folders.themes],
    ['app', folders.apps],
  ])) {
    let names = [];
    try {
      names = readdirSync(join(cwd, root)).filter((n) => isItemId(n, kind) && statSync(join(cwd, root, n)).isDirectory());
    } catch {}
    for (const id of names) {
      const dir = join(cwd, root, id);
      const files = filesUnder(dir);
      for (const f of files) f.oid = await blobId(f.bytes);
      const text = files.find((f) => f.path === RECORD);
      const record = text ? new TextDecoder().decode(text.bytes) : null;
      let known = [];
      try {
        known = JSON.parse(record ?? '').files ?? [];
      } catch {}
      const now = files.filter((f) => f.path !== RECORD);
      const changed = [
        ...now.filter((f) => known.find((r) => r.path === f.path)?.oid !== f.oid).map((f) => f.path),
        ...known.filter((r) => !now.some((f) => f.path === r.path)).map((r) => r.path),
      ];
      items.push({ kind, id, root, dir, record, changed, files: files.map(({ path, oid }) => ({ path: `${root}/${id}/${path}`, oid })) });
    }
  }
  return items;
}

/**
 * @param {object} o
 * @param {string} o.cwd the site's root
 * @param {{ apps: string, themes: string }} o.folders the site's folders of apps and themes (config.apps.folder, config.themes)
 * @param {{ theme: number, apps: number[] }} o.next the contracts of this CMS
 * @param {NodeJS.ProcessEnv} [o.env] MORPHEME_STORE_KEY, MORPHEME_STORE_URL
 * @param {typeof globalThis.fetch} [o.fetch]
 * @returns {Promise<{ status: 'nothing' | 'no-key' | 'unreachable' | 'ok', installs: import('../lib/buildInstall.mjs').Install[], problems: import('../lib/buildInstall.mjs').Problem[], workers?: string }>}
 */
export async function installForBuild({ cwd, folders, next, env = process.env, fetch = globalThis.fetch }) {
  const items = await itemsIn(cwd, folders);
  const copies = items.filter((i) => i.record === null);
  /** @type {import('../lib/buildInstall.mjs').Problem[]} */
  const copyProblems = copies.map(({ kind, id }) => ({ kind, id, why: 'site-copy' }));
  const stored = items.filter((i) => i.record !== null);
  if (!items.length) return { status: 'nothing', installs: [], problems: [] };
  const key = env.MORPHEME_STORE_KEY?.trim();
  if (!stored.length || !key) return { status: stored.length ? 'no-key' : 'nothing', installs: [], problems: copyProblems };

  const base = env.MORPHEME_STORE_URL ?? STORE_URL;
  const ask = (path) => fetch(`${base}${path}`, { headers: { authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(20_000) });
  try {
    const answers = new Map();
    for (const { kind, id, record } of stored) {
      const version = (() => {
        try {
          return JSON.parse(record).version;
        } catch {
          return null;
        }
      })();
      const res =
        typeof version === 'string' ? await ask(`/store/releases/${encodeURIComponent(id)}/${encodeURIComponent(version)}`) : null;
      const body = res?.status === 200 ? await res.json().catch(() => null) : null;
      answers.set(`${kind}:${id}`, res?.status === 404 ? { missing: true } : Number.isInteger(body?.api) ? { api: body.api } : null);
    }
    const catalogs = [];
    for (const n of next.apps) {
      const res = await ask(`/store/catalog?app=${n}&theme=${next.theme}`);
      catalogs.push(res.status === 200 ? await res.json().catch(() => null) : null);
    }
    if (catalogs.some((c) => !c || c.connected === false)) return { status: 'unreachable', installs: [], problems: copyProblems };
    const catalog = { themes: catalogs.flatMap((c) => c.themes ?? []), apps: catalogs.flatMap((c) => c.apps ?? []) };
    const plan = planInstall({ items: stored, answers, catalog, next });
    const problems = [...copyProblems, ...plan.problems];
    if (problems.length) return { status: 'ok', installs: [], problems };

    const wanted = [];
    for (const install of plan.install) {
      const files = [];
      for (const f of install.files) {
        const res = await ask(`/store/files/${f.oid}`);
        if (res.status !== 200) throw new Error(`file ${f.oid}`);
        const bytes = new Uint8Array(await res.arrayBuffer());
        if ((await blobId(bytes)) !== f.oid) throw new Error(`file ${f.oid}`);
        files.push({ path: f.path, content: bytes });
      }
      wanted.push({ install, files });
    }
    /** @type {import('../lib/buildInstall.mjs').Problem[]} */
    const asking = wanted.flatMap(({ install: { kind, id, label, version }, files }) => {
      if (kind !== 'app') return [];
      const root = `${folders.apps}/${id}`;
      const now = join(cwd, root, 'app.json');
      const had = items.find((i) => i.kind === kind && i.id === id).files.map((f) => f.path.slice(root.length + 1));
      const asks = newAsks(
        { ...jsonOf(existsSync(now) ? readFileSync(now) : null), files: had },
        { ...jsonOf(files.find((f) => f.path === 'app.json')?.content), files: files.map((f) => f.path) },
      );
      return asks ? [{ kind, id, why: 'asks-more', label, version, asks }] : [];
    });
    if (asking.length) return { status: 'ok', installs: [], problems: asking };
    for (const { install, files } of wanted) {
      const item = items.find((i) => i.kind === install.kind && i.id === install.id);
      const record = { version: install.version, ref: install.version, files: install.files };
      const changes = folderChanges(`${item.root}/${item.id}`, item.files, { files, record });
      for (const c of changes) {
        const path = join(cwd, c.path);
        if (c.content === null) rmSync(path, { force: true });
        else {
          mkdirSync(dirname(path), { recursive: true });
          writeFileSync(path, c.content);
        }
      }
    }
    const apps = plan.install.filter((i) => i.kind === 'app');
    if (!apps.length) return { status: 'ok', installs: plan.install, problems: [] };
    const before = existsSync(join(cwd, 'worker/apps.js')) ? readFileSync(join(cwd, 'worker/apps.js'), 'utf8') : null;
    const hasWorker = apps.some(({ id }) => existsSync(join(cwd, folders.apps, id, 'worker.js')));
    if (!hasWorker && before === null) return { status: 'ok', installs: plan.install, problems: [] };
    const workers = appWorkersFile(cwd);
    mkdirSync(join(cwd, 'worker'), { recursive: true });
    writeAppWorkers(cwd);
    return {
      status: 'ok',
      installs: plan.install,
      problems: [],
      ...(workers !== before?.replace(/\r\n/g, '\n') ? { workers } : {}),
    };
  } catch {
    return { status: 'unreachable', installs: [], problems: copyProblems };
  }
}

/**
 * The lines the build prints for what stopped it, each naming the item.
 * @param {import('../lib/buildInstall.mjs').Problem[]} problems
 * @param {{ themes: string, apps: string }} folders
 * @returns {string[]}
 */
export function installMessages(problems, folders) {
  return problems.map((p) => {
    const where = `${p.kind === 'theme' ? folders.themes : folders.apps}/${p.id}`;
    if (p.why === 'site-copy')
      return `The update stopped: ${where} is the site's own copy of a store ${p.kind} (it has no ${RECORD}). Replace it with the store's ${p.kind} in the editor, or move your changes to a ${p.kind} of your own.`;
    if (p.why === 'changed')
      return `The update stopped: ${where} was changed in the site (${(p.files ?? []).join(', ')}), so the build does not write over it. Reset it to the store's version in the editor, then update.`;
    if (p.why === 'asks-more') {
      const asks = Object.values(p.asks ?? {}).flat();
      return `The update stopped: it needs the app ${p.label} ${p.version} (${where}), which asks for more than the installed version: ${asks.map((ask) => wordsOf(ask).join(' ')).join(', ')}. To allow it, uninstall the app in the editor, update, and install it again.`;
    }
    return `The update stopped: the store has no version of the ${p.kind} ${p.id} (installed: ${p.version}) that this CMS accepts. Its publisher must release one.`;
  });
}

/**
 * Leaves the installs for the editor's first start where the site's build serves them (pages/editor/build-installs.json.js);
 * with none, removes an older file.
 * @param {string} cwd @param {import('../lib/buildInstall.mjs').Install[]} installs @param {string} cms the CMS version @param {string} [workers] the new text of worker/apps.js, when the installs changed it
 */
export function writeInstalls(cwd, installs, cms, workers) {
  const file = join(cwd, INSTALLS_PATH);
  if (!installs.length) return rmSync(file, { force: true });
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify({ cms, installs, ...(workers ? { workers } : {}) }, null, 2) + '\n');
}
