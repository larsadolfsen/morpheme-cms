import { usersOf } from '../gateway/media.mjs';
import { emptyRecord } from '../../src/fileTags.mjs';
import { parseRecord, recordPath, recordText } from '../../src/fileRecords.mjs';
import { isUpload, must, oidOf, PageFileError, WRITER } from './pageFiles.mjs';
import { isUploadPath } from './pagePaths.mjs';
import { usedIdsIn } from './storage.mjs';

const TYPES = ['ImageObject', 'VideoObject', 'MediaObject'];

const textOf = ({ contentUrl, keywords = [], removedKeywords = [], description, decorative }) =>
  recordText({ src: contentUrl, categories: keywords, removed: removedKeywords, alt: description, decorative });

const filled = (list) => (list.length ? list : undefined);

const withFields = (document, { categories, removed, alt, decorative }) => ({
  ...document,
  keywords: filled(categories),
  removedKeywords: filled(removed),
  description: alt,
  decorative,
});

/**
 * The uploaded files of the database as the files the editor reads: each media record as its file, `public/media/…`, without the
 * bytes, and as its record in `folder`, `<@id>.json`. A sound isn't one of them, because the editor has nothing to show it with.
 *
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway
 * @param {string} folder
 * @param {{ writer?: { kind: 'account', id: string }, uses: Parameters<typeof usersOf>[0] }} options `uses`: everywhere the site keeps documents
 */
export function mediaFiles(gateway, folder, { writer = WRITER, uses }) {
  const fileOf = (document) => `public${document.contentUrl}`;
  const recordOf = (document) => recordPath(folder, document['@id']);
  const isArchived = (document) => document.creativeWorkStatus === 'Archived';

  const load = async () => {
    const lists = await Promise.all(TYPES.map((type) => gateway.list(writer, { type })));
    return lists.flatMap(must).filter(isUpload);
  };

  const filesOf = (documents) =>
    Promise.all(
      documents.map(async (document) => {
        const shared = { at: document.dateModified, id: document['@id'] };
        const text = textOf(document);
        return [
          { path: fileOf(document), text: '', oid: await oidOf(document.contentUrl), ...shared },
          { path: recordOf(document), text, oid: await oidOf(text), ...shared },
        ];
      }),
    ).then((files) => files.flat());

  return {
    async read() {
      const live = (await load()).filter((document) => !isArchived(document));
      const states = live.map((document) => `${document['@id']} ${document.dateModified}`).sort();
      return { files: await filesOf(live), at: await oidOf(states.join('\n')) };
    },

    async archived() {
      return filesOf((await load()).filter(isArchived));
    },

    /** Publishes the media records of the uploaded files these texts use, for pages the database doesn't hold. @param {string[]} texts */
    async publishUsed(texts) {
      const used = usedIdsIn(texts);
      if (!used.size) return;
      for (const document of await load())
        if (used.has(document['@id']) && document.creativeWorkStatus === 'Draft') must(await gateway.publish(writer, document['@id']));
    },

    /**
     * Saves the changes of the files and records the database has, and answers the new id of each and the changes it left (`left`).
     * Removing a file archives its media record, and is refused while a document that isn't archived uses it. A record that is
     * published is published again.
     *
     * @param {{ path: string, content: string | null, oid: string | null, restore?: string }[]} changes
     */
    async save(changes) {
      const found = await load();
      const saved = {};
      const left = [];
      const removed = new Map();
      const restored = new Map();
      for (const change of changes.filter(({ path }) => isUploadPath(path))) {
        const { path, content, restore } = change;
        const document = found.find((each) => fileOf(each) === path && (content === null || each['@id'] === restore));
        if (document) (content === null ? removed : restored).set(document['@id'], document);
        else if (content === null) left.push(change);
        else throw new PageFileError('conflict', path);
      }
      const edits = async (documents, isWanted) => {
        const edited = [];
        for (const change of changes.filter(({ path }) => !isUploadPath(path))) {
          const { path, content, oid } = change;
          const record = content === null ? null : parseRecord(content);
          const document = documents.find((each) => (record ? each.contentUrl === record.src : recordOf(each) === path));
          if (!isWanted(document?.['@id'])) continue;
          if (!document) {
            left.push(change);
            continue;
          }
          if (isArchived(document)) throw new PageFileError('conflict', path);
          if (content !== null && !record) throw new PageFileError('refused', `${path} is not a file record.`);
          const next = withFields(document, record ?? emptyRecord(document.contentUrl));
          const [text, current] = [textOf(next), textOf(document)];
          if (text !== current && oid !== (await oidOf(current))) throw new PageFileError('conflict', path);
          edited.push({ document: next, isNew: text !== current });
          saved[path] = await oidOf(text);
        }
        return edited;
      };
      const edited = await edits(found, (id) => !removed.has(id) && !restored.has(id));
      for (const document of removed.values()) {
        const users = (await usersOf(uses, document)).filter(
          ({ state, document: user }) => state !== 'archived' && user.creativeWorkStatus !== 'Archived' && !removed.has(user['@id']),
        );
        const names = new Set(users.map(({ document: user }) => user.name ?? user['@id']));
        if (names.size) throw new PageFileError('refused', `${document.contentUrl.split('/').pop()} is used by ${[...names].join(', ')}.`);
      }
      for (const id of removed.keys()) must(await gateway.archive(writer, id));
      for (const [id, document] of restored) {
        must(await gateway.restore(writer, id));
        saved[fileOf(document)] = await oidOf(document.contentUrl);
      }
      if (restored.size) edited.push(...(await edits(await load(), (id) => restored.has(id))));
      const changed = edited.filter(({ isNew }) => isNew);
      if (changed.length)
        must(
          await gateway.save(
            writer,
            changed.map(({ document }) => ({ document, openedAt: document.dateModified })),
          ),
        );
      for (const { document } of edited)
        if (document.creativeWorkStatus === 'Published') must(await gateway.publish(writer, document['@id']));
      return { saved, left };
    },
  };
}
