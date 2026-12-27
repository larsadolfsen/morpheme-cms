import { once } from 'node:events';
import { parentPort, Worker, workerData } from 'node:worker_threads';
import { runJobs } from './thread.mjs';

/** @typedef {{ ms: number; memoryMb: number; outputKb: number; interrupts?: number }} Limits */
/** @typedef {Record<string, (...args: unknown[]) => unknown | Promise<unknown>>} Helpers */
/**
 * @typedef {{ ok: true; value: unknown }
 *   | { ok: false; error: 'throw' | 'timeout' | 'memory' | 'output'; message: string }} RunResult
 */

/** Limits for one hook call on one page. @type {Limits} */
export const HOOK_LIMITS = Object.freeze({ ms: 1000, memoryMb: 64, outputKb: 256 });

/** Limits for an app's after-build step. @type {Limits} */
export const AFTER_BUILD_LIMITS = Object.freeze({ ms: 30000, memoryMb: 256, outputKb: 5120 });

const GRACE = 500;
const THREAD = 'morpheme-sandbox';

if (parentPort && workerData === THREAD) runJobs(parentPort);

/** @type {Worker[]} */
const idle = [];

/** @param {unknown} error */
const wordsOf = (error) => String(error instanceof Error ? error.message : error);

/** @param {unknown} value */
function copyOf(value) {
  if (ArrayBuffer.isView(value)) return value;
  const json = JSON.stringify(value);
  return json === undefined ? undefined : JSON.parse(json);
}

async function start() {
  const thread = new Worker(new URL(import.meta.url), { workerData: THREAD });
  await once(thread, 'message');
  return thread;
}

/**
 * @param {Worker} thread
 * @param {string} code
 * @param {unknown} input
 * @param {Helpers} helpers
 * @param {Limits} limits
 * @returns {Promise<RunResult>}
 */
function runIn(thread, code, input, helpers, limits) {
  return new Promise((resolve) => {
    let open = true;
    /** @param {RunResult} result @param {boolean} reusable */
    const end = (result, reusable) => {
      if (!open) return;
      open = false;
      clearTimeout(timer);
      thread.off('message', onMessage);
      thread.off('error', onError);
      thread.unref();
      if (reusable) idle.push(thread);
      else thread.terminate();
      resolve(result);
    };
    const stop = () => end({ ok: false, error: 'timeout', message: `the code ran longer than ${limits.ms} ms` }, false);
    const deadline = Date.now() + limits.ms + GRACE;
    const timer = setTimeout(() => setImmediate(stop), limits.ms + GRACE);

    /** @param {unknown} error */
    const onError = (error) => end({ ok: false, error: 'throw', message: wordsOf(error) }, false);
    /** @param {any} message */
    const onMessage = async ({ call, result }) => {
      if (result) return end(result, true);
      if (Date.now() > deadline) return stop();
      const { id, name, args } = call;
      try {
        thread.postMessage({ answer: { id, value: copyOf(await helpers[name](...args)) } });
      } catch (error) {
        thread.postMessage({ answer: { id, error: wordsOf(error) } });
      }
    };
    thread.on('error', onError);
    thread.on('message', onMessage);
    thread.ref();
    const names = Object.keys(helpers).filter((name) => typeof helpers[name] === 'function');
    thread.postMessage({ job: { code, input, helpers: names, limits } });
  });
}

/**
 * Runs `code` (one ES module whose default export is called as `fn(input, helpers)`) in a sandbox, in a thread that is
 * shut down when the code doesn't stop in time.
 * @param {string} code
 * @param {unknown} input
 * @param {Helpers} helpers
 * @param {Limits} limits
 * @returns {Promise<RunResult>}
 */
export async function run(code, input, helpers, limits) {
  try {
    return await runIn(idle.pop() ?? (await start()), code, input, helpers, limits);
  } catch (error) {
    return { ok: false, error: 'throw', message: wordsOf(error) };
  }
}
