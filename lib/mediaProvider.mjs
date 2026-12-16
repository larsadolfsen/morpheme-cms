const OPERATIONS = ['put', 'delete', 'list'];
const REQUEST_KEYS = ['method', 'url', 'headers', 'body'];
const LIST_KEYS = [...REQUEST_KEYS, 'entries', 'path', 'size'];
const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
const REFUSED_HEADERS = ['host', 'cookie', 'set-cookie', 'content-length'];
const URL_FIELDS = { request: ['path'], address: ['path'], transform: ['path', 'width', 'height', 'format', 'quality', 'fit'] };
const HEADER_FIELDS = ['token', 'contentType'];
const PLACEHOLDER = /\{(\w+)\}/g;
const JSON_PATH = /^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)*$/;
const HOST_NAME = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/;
const FILE_PATH = /^[A-Za-z0-9][A-Za-z0-9._-]*(\/[A-Za-z0-9][A-Za-z0-9._-]*)*$/;
export const MAX_PATH = 300;
export const FORMATS = Object.freeze(['avif', 'webp', 'jpeg', 'png']);
export const FITS = Object.freeze(['cover', 'contain', 'scale-down']);

/** @param {unknown} v @returns {v is Record<string, unknown>} */
const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
/** @param {unknown} v @returns {v is string} */
const isText = (v) => typeof v === 'string' && v.trim() !== '';

/** Whether a file path is one the gateway accepts: relative, plain names between slashes, no `..`. @param {unknown} path */
export const isFilePath = (path) =>
  typeof path === 'string' && path.length <= MAX_PATH && FILE_PATH.test(path) && !path.split('/').includes('..');

