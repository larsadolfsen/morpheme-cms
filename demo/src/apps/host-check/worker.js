import { gateway } from '@morphemecms/cms/gateway';

const call = async (host) => {
  const { ok, status, error } = await gateway.api.fetch({ host, path: '/' });
  return { host, ok, status, error };
};

export default {
  async fetch(request, context) {
    const got = {
      cookie: request.headers.get('cookie'),
      authorization: request.headers.get('authorization'),
      context: Object.keys(context),
      processEnv: Object.keys(process.env),
      mayEdit: await context.mayEdit(),
    };
    const calls = await Promise.all(['example.com', 'example.org'].map(call));
    return Response.json({ got, calls }, { headers: { 'cache-control': 'no-store' } });
  },
};
