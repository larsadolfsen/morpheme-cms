export const GAP = 8;

export const ICON = 40;

export const BUTTON = ICON + GAP;

const MENU_BUTTON = 48 + GAP;
export const TOOL_WIDTH = { style: MENU_BUTTON, list: MENU_BUTTON, align: MENU_BUTTON, color: MENU_BUTTON, 'block:count': MENU_BUTTON * 2 };

export const toolWidth = (id, widths = {}, icon = ICON) => (widths[id] === undefined ? (TOOL_WIDTH[id] ?? icon + GAP) : widths[id] + GAP);

/**
 * Splits the tools between the bar and the `⋮` menu, with `spare` tools (a page's Preview) first in the main tools: they stand on the bar,
 * before the fixed tools, only while everything fits with them; else they are in the `⋮` (first of its fixed tools) and the rest is split
 * as without them, with the `⋮` on the bar.
 * @param {{ width: number, context: string[], fixed: string[], spare?: string[], more?: boolean, widths?: Record<string, number>, icon?: number }} input
 * @returns {{ bar: { context: string[], fixed: string[] }, more: { context: string[], fixed: string[] }, overflow: boolean, free: number }}
 */
export function planBar({ spare = [], ...input }) {
  if (!spare.length) return planTools(input);
  const { width, context, fixed, more = false, icon = ICON } = input;
  const { widths = {} } = input;
  const all = [...context, ...spare, ...fixed].reduce((n, id) => n + toolWidth(id, widths, icon), 0) + (more ? icon + GAP : 0);
  if (all <= width)
    return { bar: { context, fixed: [...spare, ...fixed] }, more: { context: [], fixed: [] }, overflow: more, free: width - all };
  const plan = planTools({ width, context, fixed, more: true, widths, icon });
  return { ...plan, more: { context: plan.more.context, fixed: [...spare, ...plan.more.fixed] } };
}

/**
 * Splits the tools between the bar and the `⋮` menu. `context` are the tools of the place, in the order they stand at the left; `fixed` the
 * tools at the right end (Undo, Redo, Insert block). `width` is the bar's inside width in dp. When everything fits, nothing is in the `⋮`;
 * else the `⋮` takes a button, and the tools of the place fill the room left in order: the first tool that does not fit and every tool after it
 * go into the `⋮`. If even the fixed tools and the `⋮` do not fit (a very narrow phone), Redo then Undo go into the `⋮` before Insert block
 * does (Insert block is never in the `⋮`). `more`: the `⋮` is on the bar even when everything fits (a block's own menu, Section settings in
 * it), so it takes a button. `free`: the room left on the bar, in dp (less than the next tool's width while something is in the `⋮`).
 * `widths`: the widths of the text buttons (toolWidth).
 * @param {{ width: number, context: string[], fixed: string[], more?: boolean, widths?: Record<string, number>, icon?: number }} input
 * @returns {{ bar: { context: string[], fixed: string[] }, more: { context: string[], fixed: string[] }, overflow: boolean, free: number }}
 */
function planTools({ width, context, fixed, more = false, widths = {}, icon = ICON }) {
  const w = (id) => toolWidth(id, widths, icon);
  const BUTTON = icon + GAP;
  const sum = (ids) => ids.reduce((n, id) => n + w(id), 0);
  const all = sum(context) + sum(fixed) + (more ? BUTTON : 0);
  if (all <= width) return { bar: { context, fixed }, more: { context: [], fixed: [] }, overflow: more, free: width - all };
  let room = width - BUTTON;
  const keep = new Set();
  for (const id of ['insert', 'undo', 'redo'].filter((id) => fixed.includes(id))) {
    if (sum([...keep, id]) <= room) keep.add(id);
  }
  const fixedKept = fixed.filter((id) => keep.has(id));
  room -= sum(fixedKept);
  const barContext = [];
  for (const id of context) {
    if (w(id) > room) break;
    barContext.push(id);
    room -= w(id);
  }
  return {
    bar: { context: barContext, fixed: fixedKept },
    more: { context: context.slice(barContext.length), fixed: fixed.filter((id) => !keep.has(id)) },
    overflow: true,
    free: Math.max(room, 0),
  };
}
