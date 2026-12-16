import { appendFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { kindOf } from '../lib/accessibility.mjs';
import { activeTheme } from './theme-statement.mjs';

export const PROBLEMS = ['trap', 'covered', 'invisible', 'no-indicator', 'lost-focus', 'unreachable', 'flow-lost-focus'];
export const viewportOf = (width) => (width < 600 ? 'phone' : 'computer');
export const MAX_TABS = 150;

/** Whether the check runs where `file` (this module's own path) is: not in a package a site installed (its path has a `node_modules` folder). @param {string} file */
export const runsHere = (file) => !file.split(/[\\/]/).includes('node_modules');
export const keyboardRuns = () => runsHere(fileURLToPath(import.meta.url));

const SEP = '\t';
const ALLOWLIST = new URL('keyboard-allowlist.json', import.meta.url);
/** The allowlist's entries. @returns {Array<{ problem: string, selector: string, places: string[], viewports: string[], reason: string }>} */
export const readAllowlist = () => JSON.parse(readFileSync(ALLOWLIST, 'utf8'));

export const cleanSelector = (selector) => selector.replace(/:r[0-9a-z]*:|_r_[0-9a-z]+_/g, 'r*');

export const keysOf = (findings, place, viewport) =>
  new Set(findings.map((f) => [f.problem, place, cleanSelector(f.selector), viewport].join(SEP)));

/** The keys the allowlist holds, each with its reason; `wanted` limits them to those places (one screen or flow is checked at a time).
 * @param {ReturnType<typeof readAllowlist>} entries @param {(place: string) => boolean} [wanted] */
export function allowedKeys(entries, wanted = () => true) {
  const keys = new Map();
  for (const { problem, selector, places, viewports, reason } of entries)
    for (const place of places)
      if (wanted(place)) for (const viewport of viewports) keys.set([problem, place, selector, viewport].join(SEP), reason);
  return keys;
}

/** What is wrong: the findings the list does not hold (`unexpected`) and the entries that found nothing (`stale`), as lines to print.
 * @param {Set<string>} found @param {Map<string, string>} allowed */
export function compare(found, allowed) {
  const say = (key) => {
    const [problem, place, selector, viewport] = key.split(SEP);
    return `${problem} on ${place} (${viewport}): ${selector}`;
  };
  return {
    unexpected: [...found].filter((k) => !allowed.has(k)).map(say),
    stale: [...allowed.keys()].filter((k) => !found.has(k)).map(say),
  };
}

export function problemsOf({ unexpected, stale }) {
  return [
    ...unexpected.map((line) => `keyboard: new problem, not on scripts/keyboard-allowlist.json: ${line}. Fix it; the list only shrinks.`),
    ...stale.map(
      (line) => `keyboard: the allowlist holds an entry that no longer matches, remove it from scripts/keyboard-allowlist.json: ${line}.`,
    ),
  ];
}

/** Groups findings into allowlist entries (`--list`): one entry for each problem, selector and set of viewports, with its places. @param {Set<string>} keys */
export function entriesOf(keys, reasonOf = () => 'TODO') {
  const byNode = new Map();
  for (const key of keys) {
    const [problem, place, selector, viewport] = key.split(SEP);
    const id = [problem, place, selector].join(SEP);
    byNode.set(id, [...(byNode.get(id) ?? []), viewport]);
  }
  const grouped = new Map();
  for (const [id, viewports] of byNode) {
    const [problem, place, selector] = id.split(SEP);
    const names = ['phone', 'computer'].filter((v) => viewports.includes(v));
    const group = [problem, selector, names.join(',')].join(SEP);
    grouped.set(group, [...(grouped.get(group) ?? []), place]);
  }
  return [...grouped]
    .map(([group, places]) => {
      const [problem, selector, names] = group.split(SEP);
      return { problem, selector, places: places.sort(), viewports: names.split(','), reason: reasonOf(problem, selector) };
    })
    .sort((a, b) => a.problem.localeCompare(b.problem) || a.selector.localeCompare(b.selector));
}

export const collect = (file, keys) => appendFileSync(file, [...keys].map((k) => `${k}\n`).join(''));

/** Checks one place's findings against the allowlist: gives the problems to print, or collects the keys when `KEYBOARD_COLLECT` is set.
 * `matches` says which entries are this place's (the walk of a screen at a width checks its own entries). @returns {string[]} */
export function judge(findings, place, viewport) {
  const found = keysOf(
    findings.filter((f) => kindOf({ criterion: null, rule: f.problem }, activeTheme()) === 'code'),
    place,
    viewport,
  );
  if (process.env.KEYBOARD_COLLECT) {
    collect(process.env.KEYBOARD_COLLECT, found);
    return [];
  }
  const allowed = allowedKeys(readAllowlist(), (p) => p === place);
  for (const key of [...allowed.keys()]) if (!key.endsWith(`${SEP}${viewport}`)) allowed.delete(key);
  return problemsOf(compare(found, allowed));
}

async function inPage(action) {
  // eslint-disable-next-line no-undef
  const w = window;
  if (action === 'start') {
    const signature = () => {
      let inFrames = 0;
      for (const f of document.querySelectorAll('iframe')) {
        try {
          inFrames += f.contentDocument?.body?.getElementsByTagName('*').length ?? 0;
        } catch {
          inFrames += 1;
        }
      }
      return `${document.querySelectorAll('a[href], button, input, textarea, select, summary, [tabindex], iframe, [contenteditable]').length}:${inFrames}:${document.body.getElementsByTagName('*').length}`;
    };
    let last = '';
    let same = 0;
    for (let i = 0; i < 60 && same < 3; i++) {
      const now = signature();
      same = now === last ? same + 1 : 0;
      last = now;
      await new Promise((done) => setTimeout(done, 100));
    }
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}');
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    w.__kb = { sheet, ids: new WeakMap(), next: 1, first: 0 };
    const body = document.body;
    document.activeElement?.blur?.();
    body.setAttribute('tabindex', '-1');
    body.focus({ preventScroll: true });
    body.removeAttribute('tabindex');
    body.blur?.();
    w.scrollTo(0, 0);
    return null;
  }
  if (action === 'stop') {
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== w.__kb?.sheet);
    delete w.__kb;
    return null;
  }
  const kb = w.__kb;
  document.body.getBoundingClientRect();
  await new Promise((done) => requestAnimationFrame(done));

  const frames = [];
  let active = document.activeElement;
  while (active && active.tagName === 'IFRAME') {
    let inner = null;
    try {
      inner = active.contentDocument?.activeElement ?? null;
    } catch {
      inner = null;
    }
    if (!inner || inner === active.contentDocument.body || inner === active.contentDocument.documentElement) break;
    frames.push(active);
    active = inner;
  }
  if (!active || active === document.body || active === document.documentElement) return { none: true };

  const selectorOf = (el) => {
    const part = (n) => {
      let s = n.tagName.toLowerCase();
      s += [...n.classList]
        .filter((c) => c.startsWith('mo-'))
        .slice(0, 3)
        .map((c) => `.${c}`)
        .join('');
      const role = n.getAttribute('role');
      if (role) s += `[role=${role}]`;
      if (n.tagName === 'INPUT' && n.type) s += `[type=${n.type}]`;
      return s;
    };
    const chain = [];
    for (let n = el, i = 0; n && n.nodeType === 1 && i < 4; n = n.parentElement, i++) chain.unshift(part(n));
    return chain.join(' > ');
  };
  const selector = frames.length ? `${frames.map(selectorOf).join(' >> ')} >> (inside)` : selectorOf(active);

  let id = kb.ids.get(active);
  const repeat = id !== undefined;
  if (!repeat) {
    id = kb.next++;
    kb.ids.set(active, id);
    if (id === 1) kb.first = 1;
  }
  const result = { selector, id, repeat, first: id === kb.first, problems: [] };
  if (repeat) return result;

  const offset = { x: 0, y: 0 };
  for (const f of frames) {
    const r = f.getBoundingClientRect();
    offset.x += r.left + f.clientLeft;
    offset.y += r.top + f.clientTop;
  }
  let target = active;
  let box = active.getBoundingClientRect();
  if (box.width < 4 || box.height < 4) {
    const holder = active.closest('label') ?? active.parentElement;
    const hb = holder?.getBoundingClientRect();
    if (hb && hb.width >= 4 && hb.height >= 4) {
      target = holder;
      box = hb;
    }
  }
  const win = target.ownerDocument.defaultView;
  const view = win.getComputedStyle(target);
  let rect = { l: box.left + offset.x, t: box.top + offset.y, r: box.right + offset.x, b: box.bottom + offset.y };
  const empty = (q) => q.r - q.l < 1 || q.b - q.t < 1;
  const cut = (q, c) => ({ l: Math.max(q.l, c.l), t: Math.max(q.t, c.t), r: Math.min(q.r, c.r), b: Math.min(q.b, c.b) });

  let visible = rect;
  const clipBy = (el, off) => {
    for (let n = el.parentElement; n && n !== el.ownerDocument.documentElement; n = n.parentElement) {
      const s = n.ownerDocument.defaultView.getComputedStyle(n);
      if (s.overflowX !== 'visible' || s.overflowY !== 'visible') {
        const r = n.getBoundingClientRect();
        visible = cut(visible, { l: r.left + off.x, t: r.top + off.y, r: r.right + off.x, b: r.bottom + off.y });
      }
      if (s.position === 'fixed') break;
    }
  };
  const levels = [];
  {
    let x = 0;
    let y = 0;
    levels.push({ x, y });
    for (const f of frames) {
      const r = f.getBoundingClientRect();
      x += r.left + f.clientLeft;
      y += r.top + f.clientTop;
      levels.push({ x, y });
    }
  }
  clipBy(target, levels[levels.length - 1]);
  frames.forEach((f, i) => {
    const r = f.getBoundingClientRect();
    visible = cut(visible, {
      l: r.left + f.clientLeft + levels[i].x,
      t: r.top + f.clientTop + levels[i].y,
      r: r.right - f.clientLeft + levels[i].x,
      b: r.bottom - f.clientTop + levels[i].y,
    });
    clipBy(f, levels[i]);
  });

  const hidden = view.visibility === 'hidden' || view.display === 'none' || win.getComputedStyle(active).visibility === 'hidden';
  result.detail = JSON.stringify({ rect, visible, hidden, vw: innerWidth, vh: innerHeight, scrollY: Math.round(scrollY) });
  if (
    hidden ||
    empty(rect) ||
    empty(visible) ||
    visible.r - visible.l < Math.min(4, rect.r - rect.l) ||
    visible.b - visible.t < Math.min(4, rect.b - rect.t)
  )
    result.problems.push('invisible');
  else if (view.pointerEvents !== 'none') {
    const seen = cut(visible, { l: 0, t: 0, r: innerWidth, b: innerHeight });
    const w4 = Math.min(4, (seen.r - seen.l) / 4);
    const h4 = Math.min(4, (seen.b - seen.t) / 4);
    const points = [
      [(seen.l + seen.r) / 2, (seen.t + seen.b) / 2],
      [seen.l + w4, seen.t + h4],
      [seen.r - w4, seen.t + h4],
      [seen.l + w4, seen.b - h4],
      [seen.r - w4, seen.b - h4],
    ];
    const own = frames[0] ?? target;
    const covered =
      !empty(seen) &&
      points.every(([x, y]) => {
        const top = document.elementsFromPoint(x, y)[0];
        return top && top !== own && !own.contains(top) && !top.contains(own);
      });
    if (covered) result.problems.push('covered');
  }

  const editable =
    (active.tagName === 'TEXTAREA' ||
      (active.tagName === 'INPUT' && /^(text|search|email|url|tel|password|number|date|datetime-local|time)$/.test(active.type))) &&
    !active.readOnly &&
    !active.disabled
      ? true
      : active.isContentEditable;
  const caretColor = win.getComputedStyle(active).caretColor;
  const caretShown = editable && caretColor !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(caretColor);
  if (!result.problems.includes('invisible') && !caretShown) {
    const watched = [...new Set([active, target])];
    for (let n = target.parentElement, i = 0; n && i < 3; n = n.parentElement, i++) watched.push(n);
    const props = [
      'outlineStyle',
      'outlineWidth',
      'outlineColor',
      'outlineOffset',
      'boxShadow',
      'backgroundColor',
      'backgroundImage',
      'borderTopColor',
      'borderRightColor',
      'borderBottomColor',
      'borderLeftColor',
      'borderTopWidth',
      'borderBottomWidth',
      'color',
      'textDecorationLine',
      'opacity',
      'filter',
      'transform',
      'content',
    ];
    const snap = () =>
      watched.flatMap((n) =>
        [null, '::before', '::after'].map((pseudo) => {
          const s = n.ownerDocument.defaultView.getComputedStyle(n, pseudo);
          return props.map((p) => s[p]).join('|');
        }),
      );
    const focused = snap();
    active.blur();
    const plain = snap();
    active.focus({ preventScroll: true });
    if (focused.every((s, i) => s === plain[i])) result.problems.push('no-indicator');
    if (frames.length ? frames[0].contentDocument.activeElement !== active : document.activeElement !== active) result.refocusFailed = true;
  }
  return result;
}

