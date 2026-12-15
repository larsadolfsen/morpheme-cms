/** @param {string} text @param {RegExp} pattern a global pattern @returns {string} */
export function stripAll(text, pattern) {
  let before;
  let after = text;
  do {
    before = after;
    after = before.replace(pattern, '');
  } while (after !== before);
  return after;
}
