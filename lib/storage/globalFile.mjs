import { oidOf, PageFileError } from './pageFiles.mjs';

/**
 * @typedef {{ text: string | null, at?: string }} Loaded
 * @typedef {{ text: string, write: () => Promise<void> }} Prepared
 */

/**
 * A global the database holds, as the file the editor reads and saves. As for a page, the file's `oid` is git's id of its text.
 * `filled` says whether the database has had one, `load` finds what is there, and `prepare` says what a value will read as and how
 * to write it, publishing it at once.
 *
 * @template {Loaded} Found
 * @param {{ filled: () => Promise<boolean>, load: () => Promise<Found>, prepare: (found: Found, value: any) => Promise<Prepared> }} global
 */
export function globalFile({ filled, load, prepare }) {
  return {
    /** `{ text, oid, at }`, or `null` while the database holds none. */
    async read() {
      const { text, at } = await load();
      return text === null ? null : { text, oid: await oidOf(text), at };
    },

    /** Puts a site's file in a database that never had one. One that is there, changed or emptied, is left alone, and one the
     * database can't hold stays a file. @param {any} value */
    async fill(value) {
      if (await filled()) return;
      try {
        await (await prepare(await load(), value)).write();
      } catch (error) {
        if (error.code !== 'conflict' && error.code !== 'refused') throw error;
      }
    },

    /** Saves what the editor sends. Throws a PageFileError, with the code `git` where the file is the database's neither yet nor
     * now. @param {any} value @param {string | null} oid the id of the file as the editor opened it */
    async save(value, oid) {
      const found = await load();
      const next = await prepare(found, value).catch(async (error) => {
        if (error.code === 'refused' && !(await filled())) throw new PageFileError('git', error.message);
        throw error;
      });
      if (found.text !== null && found.text !== next.text && (await oidOf(found.text)) !== oid)
        throw new PageFileError('conflict', 'It changed.');
      await next.write();
      return oidOf(next.text);
    },
  };
}
