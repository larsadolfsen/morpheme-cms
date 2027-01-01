import * as siteWorker from '@site/worker';
import { config } from '@site/config';
import { apps, appTexts, appWorkers, moved, oldAddresses as map, standard } from '@site/worker';
import { activeOf, readAppsFile } from '../lib/appsFile.mjs';
import { api } from '../lib/gateway/api.mjs';
import { callsOf, networkOf } from '../lib/gateway/visitors.mjs';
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
import { FAILURES_ROUTE, handleAppFailures } from './app-failures.js';
import { handleFailingTasks } from './failing-tasks.js';
import { handleAppProblems } from './app-problems.js';
import { handleAppSecrets, SECRET_ROUTE, secretsOf } from './app-secrets.js';
import { APP_KEYS_ROUTE, forgetRemovedApps, handleAppKeys } from './removed-apps.js';
import { access, mayEdit } from './session.js';
import {
  handleContent,
  appStorage,
  appTasks,
  appUploads,
  deleteOldFailures,
  retryDeploy,
  runPageTasks,
  runTasks,
  saveFailure,
  siteFailures,
  siteTasks,
  setUpContent,
} from './editor-content.js';
import { handleGitHub } from './editor-github.js';
import { filesOf } from './files.js';
import { handleConnection } from './store-connection.js';
import { handleStore } from './store.js';
import { callTool, forgetPending, handleMcpClient } from './mcp-client.js';
import { handleMedia } from './media.js';
import { handleMediaProviders } from './media-providers.js';
import { handlePlan } from './plan-status.js';
import { handleStatus } from './service-status.js';
import { handleR2 } from './r2-status.js';
import { publishScheduled, SCHEDULED_LIST } from './publish.js';
import { handleAutosave, repairOnce, sweepAutosaves } from './autosave.js';
import { handlePush, notifyAll, waitForBuilds } from './push.js';
import { dailyCheck, handleCms, watchUpdate } from './cms-update.js';
import { postRelease } from './release-post.js';

const STAGING = /\.workers\.dev$/i;
const EACH_MINUTE = '* * * * *';
const APP_TIMEOUT_MS = 30_000;
const VISITOR_CALLS_PER_MINUTE = 120;

const appsState = readAppsFile(JSON.stringify(apps));
const active = activeOf(appsState);
const idOf = (folder) => siteWorker.appIdentifiers?.[folder];
const installed = Object.fromEntries(Object.entries(appWorkers).filter(([id]) => active.includes(id)));
const appMcp = Object.fromEntries(Object.entries(siteWorker.appMcp ?? {}).filter(([id]) => active.includes(id) && idOf(id)));
const appMedia = Object.fromEntries(Object.entries(siteWorker.appMedia ?? {}).filter(([id]) => active.includes(id) && idOf(id)));
const appHosts = siteWorker.appHosts ?? {};
const appSecrets = Object.fromEntries(
  Object.entries(siteWorker.appSecrets ?? {}).filter(([id]) => appsState.installed.includes(id) && idOf(id)),
);
const appPermissions = siteWorker.appPermissions ?? {};
const readerOf = (app) => ({ kind: 'app', id: idOf(app), permissions: appPermissions[app] });
const grantOf = (env, ctx, app) => ({
  hosts: appHosts[app],
  ...secretsOf(env, idOf(app), appSecrets[app], appMcp[app]),
  storage: appStorage(env, ctx, readerOf(app), app),
  media: appUploads(env, readerOf(app), app),
  tasks: appTasks(env, idOf(app)),
  onFailure: (failure) => ctx.waitUntil(saveFailure(env, idOf(app), failure)),
});
const logFailed = (app, operation, error) =>
  console.error(JSON.stringify({ app, operation, result: 'failed', error: String(error?.stack ?? error) }));
const appFailed = (env, ctx, app, operation, error) => {
  logFailed(app, operation, error);
  ctx.waitUntil(saveFailure(env, idOf(app), { contract: 'app', operation, result: 'failed' }));
};

