import { AsyncLocalStorage } from 'node:async_hooks';
import { inTurn } from './turns.mjs';

export const API_LIMITS = Object.freeze({
  timeoutMs: 10_000,
  requestBytes: 1_048_576,
  responseBytes: 1_048_576,
  callsPerMinute: 60,
  redirects: 3,
});

export const STORAGE_READS_PER_MINUTE = 600;
export const TASK_CALLS_PER_MINUTE = 60;

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
const HOST_NAME = /^[a-z0-9.-]+$/i;
const REFUSED_HEADERS = ['authorization', 'cookie', 'host'];
const REFUSED_SECRET_HEADERS = ['cookie', 'host', 'set-cookie'];
const HEADER_VALUE = /^[\x20-\x7e]+$/;
const NO_FAILURE = ['ok', 'conflict'];

/** @typedef {{ host: string, path: string, query?: Record<string, string | number | boolean>, method?: string, headers?: Record<string, string>, body?: unknown, secret?: string, secretHeader?: string }} ApiRequest */
/** @typedef {'denied' | 'rate-limited' | 'failed'} ApiCode */
/** @typedef {{ ok: boolean, status: number, headers: Record<string, string>, body: unknown, error?: { code: ApiCode, message: string } }} ApiAnswer */

/** @param {ApiCode} code @param {string} message @returns {ApiAnswer} */
const failure = (code, message) => ({ ok: false, status: 0, headers: {}, body: null, error: { code, message } });

/** @param {string | undefined} text */
const bytes = (text) => new TextEncoder().encode(text).byteLength;

/** @typedef {(operation: 'get' | 'list' | 'save', ...args: unknown[]) => Promise<import('./storage.mjs').GatewayResult>} AppStorage */
/** @typedef {(operation: 'save' | 'delete' | 'list', ...args: any[]) => Promise<import('./storage.mjs').GatewayResult>} AppTasks */
/** @typedef {(operation: 'upload', ...args: any[]) => Promise<import('./storage.mjs').GatewayResult>} AppMedia */
/** @typedef {{ hosts?: string[], secrets?: string[], secretHost?: (name: string) => string | undefined, secretOf?: (name: string) => Promise<string | null>, storage?: AppStorage, media?: AppMedia, tasks?: AppTasks, visitor?: string, onFailure?: (failure: import('./failures.mjs').Failure) => void }} ApiGrant */

