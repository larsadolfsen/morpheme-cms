import { connect } from '@morphemecms/cms/gateway';
import app from '#app';

class Headers {
  #values;

  constructor(init = {}) {
    this.#values = new Map(Object.entries(init).map(([name, value]) => [name.toLowerCase(), String(value)]));
  }

  get(name) {
    return this.#values.get(name.toLowerCase()) ?? null;
  }

  toJSON() {
    return Object.fromEntries(this.#values);
  }
}

globalThis.Response = class Response {
  constructor(body = null, { status = 200, headers } = {}) {
    Object.assign(this, { body, status, headers: new Headers(headers) });
  }

  static json(value, { headers, ...init } = {}) {
    return new Response(JSON.stringify(value), { ...init, headers: { 'content-type': 'application/json', ...headers } });
  }
};

export default async (request, helpers) => {
  connect(helpers);
  const later = [];
  const context = {
    mayEdit: () => helpers.mayEdit(),
    waitUntil: (work) => void later.push(work),
    mcp: { call: (tool, args) => helpers.mcp(tool, args) },
    notify: (message) => helpers.notify(message),
  };
  const answer = await app.fetch({ ...request, headers: new Headers(request.headers) }, context);
  if (!(answer instanceof Response)) throw new TypeError('fetch returned no Response.');
  const failed = (await Promise.allSettled(later))
    .filter(({ status }) => status === 'rejected')
    .map(({ reason }) => String(reason?.message ?? reason));
  return { ...answer, failed };
};