const contextOf = (app, env, ctx, request) => ({
  mayEdit: async () => (request ? mayEdit(request).catch(() => false) : false),
  waitUntil: (work) => ctx.waitUntil(Promise.resolve(work).catch((error) => appFailed(env, ctx, app, 'waitUntil', error))),
  mcp: { call: (tool, args) => api.mcp(app, appMcp[app]?.server, args, () => callTool(env, idOf(app), appMcp[app], tool, args)) },
  notify: (message) => notifyAll(env, { ...message, type: `${app}/${message.type}` }, appTexts[app]),
});

async function inTime(work) {
  let timer;
  const late = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`The app took more than ${APP_TIMEOUT_MS} ms.`)), APP_TIMEOUT_MS);
  });
  try {
    return await Promise.race([work(), late]);
  } finally {
    clearTimeout(timer);
  }
}

const runApp = (app, env, ctx, work, visitor) => api.runAs(app, { ...grantOf(env, ctx, app), visitor }, work);

async function runTask(id, env, ctx, task) {
  try {
    await inTime(() => runApp(id, env, ctx, () => installed[id].task(task, contextOf(id, env, ctx))));
  } catch (error) {
    ctx.waitUntil(saveFailure(env, idOf(id), { contract: 'app', operation: 'task', result: 'failed' }));
    throw error;
  }
}

function withoutSignIn(request) {
  const headers = new Headers(request.headers);
  headers.delete('cookie');
  headers.delete('authorization');
  return new Request(request, { headers });
}

function overLimit() {
  const answer = json({ error: 'rate limit' }, 429);
  answer.headers.set('retry-after', String(60 - (Math.floor(Date.now() / 1000) % 60)));
  return answer;
}

async function fetchApp(id, request, env, ctx) {
  const context = contextOf(id, env, ctx, request);
  const address = request.headers.get('cf-connecting-ip');
  try {
    const response = await inTime(async () => {
      const visitor = address && !(await context.mayEdit()) ? networkOf(address) : undefined;
      if (visitor && callsOf(id, visitor) > VISITOR_CALLS_PER_MINUTE) return overLimit();
      return runApp(id, env, ctx, () => installed[id].fetch(withoutSignIn(request), context), visitor);
    });
    if (!(response instanceof Response)) throw new TypeError('fetch returned no Response.');
    const answer = new Response(response.body, response);
    answer.headers.delete('set-cookie');
    return answer;
  } catch (error) {
    appFailed(env, ctx, id, 'fetch', error);
    return json({ error: 'app failed' }, 500);
  }
}

