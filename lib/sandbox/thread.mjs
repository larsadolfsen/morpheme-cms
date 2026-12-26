import { runInQuickJS } from './quickjs.mjs';

/** Runs the jobs that come in on `port`, one at a time. @param {import('node:worker_threads').MessagePort} port */
export function runJobs(port) {
  /** @type {Map<number, { resolve: (value: unknown) => void, reject: (error: Error) => void }>} */
  const asked = new Map();
  let last = 0;

  /** @param {string} name @returns {(...args: unknown[]) => Promise<unknown>} */
  const ask =
    (name) =>
    (...args) =>
      new Promise((resolve, reject) => {
        asked.set(++last, { resolve, reject });
        port.postMessage({ call: { id: last, name, args } });
      });

  port.on('message', async ({ job, answer }) => {
    if (answer) {
      const waiting = asked.get(answer.id);
      asked.delete(answer.id);
      if ('error' in answer) waiting?.reject(new Error(answer.error));
      else waiting?.resolve(answer.value);
      return;
    }
    const helpers = Object.fromEntries(job.helpers.map((/** @type {string} */ name) => [name, ask(name)]));
    port.postMessage({ result: await runInQuickJS(job.code, job.input, helpers, job.limits) });
  });

  port.postMessage({ ready: true });
}
