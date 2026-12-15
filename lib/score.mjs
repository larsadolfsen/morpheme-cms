/** @param {Array<{ ok: boolean }>} items */
export const scoreOf = (items) => (items.length ? Math.round((items.filter((i) => i.ok).length / items.length) * 100) : 100);