function appAnswer(request, url, env, ctx) {
  const id = /^\/api\/([\w-]+)(?:\/|$)/.exec(url.pathname)?.[1];
  if (!id || !(id in appWorkers)) return undefined;
  return installed[id]?.fetch ? fetchApp(id, request, env, ctx) : json({ error: 'not installed' }, 404);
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
  if (/^\/@(?:(?:vite|id|fs)\/|react-refresh$)|\/$|\.[a-z0-9]+$/i.test(url.pathname)) return undefined;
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
    if (FAILURES_ROUTE.test(url.pathname))
      return handleAppFailures(request, siteFailures(env), mayEdit, new Map(appsState.installed.map((folder) => [folder, idOf(folder)])));
    if (url.pathname === '/api/apps/failing-tasks')
      return handleFailingTasks(request, siteTasks(env), mayEdit, new Map(active.map((folder) => [idOf(folder), folder])));
    if (APP_KEYS_ROUTE.test(url.pathname)) return handleAppKeys(request, env, mayEdit, appsState.installed.map(idOf));
    if (SECRET_ROUTE.test(url.pathname)) return handleAppSecrets(request, env, appSecrets, mayEdit, idOf);
    if (url.pathname === '/api/autosave' || url.pathname === '/api/autosave/flush') return handleAutosave(request, env, ctx);
    if (url.pathname === '/api/r2') return handleR2(request, env);
    if (url.pathname === '/api/plan') return handlePlan(request, env);
    if (url.pathname === '/api/status') return handleStatus(request, env);
    if (url.pathname.startsWith('/api/github/')) return handleGitHub(request, env, ctx);
    if (url.pathname.startsWith('/api/content/')) return handleContent(request, env, ctx);
    if (url.pathname === '/api/store/connection') return handleConnection(request, env, ctx);
    if (url.pathname.startsWith('/api/store/')) return handleStore(request, env, ctx);
    if (url.pathname.startsWith('/api/mcp-client/')) return handleMcpClient(request, env, { mcp: appMcp, access, idOf });
    if (url.pathname === '/api/media-providers' || url.pathname.startsWith('/api/media-providers/'))
      return handleMediaProviders(request, env, { media: appMedia, access, idOf, site: config.name });
    if (/^\/api\/push(\/wait)?\/?$/.test(url.pathname)) return handlePush(request, env);
    if (/^\/api\/cms(\/update|\/note-image\/.*)?\/?$/.test(url.pathname)) return handleCms(request, env, ctx);
    const answer = appAnswer(request, url, env, ctx);
    if (answer) return answer;
    if (url.pathname === SCHEDULED_LIST || url.pathname.startsWith('/_apps/')) return new Response('Not found', { status: 404 });
    const target = oauth ? undefined : (redirectFor(url) ?? (await withSlash(url, request, env)));
    let response = target
      ? new Response(null, { status: 301, headers: { location: new URL(target, url.origin).href } })
      : (oauth ?? (await handleMedia(request, env)) ?? (await env.ASSETS.fetch(request)));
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
    if (controller.cron === EACH_MINUTE) {
      const ready = setUpContent(env)
        .catch((e) => console.error(`The database could not be set up: ${e.message}`))
        .then(() => runPageTasks(env))
        .catch((e) => console.error(`The pages whose time has come could not be read: ${e.message}`));
      return ctx.waitUntil(
        Promise.allSettled([
          waitForBuilds(env),
          watchUpdate(env),
          postRelease(env),
          ready
            .then(() => retryDeploy(env))
            .catch((e) => console.error(`What a change left to do on the host could not be retried: ${e.message}`)),
          ...Object.entries(installed)
            .filter(([id, app]) => app.task && idOf(id))
            .map(([id, app]) =>
              ready
                .then(() => runTasks(env, idOf(id), (task) => runTask(id, env, ctx, task), siteWorker.appSchedules?.[id]))
                .catch((error) => logFailed(id, 'task', error)),
            ),
        ]),
      );
    }
    const files = filesOf(env, env.GITHUB_PUBLISH_TOKEN, ctx);
    const repairCopies = repairOnce(env, ctx, files);
    ctx.waitUntil(
      Promise.all([
        Promise.all([
          publishScheduled(env),
          sweepAutosaves(env, Date.now(), ctx, files, repairCopies).catch((e) =>
            console.error(`Autosaves could not be swept: ${e.message}`),
          ),
        ]).then(() => env.GITHUB_PUBLISH_TOKEN && repairCopies()),
        dailyCheck(env),
        deleteOldFailures(env).catch((e) => console.error(`Old failures could not be deleted: ${e.message}`)),
        forgetOldConsents(env),
        forgetPending(env),
        forgetRemovedApps(env, appsState.installed.map(idOf), {
          mcp: Object.keys(siteWorker.appMcp ?? {}).map(idOf),
          media: Object.keys(siteWorker.appMedia ?? {}).map(idOf),
        }),
        ...Object.entries(installed).map(
          ([id, app]) =>
            app.scheduled &&
            inTime(() => runApp(id, env, ctx, () => app.scheduled(contextOf(id, env, ctx)))).catch((error) =>
              appFailed(env, ctx, id, 'scheduled', error),
            ),
        ),
      ]),
    );
  },
};
