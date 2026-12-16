import { AsyncLocalStorage } from 'node:async_hooks';

export const API_LIMITS = Object.freeze({
  timeoutMs: 10_000,
  requestBytes: 1_048_576,
  responseBytes: 1_048_576,
  callsPerMinute: 60,
  redirects: 3,
});

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
const REFUSED_HEADERS = ['authorization', 'cookie', 'host', 'set-cookie'];
const REFUSED_SECRET_HEADERS = ['authorization', 'cookie', 'host', 'set-cookie'];
const HEADER_NAME = /^[A-Za-z0-9-]+$/;

/** @typedef {{ ok: false, status: 0, headers: {}, error: { code: 'denied' | 'rate-limited' | 'failed', message: string } }} Failure */
/** @typedef {{ ok: boolean, status: number, headers: Record<string, string>, body: unknown, error?: { code: 'failed', message: string } }} Answer */
/** @typedef {{ host: string, path: string, query?: Record<string, string | number | boolean>, method?: string, headers?: Record<string, string>, body?: unknown, secret?: string, secretHeader?: string }} ApiRequest */
/** @typedef {{ hosts: string[], secrets: string[] }} AppAccess */

/** @param {'denied' | 'rate-limited' | 'failed'} code @param {string} message @returns {Failure} */
const failure = (code, message) => ({ ok: false, status: 0, headers: {}, error: { code, message } });

/** @type {AsyncLocalStorage<{ app: string, context: unknown }>} */
const caller = new AsyncLocalStorage();

/**
 * The gateway of one site. Which app is calling comes from `runAs`, never from the call, so an app can't name another app.
 * `context` is whatever the host needs to read the app's secrets, like the Worker's bindings: the app never sees it.
 *
 * @param {{
 *   apps: Record<string, AppAccess>,
 *   secretOf: (app: string, name: string, context: unknown) => Promise<string | null>,
 *   send?: typeof fetch,
 *   log?: (line: string) => void,
 *   now?: () => number,
 * }} options
 */
