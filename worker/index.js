import * as siteWorker from '@site/worker';
import { config } from '@site/config';
import { apps, appTexts, appWorkers, moved, oldAddresses as map, standard } from '@site/worker';
import { activeOf, readAppsFile } from '../lib/appsFile.mjs';
import { api } from '../lib/gateway/api.mjs';
import { handleOAuth } from './oauth.js';
import { handleMcpOAuth } from './mcp-oauth.js';
import { handleMcp } from './mcp.js';
import { handleMcpConnections } from './mcp-connections.js';
import { MOVED_PREFIXES, movedAddress } from './movedAddresses.js';
import { editorHost } from './editor-host.js';
import { handleNotFound, isVisit, json, recordNotFound } from './not-found.js';
import { forgetOldConsents, handleConsent } from './consent.js';
import { handleDashboard } from './dashboard.js';
import { handleSettings } from './settings.js';
import { handleAppProblems } from './app-problems.js';
import { forgetAppSecrets, handleAppSecrets, secretsOf } from './app-secrets.js';
import { access, mayEdit } from './session.js';
import { handleContent, publishDueContent, retryPurges, setUpContent } from './editor-content.js';
import { handleGitHub } from './editor-github.js';
import { handleConnection } from './store-connection.js';
import { handleStore } from './store.js';
import { callTool, forgetUninstalled, handleMcpClient } from './mcp-client.js';
import { forgetProviderKeys, handleMediaProviders } from './media-providers.js';
import { handlePlan } from './plan-status.js';
import { handleStatus } from './service-status.js';
import { handleR2 } from './r2-status.js';
import { publishScheduled, SCHEDULED_LIST } from './publish.js';
import { handleAutosave, sweepAutosaves } from './autosave.js';
import { commitFiles, readFiles } from './github.js';
import { handlePush, notifyAll, waitForBuilds } from './push.js';
import { dailyCheck, handleCms, watchUpdate } from './cms-update.js';
import { postRelease } from './release-post.js';

const STAGING = /\.workers\.dev$/i;
const EACH_MINUTE = '* * * * *';

const appsState = readAppsFile(JSON.stringify(apps));
const active = activeOf(appsState);
const installed = Object.fromEntries(Object.entries(appWorkers).filter(([id]) => active.includes(id)));
const appMcp = Object.fromEntries(Object.entries(siteWorker.appMcp ?? {}).filter(([id]) => active.includes(id)));
const appMedia = Object.fromEntries(Object.entries(siteWorker.appMedia ?? {}).filter(([id]) => active.includes(id)));
const appHosts = siteWorker.appHosts ?? {};
const appSecrets = Object.fromEntries(Object.entries(siteWorker.appSecrets ?? {}).filter(([id]) => appsState.installed.includes(id)));
const grantOf = (env, app) => ({ hosts: appHosts[app], ...secretsOf(env, app, appSecrets[app], appMcp[app]) });
const tools = (app, ctx) => ({
  mayEdit,
  json,
  github: {
    read: async (env, paths, as) => readFiles(env, paths, ctx, as && (await signedIn(as))),
    commit: async (env, head, headline, files, as) => commitFiles(env, head, headline, files, ctx, as && (await signedIn(as))),
  },
  mcp: { call: (env, tool, args) => api.mcp(app, appMcp[app]?.server, args, () => callTool(env, app, appMcp[app], tool, args)) },
  notify: (env, n) => notifyAll(env, { ...n, type: `${app}/${n.type}` }, appTexts[app]),
});

async function signedIn(request) {
  const signIn = await access(request);
  if (!signIn?.push) throw new Error('Only someone who can save the site can save.');
  return signIn.token;
}

function appAnswer(request, url, env, ctx) {
  const id = /^\/api\/([\w-]+)(?:\/|$)/.exec(url.pathname)?.[1];
  if (!id || !(id in appWorkers)) return undefined;
  const app = installed[id];
  return app?.fetch
    ? api.runAs(id, grantOf(env, id), () => app.fetch(request, env, ctx, tools(id, ctx)))
    : json({ error: 'not installed' }, 404);
}

const shownAt = (pages) => ({ [pages.front]: '/', [pages.blog]: '/blog/' });

export function onward(target, redirects = moved, pages = standard, prefixes = MOVED_PREFIXES) {
  let to = target;
  for (let i = 0; i < 10 && redirects[to.split('#')[0]]; i++) to = redirects[to.split('#')[0]];
  const [from, hash] = to.split('#');
  const path = movedAddress(from, prefixes) ?? from;
  const at = shownAt(pages)[path];
  if (at) return `${at}${hash === undefined ? '' : `#${hash}`}`;
  return path === from ? to : `${path}${hash === undefined ? '' : `#${hash}`}`;
}

export function redirectFor(url, prefixes = MOVED_PREFIXES) {
  const id =
    url.pathname === '/' && (url.searchParams.get('attachment_id') ?? url.searchParams.get('p') ?? url.searchParams.get('page_id'));
  if (id && map.ids[id]) return onward(map.ids[id], moved, standard, prefixes);
  const path = decoded(url.pathname);
  const at = shownAt(standard)[path];
  if (at) return at;
  const target = moved[path] ?? map.paths[path];
  if (target) return onward(target, moved, standard, prefixes);
  const renamed = movedAddress(url.pathname, prefixes);
  const slashed = renamed && !renamed.endsWith('/') && !/\.[a-z0-9]+$/i.test(renamed) ? `${renamed}/` : renamed;
  return slashed && slashed + url.search;
}

