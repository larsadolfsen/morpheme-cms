/** @typedef {'saving' | 'saved' | 'notSaved'} AutosaveState */
export const STATES = ['saving', 'saved', 'notSaved'];

export const DEBOUNCE_MS = 1500;
export const IDLE_MS = 5 * 60 * 1000;
const RETRY_MS = [1000, 2000, 4000, 8000, 16000];

/**
 * @param {{
 *   send: (call: { action: 'put' | 'flush'; path: string; id: string; text?: string; leaving?: boolean; create?: boolean; to?: string }) => Promise<{ ok: boolean; off?: boolean; committed?: boolean; path?: string }>,
 *   setTimer?: (fn: () => void, ms: number) => unknown,
 *   clearTimer?: (timer: unknown) => void,
 *   debounce?: number, idle?: number, retries?: number[],
 *   onFlushed?: (done: { path: string; id: string; wrote?: string }) => void,
 * }} options
 */
export function createAutosave({
  send,
  setTimer = (fn, ms) => setTimeout(fn, ms),
  clearTimer = (t) => clearTimeout(/** @type {any} */ (t)),
  debounce = DEBOUNCE_MS,
  idle = IDLE_MS,
  retries = RETRY_MS,
  onFlushed,
}) {
  /** @type {Map<string, { path: string; id: string; text: string; make: { create?: boolean; to?: string }; dirty: boolean; unflushed: boolean; sending: boolean; failed: boolean; off: boolean; tries: number; timer?: unknown; idleTimer?: unknown }>} */
  const items = new Map();
  const missed = new Map();
  /** @type {Set<(state: AutosaveState) => void>} */
  const listeners = new Set();
  let last = /** @type {AutosaveState} */ ('saved');

  function state() {
    const all = [...items.values()];
    if (all.some((i) => i.off || i.failed)) return 'notSaved';
    if (all.some((i) => i.dirty || i.sending)) return 'saving';
    return 'saved';
  }
  function emit() {
    const now = state();
    if (now === last) return;
    last = now;
    for (const fn of listeners) fn(now);
  }
  const keyOf = (path, id) => `${path}\n${id}`;

  async function sendNow(item) {
    clearTimer(item.timer);
    item.timer = undefined;
    if (item.sending || !item.dirty || item.off) return;
    item.sending = true;
    const text = item.text;
    let answer;
    try {
      answer = await send({ action: 'put', path: item.path, id: item.id, text, ...item.make });
    } catch {
      answer = { ok: false };
    }
    item.sending = false;
    if (answer.off) {
      item.off = true;
      item.dirty = false;
    } else if (answer.ok) {
      item.tries = 0;
      item.failed = false;
      item.dirty = item.text !== text;
      if (item.dirty) item.timer = setTimer(() => sendNow(item), debounce);
      item.idleTimer ??= setTimer(() => flush(item.path, item.id), idle);
    } else if (item.tries < retries.length) {
      item.timer = setTimer(() => sendNow(item), retries[item.tries++]);
    } else {
      item.failed = true;
    }
    emit();
  }

  function autosave(path, text, id = 'waiting', make = {}) {
    const key = keyOf(path, id);
    const item = items.get(key) ?? {
      path,
      id,
      text,
      make,
      dirty: false,
      unflushed: false,
      sending: false,
      failed: false,
      off: false,
      tries: 0,
    };
    items.set(key, item);
    if (item.off) return;
    item.text = text;
    item.make = make;
    item.dirty = true;
    item.unflushed = true;
    item.failed = false;
    item.tries = 0;
    clearTimer(item.timer);
    item.timer = setTimer(() => sendNow(item), debounce);
    clearTimer(item.idleTimer);
    item.idleTimer = setTimer(() => flush(path, id), idle);
    emit();
  }

  async function flush(path, id = 'waiting', { leaving = false } = {}) {
    const item = items.get(keyOf(path, id));
    if (!item || item.off) return false;
    clearTimer(item.timer);
    clearTimer(item.idleTimer);
    item.timer = item.idleTimer = undefined;
    const text = item.text;
    const wasDirty = item.dirty;
    item.sending = true;
    let answer;
    try {
      answer = await send({ action: 'flush', path, id, ...(wasDirty ? { text } : {}), ...item.make, leaving });
    } catch {
      answer = { ok: false };
    }
    item.sending = false;
    if (answer.off) item.off = true;
    else if (answer.ok) {
      item.failed = false;
      item.tries = 0;
      if (item.text === text) {
        item.dirty = false;
        item.unflushed = false;
      } else item.timer = setTimer(() => sendNow(item), debounce);
      if (answer.committed) {
        const done = { path, id, ...(answer.path ? { wrote: answer.path } : {}) };
        if (leaving) missed.set(keyOf(path, id), done);
        else onFlushed?.(done);
      }
    } else {
      item.failed = true;
      item.dirty = true;
    }
    emit();
    return answer.ok === true;
  }

  function resume() {
    const done = [...missed.values()];
    missed.clear();
    for (const d of done) onFlushed?.(d);
  }

  async function leave() {
    await Promise.all([...items.values()].filter((i) => i.unflushed && !i.off).map((i) => flush(i.path, i.id, { leaving: true })));
  }

  async function sendSoon(path, id = 'waiting') {
    const item = items.get(keyOf(path, id));
    if (!item || item.off) return false;
    await sendNow(item);
    return !item.off;
  }

  async function retry() {
    await Promise.all([...items.values()].filter((i) => i.failed && !i.off).map((i) => ((i.failed = false), (i.tries = 0), sendNow(i))));
  }

  function forget(path, id = 'waiting') {
    const item = items.get(keyOf(path, id));
    if (!item) return;
    clearTimer(item.timer);
    clearTimer(item.idleTimer);
    items.delete(keyOf(path, id));
    emit();
  }

  return {
    autosave,
    flush,
    send: sendSoon,
    leave,
    resume,
    retry,
    forget,
    state,
    /** Calls `fn` with the state each time it changes; gives the way to stop. @param {(state: AutosaveState) => void} fn */
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

export function autosaveClient(fetcher = (...args) => fetch(...args), options = {}) {
  const send = async ({ action, path, id, text, leaving, create, to }) => {
    const flush = action === 'flush';
    const body = JSON.stringify({
      path,
      id,
      ...(text === undefined ? {} : { text }),
      ...(create ? { create } : {}),
      ...(to ? { to } : {}),
    });
    const keepalive = leaving && body.length < 60_000;
    const res = await fetcher(flush ? '/api/autosave/flush' : '/api/autosave', {
      method: flush ? 'POST' : 'PUT',
      headers: { 'content-type': 'application/json' },
      body,
      cache: 'no-store',
      ...(keepalive ? { keepalive } : {}),
    });
    if (res.status === 409) {
      const said = await res.json().catch(() => ({}));
      return { ok: false, off: said.error === 'off' };
    }
    const said = flush && res.ok ? await res.json().catch(() => ({})) : {};
    return { ok: res.ok || (flush && res.status === 404), committed: said.committed === true, ...(said.path ? { path: said.path } : {}) };
  };
  return createAutosave({ send, ...options });
}

export async function loadAutosave(path, id = 'waiting', fetcher = (...args) => fetch(...args)) {
  try {
    const res = await fetcher(`/api/autosave?${new URLSearchParams({ path, id })}`, { cache: 'no-store' });
    if (!res.ok) return null;
    const stored = await res.json();
    return typeof stored?.text === 'string' && typeof stored.savedAt === 'number' ? stored : null;
  } catch {
    return null;
  }
}

export async function deleteAutosave(path, id = 'waiting', fetcher = (...args) => fetch(...args)) {
  try {
    await fetcher(`/api/autosave?${new URLSearchParams({ path, id })}`, { method: 'DELETE', keepalive: true });
  } catch {}
}

/** Whether a stored autosave is to be put back when a page opens: it has other text than the version in git, and was saved after git's
 * file was (`gitAt`: when the file was last saved, or null when that is not known). @param {{ text: string; savedAt: number }} stored
 * @param {string} gitText @param {Date | null | undefined} gitAt */
export const restorable = (stored, gitText, gitAt) => stored.text !== gitText && (!gitAt || stored.savedAt > gitAt.getTime());

export function watchLeaving(client, target = globalThis) {
  const onHide = () => {
    if (target.document?.visibilityState === 'hidden' || target.document === undefined) client.leave();
    else client.resume?.();
  };
  const onPageHide = () => client.leave();
  const onPageShow = () => client.resume?.();
  target.addEventListener('pagehide', onPageHide);
  target.addEventListener('pageshow', onPageShow);
  target.document?.addEventListener('visibilitychange', onHide);
  return () => {
    target.removeEventListener('pagehide', onPageHide);
    target.removeEventListener('pageshow', onPageShow);
    target.document?.removeEventListener('visibilitychange', onHide);
  };
}
