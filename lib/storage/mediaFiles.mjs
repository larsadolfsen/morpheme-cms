import { emptyRecord } from '../../src/fileTags.mjs';
import { parseRecord, recordPath, recordText } from '../../src/fileRecords.mjs';
import { isUpload, must, oidOf, PageFileError, WRITER } from './pageFiles.mjs';
import { isUploadPath } from './pagePaths.mjs';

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
 * @param {{ writer?: { kind: 'account', id: string } }} [options]
 */
export function mediaFiles(gateway, folder, { writer = WRITER } = {}) {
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

    /**
     * Saves the changes of the files and records the database has, and answers the new id of each and the changes it left (`left`).
     * Removing a file archives its media record. A record that is published is published again.
     *
     * @param {{ path: string, content: string | null, oid: string | null, restore?: string }[]} changes
     */
    async save(changes) {
      let found = await load();
      const saved = {};
      const left = [];
      const removed = new Set();
      for (const change of changes.filter(({ path }) => isUploadPath(path))) {
        const { path, content, restore } = change;
        const document = found.find((each) => fileOf(each) === path && (content === null || each['@id'] === restore));
        if (document && content === null) {
          must(await gateway.archive(writer, document['@id']));
          removed.add(document['@id']);
        } else if (document) {
          must(await gateway.restore(writer, document['@id']));
          saved[path] = await oidOf(document.contentUrl);
        } else if (content === null) left.push(change);
        else throw new PageFileError('conflict', path);
      }
      if (Object.keys(saved).length) found = await load();
      const edited = [];
      for (const change of changes.filter(({ path }) => !isUploadPath(path))) {
        const { path, content, oid } = change;
        const record = content === null ? null : parseRecord(content);
        const document = found.find((each) => (record ? each.contentUrl === record.src : recordOf(each) === path));
        if (!document) left.push(change);
        if (!document || removed.has(document['@id'])) continue;
        if (isArchived(document)) throw new PageFileError('conflict', path);
        if (content !== null && !record) throw new PageFileError('refused', `${path} is not a file record.`);
        const next = withFields(document, record ?? emptyRecord(document.contentUrl));
        const [text, current] = [textOf(next), textOf(document)];
        if (text !== current && oid !== (await oidOf(current))) throw new PageFileError('conflict', path);
        if (text !== current) edited.push(next);
        saved[path] = await oidOf(text);
      }
      if (edited.length)
        must(
          await gateway.save(
            writer,
            edited.map((document) => ({ document, openedAt: document.dateModified })),
          ),
        );
      for (const document of edited) if (document.creativeWorkStatus === 'Published') must(await gateway.publish(writer, document['@id']));
      return { saved, left };
    },
  };
}
