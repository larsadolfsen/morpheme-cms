import { gateway } from '@morphemecms/cms/gateway';

const DRAFT = {
  '@type': 'BlogPosting',
  '@id': 'hostcheckdraft',
  url: '/host-check-draft/',
  name: 'Host check draft',
  text: 'The Host check app saved this draft.',
};
const SETTINGS = { '@type': 'WebSite', '@id': 'site' };

const save = async (document) => {
  const { value } = await gateway.storage.get({ id: document['@id'] });
  const { ok, error } = await gateway.storage.save([{ document, openedAt: value?.dateModified ?? null }]);
  return { type: document['@type'], ok, error };
};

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
    const saves = await Promise.all([DRAFT, SETTINGS].map(save));
    return Response.json({ got, calls, reads, saves }, { headers: { 'cache-control': 'no-store' } });
  },
};
