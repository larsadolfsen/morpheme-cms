import { utc } from '../lib/gateway/tasks.mjs';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

/**
 * The tasks that keep failing, for the start screen: `GET` lists them by the folder of each app, and `POST` hides those it listed at `until`.
 * @param {Request} request @param {ReturnType<typeof import('../lib/gateway/tasks.mjs').gatewayTasks> | null} tasks
 * @param {(request: Request) => Promise<boolean>} may @param {Map<string | undefined, string>} folders The folder of each app by its ID.
 */
export async function handleFailingTasks(request, tasks, may, folders) {
  if (request.method !== 'GET' && request.method !== 'POST') return json({ error: 'method' }, 405);
  if (!(await may(request))) return json({ error: 'unauthorized' }, 401);
  if (request.method === 'GET') {
    const { until = null, apps = [] } = (await tasks?.failing()) ?? {};
    return json({ until, apps: apps.filter(({ app }) => folders.has(app)).map((row) => ({ ...row, app: folders.get(row.app) })) });
  }
  const until = utc((await request.json().catch(() => null))?.until);
  if (!until) return json({ error: 'invalid' }, 400);
  await tasks?.hideFailing(until, [...folders.keys()]);
  return new Response(null, { status: 204 });
}
