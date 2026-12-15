import { isConsentCategory } from '../lib/cookieCategories.mjs';
import { json } from './not-found.js';
import { mayEdit } from './session.js';

export const KEEP_DAYS = 730;
const LIMIT = 500;
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

let ready = false;
async function table(db) {
  if (ready) return;
  await db.batch([
    db.prepare(
      'CREATE TABLE IF NOT EXISTS consents (row INTEGER PRIMARY KEY, id TEXT NOT NULL, at TEXT NOT NULL, choices TEXT NOT NULL, version TEXT NOT NULL)',
    ),
    db.prepare('CREATE INDEX IF NOT EXISTS consents_id ON consents (id)'),
    db.prepare('CREATE INDEX IF NOT EXISTS consents_at ON consents (at)'),
  ]);
  ready = true;
}

let version;
async function versionOf(env, url) {
  if (version) return version;
  try {
    const res = await env.ASSETS.fetch(new URL('/editor/version.json', url.origin));
    version = String((await res.json()).commit ?? '');
  } catch {
    return '';
  }
  return version;
}

function answerOf(body) {
  if (!body || typeof body !== 'object' || typeof body.id !== 'string' || !ID.test(body.id)) return null;
  const entries = Object.entries(body.choices ?? {});
  if (!entries.length || !entries.every(([category, yes]) => isConsentCategory(category) && typeof yes === 'boolean')) return null;
  return { id: body.id, choices: Object.fromEntries(entries) };
}

const fromSite = (request, url) => request.headers.get('origin') === url.origin;

export async function handleConsent(request, env) {
  const url = new URL(request.url);
  if (request.method === 'POST') {
    if (!fromSite(request, url)) return json({ error: 'forbidden' }, 403);
    const text = await request.text();
    const answer = text.length <= 2000 ? answerOf(safeJson(text)) : null;
    if (!answer) return json({ error: 'invalid' }, 400);
    if (!env.CONSENT) return new Response(null, { status: 204 });
    await table(env.CONSENT);
    await env.CONSENT.prepare('INSERT INTO consents (id, at, choices, version) VALUES (?, ?, ?, ?)')
      .bind(answer.id, new Date().toISOString(), JSON.stringify(answer.choices), await versionOf(env, url))
      .run();
    return new Response(null, { status: 204 });
  }
  if (!(await mayEdit(request))) return json({ error: 'forbidden' }, 403);
  if (!env.CONSENT) return json({ error: 'unavailable' }, 503);
  await table(env.CONSENT);
  if (request.method === 'GET' && url.searchParams.get('format') === 'csv') return csv(await rows(env.CONSENT, '', 0));
  if (request.method === 'GET') {
    const q = (url.searchParams.get('q') ?? '')
      .trim()
      .toLowerCase()
      .replace(/[^0-9a-f-]/g, '');
    const total = await env.CONSENT.prepare('SELECT COUNT(*) AS n FROM consents').first('n');
    return json({ entries: await rows(env.CONSENT, q, LIMIT), total });
  }
  if (request.method === 'DELETE') {
    const id = safeJson(await request.text())?.id;
    if (typeof id !== 'string' || !ID.test(id)) return json({ error: 'invalid' }, 400);
    const { meta } = await env.CONSENT.prepare('DELETE FROM consents WHERE id = ?').bind(id).run();
    return json({ deleted: meta.changes });
  }
  return json({ error: 'method' }, 405);
}

export async function forgetOldConsents(env) {
  if (!env.CONSENT) return;
  try {
    await table(env.CONSENT);
    const before = new Date(Date.now() - KEEP_DAYS * 24 * 60 * 60 * 1000).toISOString();
    await env.CONSENT.prepare('DELETE FROM consents WHERE at < ?').bind(before).run();
  } catch {}
}

async function rows(db, q, limit) {
  const where = q ? 'WHERE id LIKE ?' : '';
  const sql = `SELECT id, at, choices, version FROM consents ${where} ORDER BY at DESC${limit ? ` LIMIT ${limit}` : ''}`;
  const statement = q ? db.prepare(sql).bind(`${q}%`) : db.prepare(sql);
  const { results } = await statement.all();
  return results.map((r) => ({ id: r.id, at: r.at, choices: safeJson(r.choices) ?? {}, version: r.version }));
}

function csv(entries) {
  const categories = [...new Set(entries.flatMap((e) => Object.keys(e.choices)))];
  const cell = (value) => `"${String(value).replace(/"/g, '""')}"`;
  const lines = [
    ['id', 'at', ...categories, 'version'].map(cell).join(','),
    ...entries.map((e) => [e.id, e.at, ...categories.map((c) => (c in e.choices ? e.choices[c] : '')), e.version].map(cell).join(',')),
  ];
  return new Response(`${lines.join('\r\n')}\r\n`, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="consents-${new Date().toISOString().slice(0, 10)}.csv"`,
      'cache-control': 'no-store',
    },
  });
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
