export const PROBLEMS_PATH = '/_apps/_problems.json';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

async function problemsOf(request, env) {
  try {
    const res = await env.ASSETS?.fetch(new Request(new URL(PROBLEMS_PATH, request.url)));
    if (!res?.ok) return [];
    const list = JSON.parse(await res.text());
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export async function handleAppProblems(request, env, may) {
  if (request.method !== 'GET') return json({ error: 'method' }, 405);
  if (!(await may(request))) return json({ error: 'unauthorized' }, 401);
  return json(await problemsOf(request, env));
}
