import { decorated } from '../../../../lib/crop.mjs';
import { copiedAlt } from '../../../imageAlt.mjs';

/**
 * A form's values after one field changed. An image gets its standard alt text from the Library in the field for it, or that it is
 * decorative: in the form's own switch, else as the mark on its address (lib/crop.mjs), which a typed alt text takes away again.
 * @param {import('../../../schema').Field[]} fields
 * @param {Record<string, any>} value
 * @param {string} name the field that changed
 * @param {any} next
 * @param {((src: string) => { alt?: string; decorative?: boolean } | undefined) | undefined} libraryAlt
 * @returns {Record<string, any>}
 */
export function changedFields(fields, value, name, next, libraryAlt) {
  const changed = { ...value, [name]: next };
  const imagesOf = (field) => [field?.libraryText ?? []].flat();
  const switchOf = (field) => fields.find((f) => f.type === 'boolean' && f.name === field?.only?.field)?.name;
  const textField = fields.find((field) => imagesOf(field).includes(name));
  if (textField) {
    const { alt, decorative } = copiedAlt(next ? libraryAlt?.(next) : undefined);
    const mark = switchOf(textField);
    return { ...changed, [textField.name]: alt, [mark ?? name]: mark ? decorative : decorative ? decorated(next, true) : next };
  }
  const field = fields.find((f) => f.name === name);
  if (next && !switchOf(field)) for (const image of imagesOf(field)) if (value[image]) changed[image] = decorated(value[image], false);
  return changed;
}
