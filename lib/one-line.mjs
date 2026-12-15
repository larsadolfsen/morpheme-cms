const BREAK = /[\r\n]/;

/** @param {string} text */
export function oneLine(text) {
  let out = '';
  let pending = false;
  let space = '';
  for (const ch of String(text)) {
    if (/\s/.test(ch)) {
      if (BREAK.test(ch)) pending = true;
      space += ch;
    } else {
      out += pending ? ' ' : space;
      out += ch;
      pending = false;
      space = '';
    }
  }
  return out + (pending ? ' ' : space);
}
