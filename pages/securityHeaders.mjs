import headers from './_headers.txt?raw';

/** The headers every page and file of a site has, as name and value: the rules under `/*` in `_headers.txt`. */
export const SECURITY_HEADERS = [...headers.match(/^\/\*\r?\n((?:[ \t]+.*\r?\n)+)/m)[1].matchAll(/([\w-]+):[ \t]*(.*\S)/g)].map(
  ([, name, value]) => [name, value],
);
