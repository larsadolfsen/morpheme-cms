import { gateway } from '@morphemecms/cms/gateway';

const call = async (host) => {
  const { ok, status, error } = await gateway.api.fetch({ host, path: '/' });
  return { host, ok, status, error };
};

export default {
  async fetch() {
    const answers = await Promise.all(['example.com', 'example.org'].map(call));
    return Response.json(answers, { headers: { 'cache-control': 'no-store' } });
  },
};
