import { slugify } from '../../../schema';
import { config } from '@site/config';
import { t } from '../../../i18n';
import { retargetLink } from '../../../../lib/retarget.mjs';

export const REDIRECTS = config.redirects;

export type Redirects = Record<string, string>;

export function addressOf(typed: string, kind: 'page' | 'post'): string {
  const parts = typed
    .trim()
    .replace(/^https?:\/\/[^/]+/i, '')
    .split('/')
    .map(slugify)
    .filter(Boolean);
  if (!parts.length) return '';
  return kind === 'post' ? `/${parts.join('-')}/` : `/${parts.join('/')}/`;
}

export const readRedirects = (text: string | undefined): Redirects => (text ? (JSON.parse(text) as Redirects) : {});

export const writeRedirects = (redirects: Redirects) =>
  `${JSON.stringify(Object.fromEntries(Object.entries(redirects).sort(([a], [b]) => a.localeCompare(b))), null, 2)}\n`;

function follow(redirects: Redirects, from: string): { end: string; loop: string[] | null } {
  const seen = [from];
  let at = from;
  while (redirects[at.split('#')[0]] !== undefined) {
    at = redirects[at.split('#')[0]];
    if (seen.includes(at.split('#')[0])) return { end: at, loop: [...seen, at] };
    seen.push(at);
  }
  return { end: at, loop: null };
}

export function moveRedirects(redirects: Redirects, from: string | null, to: string): Redirects | string {
  const next: Redirects = {};
  for (const [old, target] of Object.entries(redirects)) {
    if (old === to) continue;
    const [base, part] = target.split('#');
    next[old] = from && base === from ? (part === undefined ? to : `${to}#${part}`) : target;
  }
  if (from && from !== to) next[from] = to;
  for (const old of Object.keys(next)) {
    const { end, loop } = follow(next, old);
    if (loop) return t.app.addressLoop(loop.join(' → '));
    next[old] = end;
  }
  return next;
}

export const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const retarget = (text: string, from: string, to: string): string => retargetLink(text, from, to, config.domain);
