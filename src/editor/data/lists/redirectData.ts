import { escape, readRedirects, REDIRECTS, writeRedirects, type Redirects } from './addresses';
import type { Change, RepoFile } from '../save/github';
import { config } from '@site/config';
import { locale, t } from '../../../i18n';

export const RULES = config.siteRedirects.rules;
export const MAP = config.siteRedirects.map;
export const REDIRECT_FILES = [REDIRECTS, RULES, MAP];

type WorkerMap = { paths: Redirects; ids: Redirects };
export type AllRedirects = { own: Redirects; rules: string[]; map: WorkerMap };

function ruleOf(line: string): { from: string; to: string } | null {
  const [from, to] = line.trim().split(/\s+/);
  return !from || from.startsWith('#') || !to ? null : { from, to };
}
const withTarget = (line: string, to: string, next: string) => line.replace(new RegExp(`(\\s)${escape(to)}(?=\\s|$)`), `$1${next}`);

export function readAll(files: RepoFile[]): AllRedirects {
  const text = (path: string) => files.find((f) => f.path === path)?.text;
  const map = text(MAP);
  return {
    own: readRedirects(text(REDIRECTS)),
    rules: (text(RULES) ?? '').split('\n'),
    map: map ? (JSON.parse(map) as WorkerMap) : { paths: {}, ids: {} },
  };
}

export function changesOf(all: AllRedirects, files: RepoFile[]): Change[] {
  const written: [string, string][] = [
    [REDIRECTS, writeRedirects(all.own)],
    [RULES, all.rules.join('\n')],
    [MAP, `${JSON.stringify(all.map, null, 1)}\n`],
  ];
  return written.flatMap(([path, content]) => {
    const file = files.find((f) => f.path === path);
    if (!file && path !== REDIRECTS) return [];
    const was = file?.text ?? writeRedirects({});
    return content === was ? [] : [{ path, content, oid: file?.oid ?? null }];
  });
}

export function lookup(all: AllRedirects): (address: string) => string | undefined {
  const rules = new Map<string, string>();
  for (const line of all.rules) {
    const r = ruleOf(line);
    if (r && !r.from.includes('*') && !rules.has(r.from)) rules.set(r.from, r.to);
  }
  return (address) => all.own[address] ?? all.map.paths[address] ?? rules.get(address);
}

export function endOf(target: string, look: (address: string) => string | undefined): { end: string; loop: string[] | null } {
  const seen: string[] = [];
  let at = target;
  for (;;) {
    const [base, part] = at.split('#');
    const next = look(base);
    if (next === undefined) return { end: at, loop: null };
    if (seen.includes(base)) return { end: at, loop: [...seen, base] };
    seen.push(base);
    at = part !== undefined && !next.includes('#') ? `${next}#${part}` : next;
  }
}

export function flatten(all: AllRedirects): AllRedirects | string {
  const look = lookup(all);
  let loop: string[] | null = null;
  const end = (target: string) => {
    if (!target.startsWith('/') || loop) return target;
    const r = endOf(target, look);
    loop = r.loop;
    return r.end;
  };
  const each = (redirects: Redirects) => Object.fromEntries(Object.entries(redirects).map(([from, to]) => [from, end(to)]));
  const next: AllRedirects = {
    own: each(all.own),
    map: { ...all.map, paths: each(all.map.paths), ids: each(all.map.ids) },
    rules: all.rules.map((line) => {
      const r = ruleOf(line);
      const to = r && end(r.to);
      return r && to !== r.to ? withTarget(line, r.to, to!) : line;
    }),
  };
  return loop ? t.redirects.loop((loop as string[]).join(' → ')) : next;
}

export function setRedirect(all: AllRedirects, from: string, to: string | null): AllRedirects {
  const own = { ...all.own };
  const paths = { ...all.map.paths };
  let found = false;
  for (const redirects of [own, paths])
    if (from in redirects) {
      found = true;
      if (to === null) delete redirects[from];
      else redirects[from] = to;
    }
  const rules = all.rules.flatMap((line) => {
    const r = ruleOf(line);
    if (r?.from !== from) return [line];
    found = true;
    return to === null ? [] : [withTarget(line, r.to, to)];
  });
  if (!found && to !== null) own[from] = to;
  return { own, rules, map: { ...all.map, paths } };
}

export type Entry = { from: string; to: string; files: string[] };

const isPage = (address: string) => /^\/([^/.*]+\/)*$/.test(address);

export function entriesOf(all: AllRedirects): Entry[] {
  const entries = new Map<string, Entry>();
  const add = (from: string, to: string, file: string) => {
    if (!isPage(from)) return;
    const entry = entries.get(from);
    if (entry) entry.files.push(file);
    else entries.set(from, { from, to, files: [file] });
  };
  for (const [from, to] of Object.entries(all.own)) add(from, to, REDIRECTS);
  for (const [from, to] of Object.entries(all.map.paths)) add(from, to, MAP);
  for (const line of all.rules) {
    const r = ruleOf(line);
    if (r) add(r.from, r.to, RULES);
  }
  return [...entries.values()].sort((a, b) => a.from.localeCompare(b.from, locale));
}
