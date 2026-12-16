import { config } from '@site/config';
import { langOf, say } from './say.js';
import { noSession } from './session.js';

const PAGE = /(^|\/)[^./]*$|\.(html?|xml)$/i;

export function editorHost(url, env, request) {
  const editor = env.EDITOR_HOST?.trim().toLowerCase();
  if (!editor) return undefined;
  const own =
    url.pathname.startsWith('/editor/') ||
    url.pathname === '/editor' ||
    url.pathname.startsWith('/oauth/') ||
    url.pathname.startsWith('/api/') ||
    url.pathname === '/mcp' ||
    url.pathname.startsWith('/.well-known/oauth-');

  if (url.hostname === editor) {
    if (url.pathname === '/' && !url.search) return redirect(`https://${editor}/editor/`, 302);
    if (own || !PAGE.test(url.pathname) || request?.headers.get('x-editor-preview')) return undefined;
    const site = env.PUBLIC_HOST?.trim() || editor.replace(/^editor\./, '');
    return redirect(`https://${site}${url.pathname}${url.search}`, 302);
  }

  if (!own) return undefined;
  const to = `https://${editor}${url.pathname}${url.search}`;
  if (url.pathname === '/editor/' || url.pathname === '/editor') return cleanUp(to);
  return redirect(to, request?.method && request.method !== 'GET' && request.method !== 'HEAD' ? 308 : 301);
}

const redirect = (location, status) => new Response(null, { status, headers: { location, 'cache-control': 'no-store' } });

function cleanUp(to) {
  const js = JSON.stringify(to).replace(/</g, '\\u003c');
  const html = `<!doctype html><html lang="${langOf(config.locale)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${say(config.locale, 'The editor has moved')}</title></head>
<body style="font-family: system-ui, sans-serif; padding: 2rem"><p>${say(config.locale, 'The editor has moved to {address} …', { address: `<a href=${JSON.stringify(to)}>${to.replace(/^https:\/\//, '').replace(/[?#].*$/, '')}</a>` })}</p><script>
(async () => {
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith('editor-')) localStorage.removeItem(key);
  } catch {}
  try {
    indexedDB.deleteDatabase('editor');
  } catch {}
  try {
    for (const r of (await navigator.serviceWorker?.getRegistrations()) ?? []) if (new URL(r.scope).pathname.startsWith('/editor/')) await r.unregister();
  } catch {}
  location.replace(${js} + location.hash);
})();
</script></body></html>`;
  return new Response(html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex',
      'set-cookie': noSession(),
    },
  });
}
