import { config } from '@site/config';
import { DEFAULT_PROTOCOL_VERSION, PROTOCOL_VERSIONS, handleMessage } from '../lib/mcpProtocol.mjs';
import { createTools } from '../lib/mcpTools.mjs';
import { filesOf } from './files.js';
import { ready, store } from './mcp-store.js';
import { json } from './not-found.js';
import { statusReport } from './service-status.js';
import { accessOf } from './session.js';

export const MAX_BODY = 64 * 1024;
export const CALLS_PER_MINUTE = 60;
export const TOOL_TIMEOUT_MS = 20_000;
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, content-type, mcp-protocol-version, mcp-session-id',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-expose-headers': 'www-authenticate',
};
const withCors = (res) => {
  for (const [k, v] of Object.entries(CORS)) res.headers.set(k, v);
  return res;
};
function originProblem(request) {
  const origin = request.headers.get('origin');
  if (origin === null) return false;
  try {
    const { protocol, hostname } = new URL(origin);
    return !(protocol === 'https:' || (protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(hostname)));
  } catch {
    return true;
  }
}
const answer = (data, status = 200) => withCors(json(data, status));
const rpcError = (code, message, status = 400) => answer({ jsonrpc: '2.0', id: null, error: { code, message } }, status);

function unauthorized(url, description) {
  const res = answer({ error: 'invalid_token', error_description: description }, 401);
  res.headers.set('www-authenticate', `Bearer resource_metadata="${url.origin}/.well-known/oauth-protected-resource", scope="read"`);
  return res;
}

function siteOf(env, token, ctx) {
  const files = filesOf(env, token, ctx);
  let at;
  return {
    config,
    files: async (folders, depth) => {
      at ??= files.head();
      const lists = await files.filesIn((await at).tree, folders, depth);
      return lists.flat().filter((f) => !f.binary);
    },
    texts: (oids) => files.texts(oids),
    status: () => statusReport(env),
    finish: () => files.finish('mcp'),
  };
}

/**
 * @param {Request} request @param {Record<string, any>} env @param {ExecutionContext | undefined} ctx
 * @param {{ ask?: typeof fetch, site?: (token: string) => object, limit?: number, timeoutMs?: number }} [deps] `ask`: fetch for GitHub;
 * `site`: the files, `limit` (calls a minute) and `timeoutMs` (a tool's time): for tests
 */
export async function handleMcp(request, env, ctx, { ask = fetch, site, limit = CALLS_PER_MINUTE, timeoutMs = TOOL_TIMEOUT_MS } = {}) {
  const url = new URL(request.url);
  if (request.method === 'OPTIONS') return withCors(new Response(null, { status: 204 }));
  if (originProblem(request)) return answer({ error: 'forbidden', error_description: 'This origin is not allowed.' }, 403);
  if (!ready(env)) return answer({ error: 'Assistants are not set up on this site yet.' }, 503);
  if (request.method !== 'POST') {
    const res = answer({ error: 'method' }, 405);
    res.headers.set('allow', 'POST');
    return res;
  }
  const bearer = /^Bearer (\S+)$/i.exec(request.headers.get('authorization') ?? '')?.[1];
  if (!bearer) return unauthorized(url, 'Sign in first.');
  const db = await store(env);
  const connection = await db.byToken('access', bearer);
  if (!connection) return unauthorized(url, 'The token is wrong or expired.');
  const github = await db.gitHubToken(connection.userId);
  if (!github) return unauthorized(url, 'This connection has to be made again.');
  const may = await accessOf(github, ask);
  if (!may) return unauthorized(url, 'GitHub no longer knows this connection. Connect again.');
  if (!may.push) return answer({ error: 'forbidden', error_description: 'This person can no longer save the site.' }, 403);
  const version = request.headers.get('mcp-protocol-version') ?? DEFAULT_PROTOCOL_VERSION;
  if (!PROTOCOL_VERSIONS.includes(version))
    return rpcError(-32600, `Unsupported MCP-Protocol-Version. Use one of: ${PROTOCOL_VERSIONS.join(', ')}.`);
  const length = Number(request.headers.get('content-length') ?? 0);
  if (length > MAX_BODY) return answer({ error: 'too large' }, 413);
  const text = await request.text();
  if (text.length > MAX_BODY) return answer({ error: 'too large' }, 413);
  let message;
  try {
    message = JSON.parse(text);
  } catch {
    return rpcError(-32700, 'Parse error');
  }
  const rate = await db.hit(connection.id, limit);
  if (!rate.ok) {
    const text = `Too many calls. Try again in ${rate.retryAfter} seconds.`;
    const res =
      message?.method === 'tools/call' && message.id !== undefined
        ? answer({ jsonrpc: '2.0', id: message.id, result: { content: [{ type: 'text', text }], isError: true } })
        : answer({ error: 'rate limit', error_description: text }, 429);
    res.headers.set('retry-after', String(rate.retryAfter));
    return res;
  }
  await db.touch(connection);
  const files = site ? site(github) : siteOf(env, github, ctx);
  try {
    const tools = createTools(files);
    const call = async (name, args) => {
      let timer;
      const late = new Promise((resolve) => {
        timer = setTimeout(() => resolve({ error: 'The tool took too long. Try again in a minute, or ask for less.' }), timeoutMs);
      });
      try {
        return await Promise.race([tools.call(name, args), late]);
      } finally {
        clearTimeout(timer);
      }
    };
    const reply = await handleMessage(message, { tools: tools.tools, instructions: tools.instructions, call });
    return reply ? answer(reply) : withCors(new Response(null, { status: 202 }));
  } finally {
    await files.finish?.();
  }
}
