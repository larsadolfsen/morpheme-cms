/**
 * @param {string | undefined} envValue the MORPHEME_CONTENT_CHECKED variable
 * @param {string} head `git rev-parse HEAD`
 * @returns {boolean} true only when the variable is the commit being built
 */
export function alreadyChecked(envValue, head) {
  return typeof envValue === 'string' && envValue !== '' && envValue === head;
}
