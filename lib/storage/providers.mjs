import { randomUUID } from 'node:crypto';
import { blockIdsOf } from '../blocks.mjs';
import { MEDIA_TYPES, referencesIn, selected, usedIdsIn, withIds } from './storage.mjs';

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
 * What is missing in a site's `wrangler.jsonc` when it keeps its files in R2, or nothing.
 *
 * @param {{ media?: string } | undefined} storage
 * @param {{ binding: string }[]} buckets its `r2_buckets`
 * @returns {string[]}
 */
export const bucketProblems = (storage, buckets) =>
  storage?.media === 'r2' && !buckets.some(({ binding }) => binding === 'MEDIA')
    ? [
        'storage.media is "r2", but wrangler.jsonc has no bucket for it: add { "binding": "MEDIA" } on its own line in the one "r2_buckets" list.',
      ]
    : [];

/**
 * The storage a site has when it names a fallback: the primary provider and the fallback behind it. A document is saved, published,
 * archived and read where it already lives, a new document goes to the primary, and a read finds what either holds (the
 * primary's answer wins, and a visitor gets no file of a document the primary holds back). A new image or block saved with a
 * document of the fallback is kept with it, and an uploaded file of the primary goes live with the document that shows it. A new
 * document, or a changed one that didn't show it before, that shows a file the other provider holds keeps it. The editor, the MCP server and apps never see
 * which provider holds a document.
 *
 * @param {ReturnType<typeof import('./storage.mjs').openStorage>} primary
 * @param {ReturnType<typeof import('./githubProvider.mjs').githubProvider>} fallback
 */
export function withFallback(primary, fallback) {
  const holder = async (reader, id, unheld = primary) =>
    (await primary.get(reader, { id })) ? primary : (await fallback.get(reader, { id })) ? fallback : unheld;

  /** The media records of the other provider, `from`, among the `shown` ids. */
  const shownFrom = async (reader, from, shown) => {
    const held = await Promise.all(shown.map(async (id) => ((await holder(reader, id, null)) === from ? from.get(reader, { id }) : null)));
    return held.filter((document) => document && MEDIA_TYPES.includes(document['@type']));
  };

  /** The changes, with a record of its own for each of these `media`. */
  const withOwnMedia = (changes, media) => {
    const ids = new Map(media.map((document) => [document['@id'], randomUUID().slice(0, 8)]));
    const records = media.map(({ dateModified: _dateModified, ...record }) => ({ ...record, creativeWorkStatus: 'Draft' }));
    return [
      ...changes.map((change) => ({ ...change, document: withIds(change.document, ids) })),
      ...records.map((record) => ({ document: withIds(record, ids), openedAt: null })),
    ];
  };

  /** The `@id`s of the primary's uploaded files that aren't live yet and that a document of the fallback, or a block on it, shows. */
  const uploadsOf = async (reader, id) => {
    const held = async (ids) => {
      const rules = [...ids].map((value) => ({ field: '"@id"', comparison: 'equals', value }));
      return rules.length ? fallback.list(reader, { filter: { match: 'any', rules } }) : [];
    };
    const document = await fallback.get(reader, { id });
    const shown = [document, ...(await held(blockIdsOf(document)))];
    const used = usedIdsIn([shown, await held(referencesIn(shown))]);
    const files = await Promise.all([...used].map((each) => primary.get(reader, { id: each })));
    return files.flatMap((file) => (MEDIA_TYPES.includes(file?.['@type']) && file.creativeWorkStatus === 'Draft' ? [file['@id']] : []));
  };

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
      const unheld = [];
      const added = new Map();
      for (const change of changes) {
        const { '@id': id } = change.document;
        const own = await primary.get(reader, { id });
        const other = own ? null : await fallback.get(reader, { id });
        const before = referencesIn(own ?? other ?? {});
        added.set(
          change,
          [...referencesIn(change.document)].filter((each) => !before.has(each)),
        );
        (own ? here : other ? there : unheld).push(change);
      }
      let shown = there;
      while (shown.length) {
        const ids = new Set(shown.flatMap(({ document }) => [document.image?.['@id'], ...blockIdsOf(document)]));
        shown = unheld.filter((change) => !there.includes(change) && ids.has(change.document['@id']));
        there.push(...shown);
      }
      here.push(...unheld.filter((change) => !there.includes(change)));
      const shownBy = (saved) => [...new Set(saved.flatMap((change) => added.get(change)))];
      const answers = [
        here.length && (await primary.save(reader, withOwnMedia(here, await shownFrom(reader, fallback, shownBy(here))), options)),
        there.length && (await fallback.save(reader, there, { ...options, media: await shownFrom(reader, primary, shownBy(there)) })),
      ].filter(Boolean);
      const conflicts = answers.flatMap((answer) => answer.conflicts ?? []);
      return conflicts.length ? { conflicts } : { saved: answers.flatMap((answer) => answer.saved) };
    },

    saveText: (message, changes) => fallback.saveText(message, changes),
    async publish(reader, id, options) {
      if ((await holder(reader, id)) !== fallback) return primary.publish(reader, id, options);
      for (const file of await uploadsOf(reader, id)) await primary.publish(reader, file, options);
      return fallback.publish(reader, id, options);
    },
    unpublish: async (reader, id, options) => (await holder(reader, id)).unpublish(reader, id, options),
    archive: async (reader, id) => (await holder(reader, id)).archive(reader, id),
    restore: async (reader, id) => (await holder(reader, id, fallback)).restore(reader, id),
    delete: async (reader, id, first) => (await holder(reader, id)).delete(reader, id, first),
    history: async (reader, id) => (await holder(reader, id)).history(reader, id),
    publications: async (reader, id) => (await holder(reader, id)).publications(reader, id),
    schedule: async (reader, id, ...rest) => (await holder(reader, id)).schedule(reader, id, ...rest),
    redirectsFor: (id) => primary.redirectsFor(id),
    async scheduled() {
      const [own, other] = await Promise.all([primary.scheduled(), fallback.scheduled()]);
      const held = new Set(other.length ? await primary.held(other.map(({ id }) => id)) : []);
      return [...own, ...other.filter(({ id }) => !held.has(id))];
    },
    usage: (reader) => primary.usage(reader),
    close: () => primary.close?.(),
  };
}
