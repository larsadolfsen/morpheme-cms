import { byPublishAt, selected } from './storage.mjs';

const CONTENT = ['d1', 'sqlite', 'github'];
const MEDIA = ['r2', 'folder'];
const FALLBACK = 'github';
const ACCOUNT = { kind: 'account' };

/**
 * What is wrong with a site's `storage` choice, or nothing. A site has one database provider, because two would split its
 * content; the GitHub provider may sit next to it as the fallback, and no other pair is allowed.
 *
 * @param {{ content?: string, fallback?: string, media?: string } | undefined} storage
 * @returns {string[]}
 */
export function storageProblems(storage) {
  const problems = [];
  if (!storage?.content)
    problems.push(
      "storage.content is missing: name where the content is kept in src/site/config.ts, like storage: { content: 'd1', fallback: 'github' } for Cloudflare's database or storage: { content: 'github' }.",
    );
  else if (!CONTENT.includes(storage.content))
    problems.push(`storage.content is "${storage.content}", and content is kept in "d1", "sqlite" or "github".`);
  if (storage?.media !== undefined && !MEDIA.includes(storage.media))
    problems.push(`storage.media is "${storage.media}", and files are kept in "r2" or "folder".`);
  if (storage?.fallback !== undefined && storage.fallback !== FALLBACK)
    problems.push(`storage.fallback is "${storage.fallback}", and only "${FALLBACK}" may be a fallback: a site has one database provider.`);
  if (storage?.fallback !== undefined && storage.content === storage.fallback)
    problems.push(`storage.content and storage.fallback are both "${storage.fallback}": name a database provider as the content provider.`);
  return problems;
}

/**
 * The storage a site has when it names a fallback: the primary provider and the fallback behind it. A document is saved, published,
 * archived and read where it already lives, a new document goes to the primary, and a read finds what either holds (the
 * primary's answer wins, and a visitor gets no file of a document the primary holds back). The editor, the MCP server and apps
 * never see which provider holds a document.
 *
 * @param {ReturnType<typeof import('./storage.mjs').openStorage>} primary
 * @param {ReturnType<typeof import('./githubProvider.mjs').githubProvider>} fallback
 */
export function withFallback(primary, fallback) {
  const holder = async (reader, id, unheld = primary) =>
    (await primary.get(reader, { id })) ? primary : (await fallback.get(reader, { id })) ? fallback : unheld;

  return {
    async get(reader, query) {
      const own = await primary.get(reader, query);
      if (own) return own;
      const found = await fallback.get(reader, query);
      if (!found || reader.kind !== 'visitor') return found;
      const held = (await primary.get(ACCOUNT, query)) ?? (await primary.get(ACCOUNT, { id: found['@id'] }));
      return held ? null : found;
    },

    async list(reader, query) {
      const [own, other] = await Promise.all([primary.list(reader, query), fallback.list(reader, query)]);
      const hidden = reader.kind === 'visitor' && other.length ? await primary.held(other.map((document) => document['@id'])) : [];
      const held = new Set([...own.map((document) => document['@id']), ...hidden]);
      const merged = [...own, ...other.filter((document) => !held.has(document['@id']))];
      return selected(merged, { sort: query?.sort, limit: query?.limit });
    },

    async versions(needles) {
      const [own, other] = await Promise.all([primary.versions(needles), fallback.versions(needles)]);
      const held = new Set(other.length ? await primary.held(other.map(({ document }) => document['@id'])) : []);
      return [...own, ...other.filter(({ document }) => !held.has(document['@id'])).map((version) => ({ ...version, file: true }))];
    },

    async urls(reader) {
      const [own, other] = await Promise.all([primary.urls(reader), fallback.urls(reader)]);
      return [...new Set([...own, ...other])];
    },

    async save(reader, changes, options) {
      const here = [];
      const there = [];
      for (const change of changes) (await holder(reader, change.document['@id'])) === fallback ? there.push(change) : here.push(change);
      const answers = [
        here.length && (await primary.save(reader, here, options)),
        there.length && (await fallback.save(reader, there, options)),
      ].filter(Boolean);
      const conflicts = answers.flatMap((answer) => answer.conflicts ?? []);
      return conflicts.length ? { conflicts } : { saved: answers.flatMap((answer) => answer.saved) };
    },

    saveText: (message, changes) => fallback.saveText(message, changes),
    publish: async (reader, id, options) => (await holder(reader, id)).publish(reader, id, options),
    unpublish: async (reader, id) => (await holder(reader, id)).unpublish(reader, id),
    archive: async (reader, id) => (await holder(reader, id)).archive(reader, id),
    restore: async (reader, id) => (await holder(reader, id, fallback)).restore(reader, id),
    delete: async (reader, id) => (await holder(reader, id)).delete(reader, id),
    history: async (reader, id) => (await holder(reader, id)).history(reader, id),
    async scheduled(reader) {
      const [own, other] = await Promise.all([primary.scheduled(reader), fallback.scheduled(reader)]);
      const held = new Set(other.length ? await primary.held(other.map(({ data }) => data['@id'])) : []);
      return [...own, ...other.filter(({ data }) => !held.has(data['@id']))].sort(byPublishAt);
    },

    publishDue: async (reader) => [...(await primary.publishDue(reader)), ...(await fallback.publishDue(reader))],
    usage: (reader) => primary.usage(reader),
    close: () => primary.close?.(),
  };
}
