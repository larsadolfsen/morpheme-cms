import { AsyncLocalStorage } from 'node:async_hooks';
import { isFilePath, mediaAddress, mediaListFrom, mediaRequest, mediaTransform } from './mediaProvider.mjs';

export const API_LIMITS = Object.freeze({
  timeoutMs: 10_000,
  requestBytes: 1_048_576,
  responseBytes: 1_048_576,
  callsPerMinute: 60,
  redirects: 3,
});

/** Types an app can never write, whatever its app.json says: its own install records and settings, what visitors create, and accounts. */
export const WRITE_NEVER = Object.freeze(['SoftwareApplication', 'AgreeAction', 'ReserveAction', 'Person']);

export const STORAGE_LIMITS = Object.freeze({ callsPerMinute: 600 });

export const MEDIA_LIMITS = Object.freeze({ timeoutMs: 30_000, fileBytes: 25 * 1_048_576, callsPerMinute: 600 });

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
const REFUSED_HEADERS = ['authorization', 'cookie', 'host', 'set-cookie'];
const REFUSED_SECRET_HEADERS = ['authorization', 'cookie', 'host', 'set-cookie'];
const HEADER_NAME = /^[A-Za-z0-9-]+$/;

/** @typedef {{ ok: false, status: 0, headers: {}, error: { code: 'denied' | 'rate-limited' | 'conflict' | 'failed', message: string } }} Failure */
/** @typedef {{ kind: 'visitor' } | { kind: 'account', id: string, role?: string }} Reader */
/** @typedef {{ ok: boolean, status: number, headers: Record<string, string>, body: unknown, error?: { code: 'failed', message: string } }} Answer */
/** @typedef {{ host: string, path: string, query?: Record<string, string | number | boolean>, method?: string, headers?: Record<string, string>, body?: unknown, secret?: string, secretHeader?: string }} ApiRequest */
/** @typedef {{ type: string, fields?: string[] }} WriteAccess */
/** @typedef {{ hosts: string[], secrets: string[], writes?: WriteAccess[] }} AppAccess */

/** @param {'denied' | 'rate-limited' | 'conflict' | 'failed'} code @param {string} message @returns {Failure} */
const failure = (code, message) => ({ ok: false, status: 0, headers: {}, error: { code, message } });

/** @type {AsyncLocalStorage<{ app?: string, site?: true, reader?: Reader, context: unknown }>} */
const caller = new AsyncLocalStorage();

/**
 * The gateway of one site. Which app is calling comes from `runAs`, never from the call, so an app can't name another app.
 * `context` is whatever the host needs to read the app's secrets, like the Worker's bindings: the app never sees it.
 *
 * @param {{
 *   apps: Record<string, AppAccess>,
 *   secretOf: (app: string, name: string, context: unknown) => Promise<string | null>,
 *   media?: { app: string, provider: any },
 *   storage?: ReturnType<typeof import('./storage/storage.mjs').openStorage>,
 *   send?: typeof fetch,
 *   log?: (line: string) => void,
 *   now?: () => number,
 * }} options
 */
