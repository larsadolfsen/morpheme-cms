/**
 * The ids of the sections that have at least one field shown.
 * @template {{ name: string }} F
 * @param {F[]} fields every field of the collection
 * @param {(name: string) => string} sectionOf the section a field is in
 * @param {(field: F) => boolean} isShown whether the form draws the field
 * @returns {Set<string>}
 */
export const sectionsWithFields = (fields, sectionOf, isShown) => new Set(fields.filter((f) => isShown(f)).map((f) => sectionOf(f.name)));
