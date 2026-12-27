export const FAILURES_ROUTE = /^\/api\/apps\/([\w-]+)\/failures$/;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

/**
 * What failed for one app in the last 30 days, for the app's page.
 * @param {Request} request @param {Pick<ReturnType<typeof import('../lib/gateway/failures.mjs').gatewayFailures>, 'list'> | null} failures
 * @param {(request: Request) => Promise<boolean>} may @param {Map<string, string | undefined>} ids The ID of each installed app by its folder.
 */
export async function handleAppFailures(request, failures, may, ids) {
  if (request.method !== 'GET') return json({ error: 'method' }, 405);
  if (!(await may(request))) return json({ error: 'unauthorized' }, 401);
  const id = ids.get(FAILURES_ROUTE.exec(new URL(request.url).pathname)?.[1] ?? '');
  if (!id) return json({ error: 'not installed' }, 404);
  return json((await failures?.list(id)) ?? []);
}