export function openGateway({ apps, secretOf, media, storage, send = fetch, log = console.log, now = Date.now }) {
  /** @type {Map<string, number[]>} */
  const calls = new Map();

  const limited = (app, host, max = API_LIMITS.callsPerMinute) => {
    const key = `${app} ${host}`;
    const recent = (calls.get(key) ?? []).filter((at) => at > now() - 60_000);
    if (recent.length >= max) {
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

  const text = (v) => typeof v === 'string' && v !== '' && v.length <= 200;
  const isChange = (c) =>
    c &&
    typeof c === 'object' &&
    c.document &&
    typeof c.document === 'object' &&
    text(c.document['@id']) &&
    text(c.document['@type']) &&
    (c.openedAt === null || typeof c.openedAt === 'string');
  const STORAGE_INPUT = {
    get: (i) =>
      i &&
      typeof i === 'object' &&
      text(i.id) !== text(i.url) &&
      (i.id === undefined || text(i.id)) &&
      (i.url === undefined || text(i.url)),
    list: (i) => i === undefined || (i && typeof i === 'object' && !Array.isArray(i)),
    save: (i) => Array.isArray(i) && i.length > 0 && i.length <= 500 && i.every(isChange),
    publish: text,
    archive: text,
    restore: text,
    delete: text,
    history: text,
    usage: (i) => i === undefined,
  };
  const STORAGE_PUBLIC = ['get', 'list'];
  const BLOCK_LINE = /::block\{#([^}]+)\}/g;
  const OWN_FIELDS = ['dateModified'];

  /**
   * What an app may do in storage is what its app.json `writes` lists, and nothing else. A type with no `fields` is the app's own: it reads
   * the drafts, saves, publishes, archives, restores, deletes and reads the history of its documents. A type with `fields` is one it
   * only edits: it changes those fields of a document that exists, and nothing else of it. Anything else is read as a visitor reads.
   * @param {string} app @param {WriteAccess[]} writes
   */
  function appStorage(app, writes) {
    /** @type {Reader} */
    const own = { kind: 'account', id: `app:${app}` };
    const rule = (type) => writes.find((w) => w.type === type && !WRITE_NEVER.includes(w.type));
    const wholeType = (type) => rule(type) !== undefined && rule(type)?.fields === undefined;
    const fieldsDiffer = (before, after, allowed) =>
      [...new Set([...Object.keys(before), ...Object.keys(after)])].find(
        (key) => !allowed.includes(key) && !OWN_FIELDS.includes(key) && JSON.stringify(before[key]) !== JSON.stringify(after[key]),
      );

    /** The documents an id reaches through its blocks, itself first, or null when one is not a type of the app's own. */
    const reach = async (id) => {
      const found = [];
      const queue = [id];
      while (queue.length) {
        const at = queue.shift();
        if (found.some((d) => d['@id'] === at)) continue;
        if (found.length >= 200) return null;
        const document = await storage.get(own, { id: at });
        if (!document || !wholeType(document['@type'])) return null;
        found.push(document);
        for (const [, block] of String(document.text ?? '').matchAll(BLOCK_LINE)) queue.push(block);
      }
      return found;
    };

    return {
      get: async (input) => {
        if (writes.length) {
          const full = await storage.get(own, input);
          if (full && wholeType(full['@type'])) return { ok: true, document: full };
        }
        return { ok: true, document: await storage.get({ kind: 'visitor' }, input) };
      },
      list: async (input = {}) => ({ ok: true, documents: await storage.list(wholeType(input.type) ? own : { kind: 'visitor' }, input) }),
      save: async (changes) => {
        for (const { document } of changes) {
          const type = document['@type'];
          const allowed = rule(type);
          if (!allowed) return failure('denied', `The app may not save documents of the type ${type}.`);
          const before = await storage.get(own, { id: document['@id'] });
          if (before && before['@type'] !== type) return failure('denied', `${document['@id']} is not a ${type}.`);
          if (allowed.fields) {
            if (!before) return failure('denied', `The app may change fields of a ${type}, never make one.`);
            const field = fieldsDiffer(before, document, allowed.fields);
            if (field) return failure('denied', `The app may not change ${field} of a ${type}.`);
          }
        }
        return null;
      },
      byId: async (operation, id) => {
        const ok = operation === 'history' ? wholeType((await storage.get(own, { id }))?.['@type']) : await reach(id);
        return ok ? null : failure('denied', 'The app may only do this to documents of its own types.');
      },
    };
  }

  const appGates = new Map();
  const gateOf = (app) => {
    if (!appGates.has(app)) appGates.set(app, appStorage(app, apps[app]?.writes ?? []));
    return appGates.get(app);
  };

  /**
   * One call of the storage contract. An app reads as a visitor does, plus the documents of the types its app.json `writes` lists, and
   * writes only those. The site's own code names the reader, and a visitor reader can't write.
   * @param {'get' | 'list' | 'save' | 'publish' | 'archive' | 'restore' | 'delete' | 'history' | 'usage'} operation @param {any} input
   */
  async function storageCall(operation, input) {
    const { app, site, reader: given } = caller.getStore() ?? {};
    const started = now();
    const done = (answer) => {
      log(
        JSON.stringify({
          app: app ?? (site ? 'site' : undefined),
          contract: 'storage',
          operation,
          result: answer.ok ? 'ok' : answer.error.code,
          ms: now() - started,
        }),
      );
      return answer;
    };
    if (!app && !site) return done(failure('denied', 'The gateway was called outside the site and its apps.'));
    if (!storage) return done(failure('failed', 'The site has no storage.'));
    if (!STORAGE_INPUT[operation](input)) return done(failure('denied', `The input of ${operation} is not valid.`));
    /** @type {Reader} */
    const reader = app ? { kind: 'account', id: `app:${app}` } : (given ?? { kind: 'visitor' });
    if (!app && !STORAGE_PUBLIC.includes(operation) && reader.kind === 'visitor')
      return done(failure('denied', 'Only a signed-in account may do this.'));
    if (app && operation === 'usage') return done(failure('denied', "An app can't read the size of the database."));
    if (app && limited(app, 'storage', STORAGE_LIMITS.callsPerMinute))
      return done(failure('rate-limited', `The app is over ${STORAGE_LIMITS.callsPerMinute} calls a minute to the storage.`));
    try {
      if (app) {
        const gate = gateOf(app);
        if (operation === 'get') return done(await gate.get(input));
        if (operation === 'list') return done(await gate.list(input));
        const refused = operation === 'save' ? await gate.save(input) : await gate.byId(operation, input);
        if (refused) return done(refused);
      }
      switch (operation) {
        case 'get':
          return done({ ok: true, document: await storage.get(reader, input) });
        case 'list':
          return done({ ok: true, documents: await storage.list(reader, input ?? {}) });
        case 'save': {
          const result = await storage.save(reader, input);
          if (result.conflicts)
            return done({ ...failure('conflict', 'Someone saved these documents after they were opened.'), documents: result.conflicts });
          return done({ ok: true, documents: result.saved });
        }
        case 'publish':
          return done({ ok: true, documents: await storage.publish(reader, input) });
        case 'history':
          return done({ ok: true, revisions: await storage.history(reader, input) });
        case 'usage':
          return done({ ok: true, ...(await storage.usage()) });
        default:
          await storage[operation](reader, input);
          return done({ ok: true });
      }
    } catch {
      return done(failure('failed', 'The storage could not do that.'));
    }
  }

  /**
   * One call of the media contract. Only the site's own code may make it (`runAsSite`): an app can't yet, because no permission for
   * it exists. The provider's request is the one its app.json declares, to its declared hosts, with its own token.
   * @param {'put' | 'delete' | 'list'} operation @param {string} path @param {{ bytes?: Uint8Array, contentType?: string }} [file]
   */
  async function mediaFetch(operation, path, file = {}) {
    const { site, context } = caller.getStore() ?? {};
    const started = now();
    /** @type {string | undefined} */
    let host;
    const done = (answer) => {
      log(
        JSON.stringify({
          app: media?.app,
          contract: 'media',
          operation,
          host,
          result: answer.ok ? 'ok' : answer.error.code,
          status: answer.status ?? 0,
          ms: now() - started,
        }),
      );
      return answer;
    };
    if (!site) return done(failure('denied', "Only the site's own code may use the media contract."));
    if (!media) return done(failure('failed', 'The site has no media provider.'));
    if (!(isFilePath(path) || (operation === 'list' && path === '')))
      return done(failure('denied', 'The path must be a relative file path with no .. in it.'));
    if (operation === 'put') {
      if (!(file.bytes instanceof Uint8Array) || file.bytes.byteLength > MEDIA_LIMITS.fileBytes)
        return done(failure('failed', `The file must be bytes of at most ${MEDIA_LIMITS.fileBytes} bytes.`));
      if (file.contentType !== undefined && !/^[a-z]+\/[a-z0-9.+-]+$/.test(file.contentType))
        return done(failure('denied', 'The content type is not valid.'));
    }
    const usesToken = JSON.stringify(media.provider.requests[operation].headers ?? {}).includes('{token}');
    const token = usesToken ? await secretOf(media.app, 'token', context) : '';
    if (usesToken && !token) return done(failure('failed', "The provider's token is not set."));
    const request = mediaRequest(media.provider, operation, { path, contentType: file.contentType, token: token ?? '' });
    host = new URL(request.url).host;
    if (!media.provider.hosts.includes(host)) return done(failure('denied', `The host ${host} is not one of the provider's hosts.`));
    if (limited(media.app, host, MEDIA_LIMITS.callsPerMinute))
      return done(failure('rate-limited', `The provider is over ${MEDIA_LIMITS.callsPerMinute} calls a minute.`));
    try {
      const response = await send(request.url, {
        method: request.method,
        headers: request.headers,
        body: operation === 'put' ? file.bytes : request.body,
        redirect: 'manual',
        signal: AbortSignal.timeout(MEDIA_LIMITS.timeoutMs),
      });
      if (!response.ok) return done({ ...failure('failed', `The provider answered ${response.status}.`), status: response.status });
      if (operation !== 'list') return done({ ok: true, status: response.status, path });
      return done({ ok: true, status: response.status, files: mediaListFrom(media.provider, await readBody(response)) });
    } catch (error) {
      return done(failure('failed', error instanceof Error ? error.message : String(error)));
    }
  }

  const addressed = (work) => {
    if (!media) return failure('failed', 'The site has no media provider.');
    try {
      return { ok: true, url: work(media.provider) };
    } catch (error) {
      return failure('denied', error instanceof Error ? error.message : String(error));
    }
  };

  /** @param {string} path @param {(provider: any) => string | null} work */
  const withPath = (path, work) =>
    isFilePath(path) ? addressed(work) : failure('denied', 'The path must be a relative file path with no .. in it.');

  return {
    /** Runs `work` as the app: every gateway call inside it, however deep, is that app's. @template T @param {string} app @param {unknown} context @param {() => T} work @returns {T} */
    runAs: (app, context, work) => caller.run({ app, context }, work),
    /** Runs `work` as the site's own code, which may use the media contract and, as `reader`, the storage contract. A visitor reader is the default, and can't write. @template T @param {unknown} context @param {() => T} work @param {Reader} [reader] @returns {T} */
    runAsSite: (context, work, reader) => caller.run({ site: true, context, reader }, work),
    api: { fetch: apiFetch },
    storage: Object.fromEntries(Object.keys(STORAGE_INPUT).map((operation) => [operation, (input) => storageCall(operation, input)])),
    media: {
      put: (/** @type {{ path: string, bytes: Uint8Array, contentType?: string }} */ { path, bytes, contentType }) =>
        mediaFetch('put', path, { bytes, contentType }),
      delete: (/** @type {{ path: string }} */ { path }) => mediaFetch('delete', path),
      list: (/** @type {{ path?: string }} */ { path = '' } = {}) => mediaFetch('list', path),
      address: (/** @type {{ path: string }} */ { path }) => withPath(path, (provider) => mediaAddress(provider, path)),
      transform: (/** @type {Parameters<typeof mediaTransform>[1]} */ wanted) =>
        withPath(wanted.path, (provider) => mediaTransform(provider, wanted)),
    },
  };
}

/** @type {ReturnType<typeof openGateway> | null} */
let open = null;

/** The site's Worker calls this once, with the apps' access and the way to read their secrets. @param {Parameters<typeof openGateway>[0]} options */
export const configureGateway = (options) => {
  open = openGateway(options);
  return open;
};

const notSet = () => failure('failed', 'The site has not set up its gateway.');
const unset = () => Promise.resolve(notSet());

export const gateway = {
  storage: Object.fromEntries(
    ['get', 'list', 'save', 'publish', 'archive', 'restore', 'delete', 'history', 'usage'].map((operation) => [
      operation,
      (/** @type {any} */ input) => (open ? open.storage[operation](input) : unset()),
    ]),
  ),
  media: {
    put: (/** @type {Parameters<ReturnType<typeof openGateway>['media']['put']>[0]} */ input) => (open ? open.media.put(input) : unset()),
    delete: (/** @type {{ path: string }} */ input) => (open ? open.media.delete(input) : unset()),
    list: (/** @type {{ path?: string }} */ input) => (open ? open.media.list(input) : unset()),
    address: (/** @type {{ path: string }} */ input) => (open ? open.media.address(input) : notSet()),
    transform: (/** @type {Parameters<typeof mediaTransform>[1]} */ input) => (open ? open.media.transform(input) : notSet()),
  },
  api: {
    fetch: (/** @type {ApiRequest} */ request) => (open ? open.api.fetch(request) : unset()),
  },
};
