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
 * Where the selected blocks go when they move `by` places together: they must be next to each other (only free lines between) and not locked by the
 * template, and the parts they move past must exist and not be locked either. Those go to the other side of them; the order of the selected blocks stays.
 * @param {{ gap: boolean, locked?: boolean }[]} parts every part at the top level of the text, by its index (`gap`: a free line)
 * @param {number[]} places the selected places, in order
 * @param {number} by how many parts to move past, up when it is negative
 * @returns {{ ok: true, first: number, last: number, past: number, places: number[] } | { ok: false, why: 'apart' | 'edge' | 'locked' }}
 *   `first`..`last`: the span the selection covers; `past`: the last part it moves past; `places`: the selected places afterwards
 */
export function groupMove(parts, places, by) {
  const first = places[0];
  const last = places[places.length - 1];
  for (let i = first; i <= last; i++) if (!places.includes(i) && !parts[i]?.gap) return { ok: false, why: 'apart' };
  if (places.some((place) => parts[place].locked)) return { ok: false, why: 'locked' };
  const edge = by < 0 ? first : last;
  let past = edge;
  for (let left = Math.abs(by); left > 0; left--) {
    do past += Math.sign(by);
    while (parts[past]?.gap);
    if (!parts[past]) return { ok: false, why: 'edge' };
    if (parts[past].locked) return { ok: false, why: 'locked' };
  }
  return { ok: true, first, last, past, places: places.map((p) => p + past - edge) };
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
 * Whether the page may have one more block of this type.
 * @param {(string | undefined)[]} types the types of the page's blocks
 * @param {string | undefined} type
 * @param {Pick<import('../../schema').Template, 'blocks' | 'max' | 'locked'>} [template]
 */
export function allowsAnother(types, type, { blocks: allowed, max = {}, locked = [] } = {}) {
  const count = types.filter((each) => each === type).length;
  return (!allowed || allowed.includes(type)) && !locked.includes(type) && count < (max[type] ?? Infinity);
}
