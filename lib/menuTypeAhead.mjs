export function isTypeAheadKey(e) {
  return e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key.trim() !== '';
}

/**
 * @param {string[]} labels the items' labels, in order
 * @param {number} at the item the focus is on, or -1
 * @param {string} key the letter typed
 * @returns {number | undefined} the next item that starts with it, or undefined when none does
 */
export function nextByLetter(labels, at, key) {
  const letter = key.toLocaleLowerCase();
  const starts = (label) => label.trim().toLocaleLowerCase().startsWith(letter);
  for (let step = 1; step <= labels.length; step++) {
    const i = (((at + step) % labels.length) + labels.length) % labels.length;
    if (starts(labels[i])) return i;
  }
  return undefined;
}

/**
 * Where the focus goes in a menu for a key press (WAI-ARIA's menu button): the arrow keys go between the items (round), Home and End to the first and the last,
 * a letter to the next item that starts with it. Shared by the theme's dropdown menu and the editor's menus, so both answer the same keys the same way.
 * @param {{ key: string, ctrlKey?: boolean, metaKey?: boolean, altKey?: boolean }} e the key press
 * @param {string[]} labels the items' labels, in order
 * @param {number} at the item the focus is on, or -1
 * @returns {number | undefined} the item to move to (round it with the count), or undefined when the key is not one of these
 */
export function nextInMenu(e, labels, at) {
  const to = { ArrowDown: at + 1, ArrowUp: at < 0 ? labels.length - 1 : at - 1, Home: 0, End: labels.length - 1 }[e.key];
  if (to !== undefined) return to;
  return isTypeAheadKey(e) ? nextByLetter(labels, at, e.key) : undefined;
}
