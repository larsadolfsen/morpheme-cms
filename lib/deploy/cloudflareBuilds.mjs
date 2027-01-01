import { gatewayTasks } from '../gateway/tasks.mjs';

const OWNER = 'cms:build';
const HOOK = /^https:\/\/api\.cloudflare\.com\/client\/v4\/workers\/builds\/deploy_hooks\/[\w-]+$/;
const HOOK_TIMEOUT_MS = 10_000;
/** A build stops after 20 minutes on Cloudflare, and can wait for the one before it. */
const FIRST_WAIT_MS = 30 * 60_000;
const LONGEST_WAIT_MS = 24 * 60 * 60_000;

/** Finds the last change that waits for a build. A build keeps its `id`, so the site it makes knows what it shows. */
export const LAST_CHANGE = `SELECT json_extract(data, '$.id') AS id FROM tasks WHERE owner = '${OWNER}'`;

/** @param {string | undefined} hook @param {typeof fetch} ask */
async function startBuild(hook, ask) {
  if (!HOOK.test(hook ?? '')) throw new Error("Add the site's deploy hook as the Worker's secret DEPLOY_HOOK_URL");
  const response = await ask(hook, { method: 'POST', signal: AbortSignal.timeout(HOOK_TIMEOUT_MS) }).catch(() => {
    throw new Error('Cloudflare could not be reached');
  });
  if (!response.ok) throw new Error(`Cloudflare answered ${response.status}`);
}

/**
 * Builds the site on Cloudflare when its content changes. The last change is kept as a task until a build that shows it is live: its time
 * is when to look, and a build that failed is then started again.
 * @param {import('../storage/connection.mjs').Connection} connection
 * @param {{ hook?: string, shown?: string, ask?: typeof fetch, now?: () => number }} host the secret address that starts a build, and the
 * change the running site was built with
 */
export function cloudflareBuilds(connection, { hook, shown, ask = (...args) => fetch(...args), now = Date.now }) {
  const tasks = gatewayTasks(connection, now);
  const timeIn = (ms) => new Date(now() + ms).toISOString();

  const run = async () => {
    let problem;
    await tasks.run(
      OWNER,
      async ({ data: { id, wait } }) => {
        if (id === shown) return;
        try {
          await startBuild(hook, ask);
        } catch (error) {
          problem = error;
          throw error;
        }
        await connection.run(
          "UPDATE tasks SET scheduled_time = ?, data = ?, started_at = NULL WHERE owner = ? AND json_extract(data, '$.id') = ?",
          [timeIn(wait), JSON.stringify({ id, wait: Math.min(wait * 2, LONGEST_WAIT_MS) }), OWNER, id],
        );
      },
      [],
      { stops: false },
    );
    return problem;
  };

  return {
    async start() {
      await tasks.save(OWNER, { name: 'build', scheduledTime: timeIn(0), data: { id: crypto.randomUUID(), wait: FIRST_WAIT_MS } });
      const problem = await run();
      if (problem) throw new Error(`The build could not be started, and is tried again each minute: ${problem.message}`);
    },
    retry: run,
  };
}