export function openGateway({ apps, secretOf, send = fetch, log = console.log, now = Date.now }) {
  /** @type {Map<string, number[]>} */
  const calls = new Map();

  const limited = (app, host) => {
    const key = `${app} ${host}`;
    const recent = (calls.get(key) ?? []).filter((at) => at > now() - 60_000);
    if (recent.length >= API_LIMITS.callsPerMinute) {
      calls.set(key, recent);
      return true;
    }
    calls.set(key, [...recent, now()]);
    return false;
  };

  const check = (access, request) => {
    if (!access) return 'The app may not call outside services.';
    if (!request || typeof request.host !== 'string' || !access.hosts.includes(request.host))
      return `The host ${request?.host} is not one of the hosts the app declared.`;
    if (typeof request.path !== 'string' || !request.path.startsWith('/') || /[?#\\\u0000-\u001f]/.test(request.path))
      return 'The path must start with / and hold no ?, # or control character. Put the query values in `query`.';
    if (request.method !== undefined && !METHODS.includes(request.method)) return `The method must be one of ${METHODS.join(', ')}.`;
    for (const name of Object.keys(request.headers ?? {}))
      if (!HEADER_NAME.test(name) || REFUSED_HEADERS.includes(name.toLowerCase()))
        return `The header ${name} is set by the gateway or not allowed.`;
    if (request.secret !== undefined && !access.secrets.includes(request.secret))
      return `${request.secret} is not a secret setting of the app.`;
    if (
      request.secretHeader !== undefined &&
      (!HEADER_NAME.test(request.secretHeader) || REFUSED_SECRET_HEADERS.includes(request.secretHeader.toLowerCase()))
    )
      return `The header ${request.secretHeader} can't hold a secret.`;
    return null;
  };

  const addressOf = ({ host, path, query = {} }) => {
    const url = new URL(`https://${host}`);
    url.pathname = path;
    for (const [name, value] of Object.entries(query)) url.searchParams.set(name, String(value));
    return url;
  };

  const readBody = async (response) => {
    const reader = response.body?.getReader();
    const chunks = [];
    let size = 0;
    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > API_LIMITS.responseBytes) {
        await reader.cancel();
        throw new Error(`The answer is larger than ${API_LIMITS.responseBytes} bytes.`);
      }
      chunks.push(value);
    }
    const text = new TextDecoder().decode(await new Blob(chunks).arrayBuffer());
    if (!(response.headers.get('content-type') ?? '').includes('json')) return text;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  };

  /** @param {ApiRequest} request @returns {Promise<Answer | Failure>} */
  async function apiFetch(request) {
    const { app, context } = caller.getStore() ?? {};
    const started = now();
    const done = (answer) => {
      log(
        JSON.stringify({
          app,
          contract: 'api',
          operation: 'fetch',
          host: request?.host,
          result: answer.ok ? 'ok' : (answer.error?.code ?? 'failed'),
          status: answer.status,
          ms: now() - started,
        }),
      );
      return answer;
    };
    if (!app) return done(failure('denied', 'The gateway was called outside an app.'));
    const access = apps[app];
    const problem = check(access, request);
    if (problem) return done(failure('denied', problem));
    if (limited(app, request.host))
      return done(failure('rate-limited', `The app is over ${API_LIMITS.callsPerMinute} calls a minute to ${request.host}.`));

    const headers = new Headers(request.headers);
    let body;
    if (request.body !== undefined) {
      body = typeof request.body === 'string' ? request.body : JSON.stringify(request.body);
      if (typeof request.body !== 'string' && !headers.has('content-type')) headers.set('content-type', 'application/json');
      if (new TextEncoder().encode(body).byteLength > API_LIMITS.requestBytes)
        return done(failure('failed', `The body is larger than ${API_LIMITS.requestBytes} bytes.`));
    }
    if (request.secret !== undefined) {
      const value = await secretOf(app, request.secret, context);
      if (!value) return done(failure('failed', `The secret ${request.secret} is not set.`));
      if (request.secretHeader) headers.set(request.secretHeader, value);
      else headers.set('authorization', `Bearer ${value}`);
    }

    try {
      let url = addressOf(request);
      let method = request.method ?? 'GET';
      for (let hops = 0; ; hops++) {
        const response = await send(url, {
          method,
          headers,
          body: method === 'GET' ? undefined : body,
          redirect: 'manual',
          signal: AbortSignal.timeout(API_LIMITS.timeoutMs),
        });
        const location = response.status >= 300 && response.status < 400 ? response.headers.get('location') : null;
        if (location) {
          const next = new URL(location, url);
          if (next.protocol !== 'https:' || next.host !== request.host || hops >= API_LIMITS.redirects)
            return done(failure('denied', `The answer redirects away from ${request.host}, which the gateway doesn't follow.`));
          if (response.status !== 307 && response.status !== 308) method = 'GET';
          url = next;
          continue;
        }
        const answerHeaders = Object.fromEntries([...response.headers].filter(([name]) => name.toLowerCase() !== 'set-cookie'));
        const answer = { ok: response.ok, status: response.status, headers: answerHeaders, body: await readBody(response) };
        return done(response.ok ? answer : { ...answer, error: { code: 'failed', message: `The service answered ${response.status}.` } });
      }
    } catch (error) {
      return done(failure('failed', error instanceof Error ? error.message : String(error)));
    }
  }

  return {
    /** Runs `work` as the app: every gateway call inside it, however deep, is that app's. @template T @param {string} app @param {unknown} context @param {() => T} work @returns {T} */
    runAs: (app, context, work) => caller.run({ app, context }, work),
    api: { fetch: apiFetch },
  };
}

/** @type {ReturnType<typeof openGateway> | null} */
let open = null;

/** The site's Worker calls this once, with the apps' access and the way to read their secrets. @param {Parameters<typeof openGateway>[0]} options */
export const configureGateway = (options) => {
  open = openGateway(options);
  return open;
};

export const gateway = {
  api: {
    fetch: (/** @type {ApiRequest} */ request) =>
      open ? open.api.fetch(request) : Promise.resolve(failure('failed', 'The site has not set up its gateway.')),
  },
};
