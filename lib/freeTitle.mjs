/**
 * @param {string} title
 * @param {(title: string) => boolean} taken
 * @returns {string}
 */
export function freeTitle(title, taken) {
  const clean = String(title).trim();
  const ending = /^(.*\S)\s+(\d+)$/.exec(clean);
  const stem = ending ? ending[1] : clean;
  for (let n = ending ? Number(ending[2]) + 1 : 2; ; n++) {
    const next = `${stem} ${n}`;
    if (!taken(next)) return next;
  }
}