function decoded(path) {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

async function withSlash(url, request, env) {
  if (url.pathname.endsWith('/') || /\.[a-z0-9]+$/i.test(url.pathname)) return undefined;
  const slashed = new URL(url);
  slashed.pathname += '/';
  const mapped = redirectFor(slashed);
  if (mapped) return mapped;
  const res = await env.ASSETS.fetch(new Request(slashed, { method: 'HEAD', headers: request.headers, redirect: 'manual' }));
  if (res.status >= 300 && res.status < 400) return onwardOf(res.headers.get('location'), url) ?? undefined;
  return res.ok ? slashed.pathname + slashed.search : undefined;
}

function onwardOf(location, url) {
  if (!location) return location;
  const to = new URL(location, url.origin);
  const end = to.origin === url.origin ? onward(to.pathname + to.hash) : to.pathname + to.hash;
  return end === to.pathname + to.hash ? location : end;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const elsewhere = editorHost(url, env, request);
    if (elsewhere) return elsewhere;
    const oauth = url.pathname.startsWith('/oauth/') ? ((await handleMcpOAuth(request, env)) ?? (await handleOAuth(request, env))) : null;
    if (url.pathname === '/mcp') return handleMcp(request, env, ctx);
    if (url.pathname.startsWith('/.well-known/oauth-'))
      return (await handleMcpOAuth(request, env)) ?? new Response('Not found', { status: 404 });
    if (/^\/api\/mcp\/connections(\/[\w-]+)?$/.test(url.pathname)) return handleMcpConnections(request, env);
    if (url.pathname === '/api/not-found') return handleNotFound(request, env);
    if (url.pathname === '/api/consent') return handleConsent(request, env);
    if (url.pathname === '/api/dashboard') return handleDashboard(request, env);
    if (url.pathname === '/api/settings') return handleSettings(request, env);
    if (url.pathname === '/api/apps/problems') return handleAppProblems(request, env, mayEdit);
    if (/^\/api\/apps\/[\w-]+\/secrets\/[\w-]+$/.test(url.pathname)) return handleAppSecrets(request, env, appSecrets, mayEdit);
    if (url.pathname === '/api/autosave' || url.pathname === '/api/autosave/flush') return handleAutosave(request, env, ctx);
    if (url.pathname === '/api/r2') return handleR2(request, env);
    if (url.pathname === '/api/plan') return handlePlan(request, env);
    if (url.pathname === '/api/status') return handleStatus(request, env);
    if (url.pathname.startsWith('/api/github/')) return handleGitHub(request, env, ctx);
    if (url.pathname.startsWith('/api/content/')) return handleContent(request, env, ctx);
    if (url.pathname === '/api/store/connection') return handleConnection(request, env, ctx);
    if (url.pathname.startsWith('/api/store/')) return handleStore(request, env, ctx);
    if (url.pathname.startsWith('/api/mcp-client/')) return handleMcpClient(request, env, { mcp: appMcp, access });
    if (url.pathname === '/api/media-providers' || url.pathname.startsWith('/api/media-providers/'))
      return handleMediaProviders(request, env, { media: appMedia, access, site: config.name });
    if (/^\/api\/push(\/wait)?\/?$/.test(url.pathname)) return handlePush(request, env);
    if (/^\/api\/cms(\/update|\/note-image\/.*)?\/?$/.test(url.pathname)) return handleCms(request, env, ctx);
    const answer = appAnswer(request, url, env, ctx);
    if (answer) return answer;
    if (url.pathname === SCHEDULED_LIST || url.pathname.startsWith('/_apps/')) return new Response('Not found', { status: 404 });
    const target = oauth ? undefined : (redirectFor(url) ?? (await withSlash(url, request, env)));
    let response = target
      ? new Response(null, { status: 301, headers: { location: new URL(target, url.origin).href } })
      : (oauth ?? (await env.ASSETS.fetch(request)));
    const location = !target && !oauth && response.status >= 300 && response.status < 400 && response.headers.get('location');
    const end = location && onwardOf(location, url);
    if (end && end !== location)
      response = new Response(null, { status: response.status, headers: { location: new URL(end, url.origin).href } });

    const editor = url.hostname === env.EDITOR_HOST?.trim().toLowerCase();
    const staging = STAGING.test(url.hostname) || editor;
    if (!editor && response.status === 404 && isVisit(request, url)) ctx.waitUntil(recordNotFound(request, url, env));
    if (!staging) return response;
    const staged = new Response(response.body, response);
    staged.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return staged;
  },

  async scheduled(controller, env, ctx) {
    if (controller.cron === EACH_MINUTE)
      return ctx.waitUntil(
        Promise.allSettled([
          waitForBuilds(env),
          watchUpdate(env),
          postRelease(env),
          setUpContent(env)
            .catch((e) => console.error(`The database could not be set up: ${e.message}`))
            .then(() => retryPurges(env))
            .catch((e) => console.error(`Cache clearings could not be retried: ${e.message}`)),
        ]),
      );
    ctx.waitUntil(
      Promise.all([
        publishScheduled(env),
        publishDueContent(env).catch((e) => console.error(`Scheduled database pages could not be published: ${e.message}`)),
        sweepAutosaves(env, Date.now(), ctx).catch((e) => console.error(`Autosaves could not be swept: ${e.message}`)),
        dailyCheck(env),
        forgetOldConsents(env),
        forgetUninstalled(env, appMcp),
        forgetProviderKeys(env, appMedia),
        forgetAppSecrets(env, appsState.installed),
        ...Object.entries(installed).map(
          ([id, app]) => app.scheduled && api.runAs(id, grantOf(env, id), () => app.scheduled(env, ctx, tools(id, ctx))),
        ),
      ]),
    );
  },
};