/** Walks one editor screen from the top with Tab (up to MAX_TABS presses, or until focus comes round) and gives its findings `[{ problem, selector }]`
 * and the number of stops. The page is left as it was, with no focus. @param {import('playwright').Page} page */
export async function walk(page) {
  const findings = [];
  const add = (problem, selector) => {
    if (!findings.some((f) => f.problem === problem && f.selector === selector)) findings.push({ problem, selector });
  };
  await page.evaluate(inPage, 'start');
  let stops = 0;
  let lost = null;
  let previous = '';
  for (let i = 0; i < MAX_TABS; i++) {
    await page.keyboard.press('Tab');
    const r = await page.evaluate(inPage, 'probe');
    if (r.none) {
      if (stops === 0) break;
      lost = previous;
      continue;
    }
    if (lost !== null) {
      if (r.first) break;
      add('lost-focus', `after ${lost}`);
      lost = null;
    }
    if (r.repeat) {
      if (!r.first) add('trap', r.selector);
      break;
    }
    stops++;
    previous = r.selector;
    for (const problem of r.problems) add(problem, r.selector);
    if (process.env.KEYBOARD_TRACE && r.problems.length) console.log('  stop', r.problems.join(','), r.selector.slice(-90), r.detail);
    if (r.refocusFailed) break;
  }
  await page.evaluate(inPage, 'stop');
  return { findings, stops };
}
