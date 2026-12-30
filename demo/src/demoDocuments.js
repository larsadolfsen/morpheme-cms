const PATH = '/demo/documents';
const FOLDERS = ['src/content/pages/', 'src/content/blog/', 'src/drafts/', 'src/data/'];

/**
 * The `documents` route for a visitor of the demo who is not signed in, whose editor keeps its files in the browser: it runs on the
 * demo's files with the visitor's saves on top, and answers with the files it changed. Nothing is stored here.
 *
 * @param {{ handleContent: Function }} parts
 * @returns {(request: Request, env: Record<string, any>, ctx: any) => Promise<Response | null>}
 */
export function demoDocuments({ handleContent }) {
  return async (request, env, ctx) => {
    if (new URL(request.url).pathname !== PATH) return null;
    const sent = request.method === 'POST' ? await request.json().catch(() => null) : null;
    if (!sent?.input) return new Response(null, { status: 400 });
    const manifest = await env.ASSETS.fetch(new URL('/editor/demo-repo/manifest.json', request.url));
    const held = new Map((await manifest.json()).files.flatMap(({ path, text }) => (text === undefined ? [] : [[path, text]])));
    for (const [path, text] of Object.entries(sent.saves ?? {})) text === null ? held.delete(path) : held.set(path, text);
    const changes = [];
    const repository = {
      list: async () => [...held.keys()].filter((path) => FOLDERS.some((folder) => path.startsWith(folder)) && /\.(md|json)$/.test(path)),
      read: async (paths) => new Map(paths.flatMap((path) => (held.has(path) ? [[path, held.get(path)]] : []))),
      commit: async (_message, made) => void changes.push(...made),
      repairCopies: async () => ({ repaired: [], unclear: [] }),
      history: async () => [],
      versionText: async () => null,
      removed: async () => new Map(),
    };
    const asked = new Request(new URL('/api/content/documents', request.url), { method: 'POST', body: JSON.stringify(sent.input) });
    const answer = await handleContent(asked, { ...env, CONTENT: undefined }, ctx, {
      mayEdit: async () => ({ push: true }),
      gateway: null,
      repository,
      router: null,
    });
    return Response.json({ ...(await answer.json()), changes }, { status: answer.status });
  };
}
