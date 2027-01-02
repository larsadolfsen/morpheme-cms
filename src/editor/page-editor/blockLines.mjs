import { plainOf } from '../../../lib/changeTo.mjs';
import { summaryOf } from '../../inlineRows.mjs';

/** @typedef {import('../../schema').Field} Field @typedef {Record<string, any>} Props */

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** @param {Field} field @param {any} value */
function shownAs({ toggle, options, ...field }, value) {
  if (typeof value === 'boolean' && toggle) return toggle[value ? 0 : 1];
  if (Array.isArray(value)) return value.map((each) => (typeof each === 'object' ? summaryOf(field, each) : each)).join(', ');
  return options?.find((option) => option.value === String(value ?? ''))?.label ?? plainOf(typeof value === 'object' ? '' : value);
}

/** @param {Field[]} fields @param {Props} own @param {Props} other @returns {string[]} */
const fieldLines = (fields, own, other) =>
  fields.flatMap((field) => {
    const [mine, theirs] = [own[field.name], other[field.name]];
    if (same(mine, theirs)) return [];
    const entries = field.fields && [mine].flat().filter(Boolean);
    const others = [theirs].flat().filter(Boolean);
    const lines = entries?.flatMap((entry, at) =>
      others.some((each) => same(each, entry)) ? [] : fieldLines(/** @type {Field[]} */ (field.fields), entry, others[at] ?? {}),
    );
    return lines?.length ? lines : [`${field.label}: ${shownAs(field, mine)}`];
  });

/** What `own` has where `other` has something else, one line for each: a field's name and its value, or a row of a table.
 * @param {Field[]} fields @param {Props} own @param {Props} other @returns {string[]} */
export const blockLines = (fields, own, other) => [
  ...fieldLines(fields, own, other),
  ...(own.rows ?? []).filter((row) => !other.rows?.some((each) => same(each, row))).map((row) => row.join(' · ')),
];
