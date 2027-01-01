/**
 * Hide or Show for the selected blocks. If any selected block is shown the action is Hide and hides all of them; when every one is hidden it is Show
 * and shows all. A block that stays shown is skipped (and named by the caller).
 * @param {{ place: number, hidden: boolean, stays: boolean }[]} blocks the selected blocks
 * @returns {{ action: 'hide' | 'show', targets: number[], skipped: number[] }}
 */
export function hideChoice(blocks) {
  const hide = blocks.some((b) => !b.hidden);
  if (!hide) return { action: 'show', targets: blocks.map((b) => b.place), skipped: [] };
  return {
    action: 'hide',
    targets: blocks.filter((b) => !b.hidden && !b.stays).map((b) => b.place),
    skipped: blocks.filter((b) => !b.hidden && b.stays).map((b) => b.place),
  };
}

/**
 * Remove for the selected blocks: those that may go, and those that stay (named by the caller, and still selected).
 * @param {{ place: number, stays: boolean }[]} blocks the selected blocks
 */
export function removeChoice(blocks) {
  return { targets: blocks.filter((b) => !b.stays).map((b) => b.place), skipped: blocks.filter((b) => b.stays).map((b) => b.place) };
}

/**
 * Where the selected blocks go when they move one place together (Move up, Move down): they must be next to each other (only free lines between), and
 * the part they move past must exist and not be locked by the template. The part moves to the other side of them; the order of the selected blocks stays.
 * @param {{ gap: boolean, locked?: boolean }[]} parts every part at the top level of the text, by its index (`gap`: a free line)
 * @param {number[]} places the selected places, in order
 * @param {-1 | 1} by -1 up, 1 down
 * @returns {{ ok: true, first: number, last: number, past: number, places: number[] } | { ok: false, why: 'apart' | 'edge' | 'locked' }}
 *   `first`..`last`: the span the selection covers; `past`: the part it moves past; `places`: the selected places afterwards
 */
export function groupMove(parts, places, by) {
  const first = places[0];
  const last = places[places.length - 1];
  for (let i = first; i <= last; i++) if (!places.includes(i) && !parts[i]?.gap) return { ok: false, why: 'apart' };
  let past = (by < 0 ? first : last) + by;
  while (parts[past]?.gap) past += by;
  if (!parts[past]) return { ok: false, why: 'edge' };
  if (parts[past].locked) return { ok: false, why: 'locked' };
  const shift = by < 0 ? past - first : past - last;
  return { ok: true, first, last, past, places: places.map((p) => p + shift) };
}

/**
 * The chosen blocks that go when they are removed, and those that are kept: the locked ones, and the last one shown of a kind that the page needs.
 * @param {{ id: string, type?: string, hidden: boolean }[]} blocks every block of the page
 * @param {string[]} chosen
 * @param {Pick<import('../../schema').Template, 'required' | 'locked'>} [template]
 */
export function removal(blocks, chosen, { required = [], locked = [] } = {}) {
  const isKept = (id) => {
    const { type } = blocks.find((block) => block.id === id);
    const shown = blocks.filter((block) => block.type === type && !block.hidden).map((block) => block.id);
    return locked.includes(type) || (required.includes(type) && shown[0] === id && shown.every((each) => chosen.includes(each)));
  };
  return { removed: chosen.filter((id) => !isKept(id)), kept: chosen.filter(isKept) };
}

/**
 * Whether the page may have one more block of this one's kind.
 * @param {{ id: string, type?: string }[]} blocks every block of the page
 * @param {string} id
 * @param {Pick<import('../../schema').Template, 'blocks' | 'max' | 'locked'>} [template]
 */
export function allowsAnother(blocks, id, { blocks: allowed, max = {}, locked = [] } = {}) {
  const { type } = blocks.find((block) => block.id === id);
  const count = blocks.filter((block) => block.type === type).length;
  return (!allowed || allowed.includes(type)) && !locked.includes(type) && count < (max[type] ?? Infinity);
}
