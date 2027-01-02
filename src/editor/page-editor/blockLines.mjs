import { plainOf } from '../../../lib/changeTo.mjs';

/** @typedef {import('../../schema').Field} Field @typedef {Record<string, any>} Props */

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** @param {Field} field @param {any} value */
function shownAs({ toggle, options, summary }, value) {
  if (typeof value === 'boolean' && toggle) return toggle[value ? 0 : 1];
  if (Array.isArray(value)) return value.map((each) => (typeof each === 'object' ? each?.[[summary].flat()[0] ?? ''] : each)).join(', ');
  return options?.find((option) => option.value === String(value ?? ''))?.label ?? plainOf(typeof value === 'object' ? '' : value);
}

/** What `own` has in the fields where `other` has something else, one line for each: the field's name and its value.
 * @param {Field[]} fields @param {Props} own @param {Props} other @returns {string[]} */
export const blockLines = (fields, own, other) =>
  fields.flatMap((field) => {
    const [mine, theirs] = [own[field.name], other[field.name]];
    if (same(mine, theirs)) return [];
    const entries = field.fields && [mine].flat().filter(Boolean);
    const others = [theirs].flat().filter(Boolean);
    const lines = entries?.flatMap((entry, at) =>
      others.some((each) => same(each, entry)) ? [] : blockLines(/** @type {Field[]} */ (field.fields), entry, others[at] ?? {}),
    );
    return lines?.length ? lines : [`${field.label}: ${shownAs(field, mine)}`];
  });