/** The hosts an https address with placeholders names, or null when it isn't a plain https address with a name host. @param {string} template */
function hostOf(template) {
  try {
    const u = new URL(template.replace(PLACEHOLDER, 'x'));
    if (u.protocol !== 'https:' || u.port || u.username || u.password || !HOST_NAME.test(u.hostname)) return null;
    if (/^https:\/\/[^/]*\{/.test(template)) return null;
    return u.hostname;
  } catch {
    return null;
  }
}

/** @param {string} template @param {string[]} allowed @param {string} at @param {string[]} fields @param {string[]} problems */
function urlProblems(template, allowed, at, fields, problems) {
  const host = hostOf(template);
  if (!host) problems.push(`${at} must be an https address with a name host, no port, no user info and no placeholder in the host.`);
  else if (!allowed.includes(host)) problems.push(`${at} uses the host ${host}, which is not in "hosts".`);
  for (const [, name] of template.matchAll(PLACEHOLDER))
    if (!fields.includes(name))
      problems.push(`${at} has the placeholder {${name}}, which only ${fields.map((f) => `{${f}}`).join(', ')} can be here.`);
  if (!template.includes('{path}')) problems.push(`${at} must hold {path}.`);
}

/** @param {unknown} request @param {string} at @param {string[]} keys @param {string[]} hosts @param {string[]} problems @param {boolean[]} needsToken */
function requestProblems(request, at, keys, hosts, problems, needsToken) {
  if (!isObject(request)) return void problems.push(`${at} must be an object.`);
  for (const key of Object.keys(request)) if (!keys.includes(key)) problems.push(`${at} has the unknown key "${key}".`);
  if (!METHODS.includes(/** @type {string} */ (request.method))) problems.push(`${at} "method" must be one of ${METHODS.join(', ')}.`);
  if (!isText(request.url)) problems.push(`${at} needs a "url".`);
  else urlProblems(request.url, hosts, `${at} "url"`, URL_FIELDS.request, problems);
  if ('headers' in request) {
    const headers = request.headers;
    if (!(isObject(headers) && Object.values(headers).every((v) => typeof v === 'string')))
      problems.push(`${at} "headers" must map names to strings.`);
    else
      for (const [name, value] of Object.entries(headers)) {
        if (!/^[A-Za-z][A-Za-z0-9-]*$/.test(name) || REFUSED_HEADERS.includes(name.toLowerCase()))
          problems.push(`${at} can't set the header "${name}".`);
        for (const [, field] of value.matchAll(PLACEHOLDER))
          if (!HEADER_FIELDS.includes(field))
            problems.push(`${at} header "${name}" has the placeholder {${field}}, which only {token} and {contentType} can be.`);
        if (value.includes('{token}')) needsToken.push(true);
      }
  }
  if ('body' in request) {
    if (typeof request.body !== 'string') problems.push(`${at} "body" must be a string.`);
    else if (request.body.includes('{token}')) problems.push(`${at} "body" may not hold {token}: a credential goes in a header.`);
    else if ([...request.body.matchAll(PLACEHOLDER)].some(([, name]) => name !== 'path'))
      problems.push(`${at} "body" may hold only {path}.`);
  }
}

/**
 * The problems of `mediaProvider` and `job` in an app.json (contract 5), each one English sentence.
 * @param {Record<string, unknown>} manifest @param {Set<string> | string[]} secretFields the names of the settings fields with `secret: true`
 * @returns {string[]}
 */
export function mediaProviderDeclProblems(manifest, secretFields) {
  /** @type {string[]} */
  const problems = [];
  const has = 'mediaProvider' in manifest;
  if (manifest.job === 'media-provider' && !has) problems.push('The job "media-provider" needs the key "mediaProvider".');
  if (has && manifest.job !== 'media-provider') problems.push('The key "mediaProvider" needs the key "job" set to "media-provider".');
  if (!has) return problems;
  if (manifest.role !== 'connector') problems.push('Only a connector may declare "mediaProvider": the key "role" must be "connector".');
  const decl = manifest.mediaProvider;
  if (!isObject(decl)) return [...problems, 'The key "mediaProvider" must be an object.'];
  for (const key of Object.keys(decl))
    if (!['hosts', 'auth', 'requests', 'address', 'transform'].includes(key))
      problems.push(`The key "mediaProvider" has the unknown key "${key}".`);

  const hosts = decl.hosts;
  if (!(Array.isArray(hosts) && hosts.length > 0 && hosts.every((h) => typeof h === 'string' && HOST_NAME.test(h))))
    problems.push('The key "mediaProvider" needs "hosts": a list of host names such as "api.example.com", with no scheme, port or path.');
  const allowed = Array.isArray(hosts) ? hosts.filter((h) => typeof h === 'string') : [];

  const auth = decl.auth;
  if (!(isObject(auth) && auth.type === 'credentials' && Object.keys(auth).length === 1))
    problems.push(
      'The key "mediaProvider" needs "auth" as { "type": "credentials" }: the admin enters a token in a secret setting named "token". OAuth is not built yet.',
    );

  const requests = decl.requests;
  /** @type {boolean[]} */
  const needsToken = [];
  if (!isObject(requests)) problems.push('The key "mediaProvider" needs "requests": an object with "put", "delete" and "list".');
  else {
    for (const key of Object.keys(requests))
      if (!OPERATIONS.includes(key)) problems.push(`The key "mediaProvider" "requests" has the unknown key "${key}".`);
    for (const operation of OPERATIONS) {
      const at = `The key "mediaProvider" request "${operation}"`;
      if (!(operation in requests)) problems.push(`${at} is missing.`);
      else requestProblems(requests[operation], at, operation === 'list' ? LIST_KEYS : REQUEST_KEYS, allowed, problems, needsToken);
    }
    const list = requests.list;
    if (isObject(list)) {
      if (!(typeof list.entries === 'string' && (list.entries === '' || JSON_PATH.test(list.entries))))
        problems.push('The request "list" needs "entries", the path to the list in the answer ("" when the answer is the list).');
      for (const key of ['path', 'size'])
        if (!(typeof list[key] === 'string' && JSON_PATH.test(list[key])))
          problems.push(`The request "list" needs "${key}", the path to it inside each entry.`);
    }
    const put = requests.put;
    if (isObject(put) && ['GET', 'DELETE'].includes(/** @type {string} */ (put.method)))
      problems.push('The request "put" sends the file, so its method can\'t be GET or DELETE.');
    if (isObject(put) && 'body' in put) problems.push('The request "put" has no "body": the body is the file.');
  }
  for (const key of /** @type {const} */ (['address', 'transform']))
    if (key in decl) {
      if (!isText(decl[key])) problems.push(`The key "mediaProvider" "${key}" must be an address template.`);
      else urlProblems(decl[key], allowed, `The key "mediaProvider" "${key}"`, URL_FIELDS[key], problems);
    }
  const names = new Set(secretFields);
  if (needsToken.length && !names.has('token'))
    problems.push('A request uses {token}, so "settings" needs a field named "token" with "secret": true.');
  return problems;
}

/** A value is filled in as it is, because a path, a number or a listed word holds nothing a URL or a header would need escaped. @param {string} template @param {Record<string, string>} values */
const fill = (template, values) => template.replace(PLACEHOLDER, (all, name) => (name in values ? values[name] : all));

/**
 * The request of one operation, filled in. The token is put in only where the header says `{token}`.
 * @param {any} provider the `mediaProvider` of an app.json
 * @param {'put' | 'delete' | 'list'} operation @param {{ path: string, contentType?: string, token: string }} values
 * @returns {{ url: string, method: string, headers: Record<string, string>, body?: string }}
 */
export function mediaRequest(provider, operation, { path, contentType = 'application/octet-stream', token }) {
  const spec = provider.requests[operation];
  return {
    url: fill(spec.url, { path }),
    method: spec.method,
    headers: Object.fromEntries(Object.entries(spec.headers ?? {}).map(([name, value]) => [name, fill(value, { token, contentType })])),
    ...(typeof spec.body === 'string' ? { body: fill(spec.body, { path }) } : {}),
  };
}

/** The address a browser fetches a file from, or null when the provider has none. @param {any} provider @param {string} path */
export const mediaAddress = (provider, path) => (provider.address ? fill(provider.address, { path }) : null);

/**
 * The address of a file at a size, or null when the provider has no `transform`.
 * @param {any} provider @param {{ path: string, width: number, height?: number, format: string, quality?: number, fit?: string }} wanted
 */
export function mediaTransform(provider, { path, width, height, format, quality = 80, fit = 'cover' }) {
  if (!provider.transform) return null;
  const whole = (v) => Number.isInteger(v) && v >= 1 && v <= 10_000;
  if (
    !whole(width) ||
    (height !== undefined && !whole(height)) ||
    !FORMATS.includes(format) ||
    !FITS.includes(fit) ||
    !(Number.isInteger(quality) && quality >= 1 && quality <= 100)
  )
    throw new Error('The size, format, quality or fit is not valid.');
  return fill(provider.transform, { path, width: String(width), height: String(height ?? ''), format, quality: String(quality), fit });
}

/** @param {unknown} data @param {string} path */
function at(data, path) {
  let value = data;
  for (const part of path === '' ? [] : path.split('.')) {
    if (!isObject(value) || !Object.hasOwn(value, part)) return undefined;
    value = value[part];
  }
  return value;
}

/** The files a `list` answer holds. An entry without a valid path or a size is left out. @param {any} provider @param {unknown} data @returns {{ path: string, size: number }[]} */
export function mediaListFrom(provider, data) {
  const { entries, path, size } = provider.requests.list;
  const rows = at(data, entries);
  if (!Array.isArray(rows)) return [];
  const files = [];
  for (const row of rows) {
    const name = at(row, path);
    const bytes = Number(at(row, size));
    if (isFilePath(name) && Number.isFinite(bytes) && bytes >= 0)
      files.push({ path: /** @type {string} */ (name), size: Math.floor(bytes) });
  }
  return files;
}
