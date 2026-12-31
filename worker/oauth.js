import { config } from '@site/config';
import { langOf, say } from './say.js';
import { handleMcpCallback, STATE_PREFIX } from './mcp-oauth.js';
import { hasExampleRepository, sessionCookie } from './session.js';

const t = (text, values) => say(config.locale, text, values);

const STATE_COOKIE = 'cms_oauth_state';
const SCOPES = new Set(['repo', 'public_repo', 'user', 'read:user', 'user:email']);

export async function handleOAuth(request, env) {
  const url = new URL(request.url);
  if (url.pathname === '/oauth/auth') return authorize(url, env);
  if (url.pathname === '/oauth/callback') return callback(request, url, env);
  return null;
}

function authorize(url, env) {
  if (hasExampleRepository())
    return finish({ error: t('Nobody can sign in yet. In src/site/config.ts, change repo to the site’s own GitHub repository.') });
  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return finish({ error: t('GitHub login is not set up yet (GITHUB_CLIENT_ID/SECRET are missing).') });
  }
  if ((url.searchParams.get('provider') ?? 'github') !== 'github') return finish({ error: t('Unknown login.') });
  const scope =
    (url.searchParams.get('scope') ?? '')
      .split(/[\s,]+/)
      .filter((s) => SCOPES.has(s))
      .join(',') || 'repo';
  const state = crypto.randomUUID();
  const github = new URL('https://github.com/login/oauth/authorize');
  github.search = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID,
    redirect_uri: `${url.origin}/oauth/callback`,
    scope,
    state,
  });
  return new Response(null, {
    status: 302,
    headers: {
      location: github.href,
      'set-cookie': `${STATE_COOKIE}=${state}; Path=/oauth/; Max-Age=600; HttpOnly; Secure; SameSite=Lax`,
      'cache-control': 'no-store',
    },
  });
}

async function callback(request, url, env) {
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  if (state?.startsWith(STATE_PREFIX)) return handleMcpCallback(request, url, env);
  const cookie = request.headers.get('cookie') ?? '';
  const expected = cookie.match(new RegExp(`(?:^|;\\s*)${STATE_COOKIE}=([^;]+)`))?.[1];
  if (!code || !state || state !== expected) {
    return finish({ error: `${t('Login failed (invalid or expired request).')} ${t('Try again.')}` });
  }

  const res = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/json', 'user-agent': 'morpheme-cms' },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: `${url.origin}/oauth/callback`,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    return finish({ error: t('Login failed: {reason}', { reason: data.error_description ?? data.error ?? res.status }) });
  }
  return finish({ token: data.access_token });
}

function finish({ token, error }) {
  const body = error
    ? `<p>${escapeHtml(error)}</p><p><a href="/editor/">${t('Back to the editor')}</a></p>`
    : `<p>${t('Signing in…')}</p><script>location.replace('/editor/');</script>`;
  const html = `<!doctype html><html lang="${langOf(config.locale)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Login</title></head>
<body style="font-family: system-ui, sans-serif; padding: 2rem">${body}</body></html>`;
  const headers = new Headers({
    'content-type': 'text/html; charset=utf-8',
    'cache-control': 'no-store',
    'set-cookie': `${STATE_COOKIE}=; Path=/oauth/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`,
  });
  if (token) headers.append('set-cookie', sessionCookie(token));
  return new Response(html, { status: error ? 400 : 200, headers });
}

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
