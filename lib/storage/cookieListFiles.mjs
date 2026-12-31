import { COOKIE_LIST, cookieFields, cookieListDocument } from './cookieList.mjs';
import { must, oidOf, PageFileError, WRITER } from './pageFiles.mjs';

const fileText = (fields) => `${JSON.stringify(fields, null, 2)}\n`;

const textOf = (path, fields) => fileText(cookieFields(cookieListDocument({ [path]: fields }).itemListElement[0]));

/** The fields of a cookie file, or nothing when it can't be read. @param {string} content */
export function fieldsIn(content) {
  try {
    const parsed = JSON.parse(content);
    return typeof parsed?.name === 'string' && parsed.name.trim() ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * @param {ReturnType<typeof import('../gateway/storage.mjs').gatewayStorage>} gateway
 * @param {string} folder
 * @param {{ writer?: { kind: 'account', id: string } }} [options]
 */
export function cookieListFiles(gateway, folder, { writer = WRITER } = {}) {
  const pathOf = (entry) => `${folder}/${entry['@id']}.json`;
  const fileOf = async (entry, at) => {
    const text = fileText(cookieFields(entry));
    return { path: pathOf(entry), text, oid: await oidOf(text), at };
  };
  const load = async () => {
    const list = must(await gateway.get(writer, { id: COOKIE_LIST }));
    return { entries: list?.itemListElement ?? [], at: list?.dateModified };
  };

  const versionsOf = async (path) => {
    const versions = must(await gateway.history(writer, COOKIE_LIST)).map((revision) => {
      const entry = (revision.data.itemListElement ?? []).find((each) => pathOf(each) === path);
      return { id: revision.id, at: revision.savedAt, by: revision.savedBy ?? '', text: entry ? fileText(cookieFields(entry)) : null };
    });
    return versions.filter((version, i) => version.text !== null && version.text !== versions[i + 1]?.text);
  };

  return {
    /** @param {string} path */
    async history(path) {
      return { revisions: (await versionsOf(path)).map(({ id, at, by }) => ({ id, at, by })) };
    },

    /** @param {string} path @param {string} revisionId */
    async revisionText(path, revisionId) {
      return (await versionsOf(path)).find((version) => version.id === revisionId)?.text ?? null;
    },

    async read() {
      const { entries, at } = await load();
      return { files: await Promise.all(entries.map((entry) => fileOf(entry, at))), at };
    },

    async archived() {
      const [{ entries }, history] = await Promise.all([load(), gateway.history(writer, COOKIE_LIST)]);
      const present = new Set(entries.map((entry) => entry['@id']));
      const gone = new Map();
      let removedAt;
      for (const revision of must(history)) {
        for (const entry of revision.data.itemListElement ?? [])
          if (!present.has(entry['@id']) && !gone.has(entry['@id'])) gone.set(entry['@id'], { entry, at: removedAt });
        removedAt = revision.savedAt;
      }
      return Promise.all([...gone.values()].map(({ entry, at }) => fileOf(entry, at)));
    },

    /** @param {{ path: string, content: string | null, oid: string | null }[]} changes */
    async save(changes) {
      const { entries, at } = await load();
      const held = new Map(entries.map((entry) => [pathOf(entry), fileText(cookieFields(entry))]));
      const next = Object.fromEntries(entries.map((entry) => [pathOf(entry), cookieFields(entry)]));
      const saved = {};
      for (const { path, content, oid } of changes) {
        const fields = content === null ? null : fieldsIn(content);
        if (content !== null && !fields) throw new PageFileError('refused', 'This cookie has no name, so it was not saved.');
        const text = fields && textOf(path, fields);
        const current = held.get(path);
        if (current === undefined ? text !== null && oid !== null : current !== text && (await oidOf(current)) !== oid)
          throw new PageFileError('conflict', 'It changed.');
        if (text === null) delete next[path];
        else {
          next[path] = fields;
          saved[path] = await oidOf(text);
        }
      }
      must(await gateway.save(writer, [{ document: cookieListDocument(next), openedAt: at ?? null }]));
      must(await gateway.publish(writer, COOKIE_LIST));
      return saved;
    },
  };
}
