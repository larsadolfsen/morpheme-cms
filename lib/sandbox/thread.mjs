import { runInQuickJS } from './quickjs.mjs';

const CALLS_AT_ONCE = 16;

/** @typedef {{ name: string, args: unknown[], resolve: (value: unknown) => void, reject: (error: Error) => void }} Call */

/** Runs the jobs that come in on `port`, one at a time. @param {import('node:worker_threads').MessagePort} port */
export function runJobs(port) {
  /** @type {Call[]} */
  const waiting = [];
  /** @type {Map<number, Call>} */
  const asked = new Map();
  let last = 0;
  let allAnswered = () => {};

  const askNext = () => {
    while (asked.size < CALLS_AT_ONCE && waiting.length) {
      const call = /** @type {Call} */ (waiting.shift());
      asked.set(++last, call);
      port.postMessage({ call: { id: last, name: call.name, args: call.args } });
    }
    if (!asked.size) allAnswered();
  };

  /** @param {string} name @returns {(...args: unknown[]) => Promise<unknown>} */
  const ask =
    (name) =>
    (...args) =>
      new Promise((resolve, reject) => {
        waiting.push({ name, args, resolve, reject });
        askNext();
      });

  port.on('message', async ({ job, answer }) => {
    if (answer) {
      const call = asked.get(answer.id);
      asked.delete(answer.id);
      if ('error' in answer) call?.reject(new Error(answer.error));
      else call?.resolve(answer.value);
      return askNext();
    }
    const helpers = Object.fromEntries(job.helpers.map((/** @type {string} */ name) => [name, ask(name)]));
    const result = await runInQuickJS(job.code, job.input, helpers, job.limits);
    if (result.ok && asked.size) await new Promise((resolve) => (allAnswered = () => resolve(undefined)));
    waiting.length = 0;
    asked.clear();
    port.postMessage({ result });
  });

  port.postMessage({ ready: true });
}