/** @param {ApiGrant} grant @param {ApiRequest} request */
function refusal({ hosts = [], secrets = [], secretHost }, request) {
  if (!hosts.includes(request.host)) return `The host ${request.host} is not one of the hosts the app declared.`;
  if (typeof request.path !== 'string' || !request.path.startsWith('/') || /[?#]/.test(request.path))
    return 'The path must start with / and hold no ? or #. Put the query values in `query`.';
  if (!METHODS.includes(request.method ?? 'GET')) return `The method must be one of ${METHODS.join(', ')}.`;
  const { secret, secretHeader } = request;
  if (secret !== undefined && !secrets.includes(secret)) return `The app declares no secret setting named ${secret}.`;
  const only = secret === undefined ? undefined : secretHost?.(secret);
  if (only !== undefined && only !== request.host) return `The secret ${secret} is for ${only} only.`;
  if (secretHeader !== undefined && (secret === undefined || REFUSED_SECRET_HEADERS.includes(String(secretHeader).toLowerCase())))
    return `\`secretHeader\` needs a \`secret\`, and can't be one of ${REFUSED_SECRET_HEADERS.join(', ')}.`;
  return null;
}

/** @param {Response} response @returns {Promise<unknown>} The body, or `undefined` when it is over the size limit. */
async function bodyOf(response) {
  const reader = response.body?.getReader();
  const chunks = [];
  let size = 0;
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > API_LIMITS.responseBytes) {
      await reader.cancel();
      return undefined;
    }
    chunks.push(value);
  }
  const text = await new Blob(chunks).text();
  if (!response.headers.get('content-type')?.includes('json')) return text;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/** @param {string} text */
const unescaped = (text) =>
  text.replace(/\\u([\da-f]{4})|%([\da-f]{2})/gi, (_, unit, byte) => String.fromCharCode(parseInt(unit ?? byte, 16))).replaceAll('\\', '');

/** @param {unknown} value @param {string} secret */
export const holds = (value, secret) => {
  const text = JSON.stringify(value) ?? '';
  return [secret, JSON.stringify(secret).slice(1, -1)].some((form) => text.includes(form)) || unescaped(text).includes(unescaped(secret));
};

/** @param {Response} response @param {string | undefined} secret @returns {Promise<ApiAnswer>} */
async function answerOf(response, secret) {
  const { ok, status } = response;
  const body = await bodyOf(response);
  if (body === undefined) return { ...failure('failed', `The answer is larger than ${API_LIMITS.responseBytes} bytes.`), status };
  const headers = Object.fromEntries([...response.headers].filter(([name]) => name !== 'set-cookie'));
  if (secret !== undefined && holds([headers, body], secret))
    return { ...failure('failed', "The answer holds the secret, so the gateway doesn't pass it on."), status };
  const answer = { ok, status, headers, body };
  return ok ? answer : { ...answer, error: { code: 'failed', message: `The service answered ${status}.` } };
}

/** @template T @param {T} value @returns {T | null} */
function copyOf(value) {
  try {
    return structuredClone(value);
  } catch {
    return null;
  }
}

/** @param {{ send?: typeof fetch, log?: (line: string) => void, now?: () => number }} [options] */
export function openApi({ send = (url, init) => fetch(url, init), log = console.log, now = Date.now } = {}) {
  /** @type {AsyncLocalStorage<{ app: string } & ApiGrant>} */
  const caller = new AsyncLocalStorage();
  /** @type {Map<string, { at: number, visitor?: string }[]>} */
  const calls = new Map();

  const limited = (key, perMinute = API_LIMITS.callsPerMinute) => {
    const { visitor } = caller.getStore() ?? {};
    const recent = (calls.get(key) ?? []).filter(({ at }) => at > now() - 60_000);
    const own = visitor ? recent.filter((call) => call.visitor === visitor).length : 0;
    const over = recent.length >= perMinute || own >= perMinute / 2;
    if (!over) recent.push({ at: now(), visitor });
    calls.set(key, recent);
    return over;
  };
  const overLimit = (host) =>
    `The app is over ${API_LIMITS.callsPerMinute} calls a minute to ${host}, or one visitor is over half of them.`;

  const line = (entry, result, started, declaredHost) => {
    log(JSON.stringify({ ...entry, result, ms: now() - started }));
    if (NO_FAILURE.includes(result)) return;
    const { contract, operation } = entry;
    caller.getStore()?.onFailure?.({ contract, operation, host: declaredHost, result });
  };
  const write = (app, host, result, started, declaredHost = host) =>
    line({ app, contract: 'api', operation: 'fetch', host }, result, started, declaredHost);

  /** @param {ApiRequest} request @param {string | undefined} secret @returns {Promise<ApiAnswer>} */
  async function perform(request, secret) {
    const headers = new Headers(request.headers);
    const refused = REFUSED_HEADERS.find((name) => headers.has(name));
    if (refused) return failure('denied', `The gateway sets the header ${refused}, so an app can't.`);
    const body = request.body === undefined || typeof request.body === 'string' ? request.body : JSON.stringify(request.body);
    if (body !== request.body && !headers.has('content-type')) headers.set('content-type', 'application/json');
    if (bytes(body) > API_LIMITS.requestBytes) return failure('failed', `The body is larger than ${API_LIMITS.requestBytes} bytes.`);
    if (secret !== undefined)
      headers.set(request.secretHeader ?? 'authorization', request.secretHeader === undefined ? `Bearer ${secret}` : secret);

    let url = new URL(`https://${request.host}`);
    url.pathname = request.path;
    for (const [name, value] of Object.entries(request.query ?? {})) url.searchParams.set(name, String(value));
    let method = request.method ?? 'GET';
    const signal = AbortSignal.timeout(API_LIMITS.timeoutMs);
    for (let redirects = 0; ; redirects++) {
      const response = await send(url, { method, headers, body: method === 'GET' ? undefined : body, redirect: 'manual', signal });
      const location = response.status >= 300 && response.status < 400 && response.headers.get('location');
      if (!location) return answerOf(response, secret);
      await response.body?.cancel();
      const next = new URL(location, url);
      if (next.protocol !== 'https:' || next.host !== request.host)
        return failure('denied', `The answer redirects away from ${request.host}, which the gateway doesn't follow.`);
      if (redirects === API_LIMITS.redirects) return failure('failed', `The answer redirects more than ${API_LIMITS.redirects} times.`);
      if (response.status === 303 || (method === 'POST' && response.status < 303)) method = 'GET';
      url = next;
    }
  }

  return {
    /** @template T @param {string} app @param {ApiGrant} grant @param {() => T} work @returns {T} */
    runAs: (app, grant, work) => caller.run({ app, ...grant }, work),

    /** @param {ApiRequest} asked @returns {Promise<ApiAnswer>} */
    async fetch(asked) {
      const request = { ...asked };
      const { app, ...grant } = caller.getStore() ?? {};
      const started = now();
      const done = (answer) => {
        const declared = grant.hosts?.includes(request.host) ? request.host : '';
        write(app, HOST_NAME.test(request.host) ? request.host : undefined, answer.error?.code ?? 'ok', started, declared);
        return answer;
      };
      const refused = refusal(grant, request);
      if (refused) return done(failure('denied', refused));
      if (limited(`${app} ${request.host}`)) return done(failure('rate-limited', overLimit(request.host)));
      try {
        const secret = request.secret === undefined ? undefined : ((await grant.secretOf(request.secret)) ?? '');
        if (secret !== undefined && !HEADER_VALUE.test(secret))
          return done(failure('failed', `The secret ${request.secret} isn't set, or holds a character a header can't carry.`));
        return done(await perform(request, secret));
      } catch (error) {
        if (request.secret !== undefined) return done(failure('failed', `The call with a secret failed (${error?.name}).`));
        return done(failure('failed', error instanceof Error ? error.message : String(error)));
      }
    },

    /** @param {'get' | 'list' | 'save'} operation @param {...unknown} args @returns {Promise<import('./storage.mjs').GatewayResult>} */
    async storage(operation, ...args) {
      const { app, storage, visitor } = caller.getStore() ?? {};
      const started = now();
      const done = (answer) => {
        line({ app, contract: 'storage', operation }, answer.error?.code ?? 'ok', started);
        return answer;
      };
      const refuse = (code, message) => done({ ok: false, error: { code, message } });
      if (!storage) return refuse('denied', 'Only an app\u2019s server code uses gateway.storage.');
      if (operation === 'save') {
        const asked = copyOf(args);
        if (!asked) return refuse('failed', 'The save holds something that can\u2019t be stored, like a function.');
        const save = () => inTurn(`${app} saves`, 1, () => storage(operation, ...asked));
        return done(await (visitor ? inTurn(`${app} saves ${visitor}`, 1, save) : save()));
      }
      if (limited(`${app} storage`, STORAGE_READS_PER_MINUTE))
        return refuse('rate-limited', `The app is over ${STORAGE_READS_PER_MINUTE} reads a minute, or one visitor is over half of them.`);
      return done(await storage(operation, ...args));
    },

    /** @param {'upload'} operation @param {...unknown} args @returns {Promise<import('./storage.mjs').GatewayResult>} */
    async media(operation, ...args) {
      const { app, media } = caller.getStore() ?? {};
      const started = now();
      const done = (answer) => {
        line({ app, contract: 'media', operation }, answer.error?.code ?? 'ok', started);
        return answer;
      };
      const refuse = (code, message) => done({ ok: false, error: { code, message } });
      if (!media) return refuse('denied', 'Only an app\u2019s server code uses gateway.media.');
      return done(await media(operation, ...args));
    },

    /** @param {'save' | 'delete' | 'list'} operation @param {...unknown} args @returns {Promise<import('./storage.mjs').GatewayResult>} */
    async tasks(operation, ...args) {
      const { app, tasks } = caller.getStore() ?? {};
      const started = now();
      const done = (answer) => {
        line({ app, contract: 'tasks', operation }, answer.error?.code ?? 'ok', started);
        return answer;
      };
      const refuse = (code, message) => done({ ok: false, error: { code, message } });
      if (!tasks) return refuse('denied', 'Only an app\u2019s server code uses gateway.tasks.');
      if (limited(`${app} tasks`, TASK_CALLS_PER_MINUTE))
        return refuse(
          'rate-limited',
          `The app is over ${TASK_CALLS_PER_MINUTE} calls a minute to its tasks, or one visitor is over half of them.`,
        );
      try {
        return done(await tasks(operation, ...args));
      } catch {
        return refuse('failed', `The tasks operation ${operation} failed`);
      }
    },

    /** @template T @param {string} app @param {string | undefined} server @param {unknown} args @param {() => Promise<T>} work @returns {Promise<T>} */
    async mcp(app, server, args, work) {
      const host = server && new URL(server).host;
      const started = now();
      const refuse = (result, status, message) => {
        write(app, host, result, started);
        throw Object.assign(new Error(message), { status });
      };
      if (limited(`${app} ${host}`)) refuse('rate-limited', 429, overLimit(host));
      if (bytes(JSON.stringify(args)) > API_LIMITS.requestBytes) refuse('failed', 413, 'too big');
      try {
        const value = await work();
        write(app, host, 'ok', started);
        return value;
      } catch (error) {
        write(app, host, error?.status === 403 ? 'denied' : 'failed', started);
        throw error;
      }
    },
  };
}

export const api = openApi();
