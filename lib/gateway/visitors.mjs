/** @type {Map<string, number>} */
const calls = new Map();
let minute = 0;

/** An IPv6 address without its last half, which one visitor can change freely, and an IPv4 address as it is. @param {string} address */
export function networkOf(address) {
  if (!address.includes(':')) return address;
  const [start, end] = address.split('::').map((part) => part.split(':').filter(Boolean));
  const zeros = end ? Array(Math.max(0, 8 - start.length - end.length)).fill('0') : [];
  return [...start, ...zeros, ...(end ?? [])].slice(0, 4).join(':');
}

/** Counts one more call to an app, and returns how many the visitor has made this minute. @param {string} app @param {string} visitor */
export function callsOf(app, visitor) {
  const current = Math.floor(Date.now() / 60_000);
  if (current !== minute) calls.clear();
  minute = current;
  const key = `${app} ${visitor}`;
  calls.set(key, (calls.get(key) ?? 0) + 1);
  return calls.get(key);
}
