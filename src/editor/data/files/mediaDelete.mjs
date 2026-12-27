import { pageOf } from '../../../../lib/versions.mjs';
import { deleteRecord } from '../../../fileRecords.mjs';

/**
 * @param {string[]} srcs the selected addresses on the site
 * @param {{ fileOf: (src: string) => { path: string; oid: string } | undefined, isUsed: (src: string) => boolean, records: import('../../../fileRecords.mjs').StoredRecord[] }} how
 *   `fileOf`: the repository file of an address; `isUsed`: whether a page or the site's code uses it; `records`: the file records
 * @returns {{ deleted: string[], kept: string[], changes: { path: string; content: null; oid: string | null }[] }}
 */
export function mediaDeletion(srcs, { fileOf, isUsed, records }) {
  const deleted = [];
  const kept = [];
  const changes = [];
  const seen = new Set();
  for (const src of srcs) {
    const file = fileOf(src);
    if (!file || isUsed(src)) {
      kept.push(src);
      continue;
    }
    deleted.push(src);
    changes.push({ path: file.path, content: null, oid: file.oid });
    const record = deleteRecord(records, src);
    if (record && !seen.has(record.path)) {
      seen.add(record.path);
      changes.push(record);
    }
  }
  return { deleted, kept, changes };
}

/**
 * The files that have a name, each once with all its text: a page's waiting version belongs to the page.
 *
 * @template {{ path: string, text: string }} F
 * @param {F[]} files
 * @param {(file: F) => string | null} nameOf
 * @returns {{ path: string, name: string, text: string }[]}
 */
export function namedPages(files, nameOf) {
  const paths = files.map((file) => file.path);
  const pages = new Map();
  for (const file of files.filter(({ text }) => text)) {
    const path = pageOf(file.path, paths)?.path ?? file.path;
    const name = nameOf({ ...file, path });
    const page = pages.get(path);
    if (page) page.text += `\n${file.text}`;
    else if (name !== null) pages.set(path, { path, name, text: file.text });
  }
  return [...pages.values()];
}
