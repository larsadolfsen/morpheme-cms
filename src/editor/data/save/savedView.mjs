/**
 * @param {string | null | undefined} stored the value stored for the list
 * @returns {'list' | 'menu'}
 */
export const viewOfSaved = (stored) => (stored === 'menu' ? 'menu' : 'list');
