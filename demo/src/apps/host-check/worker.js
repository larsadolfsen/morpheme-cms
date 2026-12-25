import { gateway } from '@morphemecms/cms/gateway';

const call = async (host) => {
  const { ok, status, error } = await gateway.api.fetch({ host, path: '/' });
  return { host, ok, status, error };
};

const read = async (type) => {
  const { ok, value = [], error } = await gateway.storage.list({ type });
  const statuses = [...new Set(value.map((document) => document.creativeWorkStatus))];
  return { type, ok, count: value.length, statuses, error };
};

export default {
  async fetch(request, context) {
    const got = {
      cookie: request.headers.get('cookie'),
      authorization: request.headers.get('authorization'),
      context: Object.keys(context),
      mayEdit: await context.mayEdit(),
    };
    const calls = await Promise.all(['example.com', 'example.org'].map(call));
    const reads = await Promise.all(['SiteNavigationElement', 'WebPage', 'Message'].map(read));
    return Response.json({ got, calls, reads }, { headers: { 'cache-control': 'no-store' } });
  },
};
