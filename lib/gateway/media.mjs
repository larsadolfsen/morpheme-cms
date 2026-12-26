import { randomUUID } from 'node:crypto';
import { cleanCopy } from '../cleanCopy.mjs';
import { mediaFile } from '../mediaFile.mjs';
import { slugify } from '../ownList.mjs';
import { idMaker } from '../storage/markdownImport.mjs';

export const MEDIA_FOLDER = '/media/';
export const FILE_MAX_BYTES = 10 * 1024 * 1024;
export const ORIGINALS = 'originals/';
export const TOO_LARGE = 'The file is larger than 10 MB';

const refused = (message) => ({ ok: false, error: { code: 'denied', message } });

/**
 * `gateway.media`: every upload of a file. `upload` saves the file, then its media record as a draft, and answers with the record in
 * the gateway's fixed shape. An image or a video is saved twice: the original as it was sent, in `ORIGINALS`, and the copy visitors get,
 * which `contentUrl` is the address of. The files are removed again when the record isn't there, and kept when the storage can't say.
 *
 * @param {Pick<ReturnType<typeof import('./storage.mjs').gatewayStorage>, 'get' | 'save'>} storage
 * @param {import('../storage/mediaFolder.mjs').MediaFiles} files where the site keeps its files
 */
export function gatewayMedia(storage, files) {
  const newId = idMaker(new Set());
  return {
    /**
     * @param {import('./storage.mjs').Reader | undefined} reader
     * @param {{ name: string, bytes: Uint8Array }} file
     * @returns {Promise<import('./storage.mjs').GatewayResult>}
     */
    async upload(reader, { name, bytes }) {
      if (reader?.kind !== 'account') return refused(`${reader?.kind ?? 'No reader'} may not upload`);
      if (bytes.length > FILE_MAX_BYTES) return refused(TOO_LARGE);
      const file = mediaFile(bytes);
      if (!file) return refused('A site takes no files of this type');
      const { type, extension, ...size } = file;
      let copy;
      try {
        copy = type !== 'MediaObject' && cleanCopy(bytes, extension);
      } catch {
        return refused('The file can’t be read, so personal information in it can’t be removed');
      }
      const kept = [];
      const keep = async (path, content) => {
        await files.put(path, content);
        kept.push(path);
      };
      const forget = () => Promise.allSettled(kept.map((path) => files.delete(path)));
      try {
        let id, taken;
        do {
          id = newId(randomUUID());
          taken = await storage.get(reader, { id });
          if (!taken.ok) return taken;
        } while (taken.value);
        const path = `${new Date().toISOString().slice(0, 7).replace('-', '/')}/${slugify(name.replace(/\.[^.]*$/, '')).slice(0, 80) || 'file'}-${id}.${extension}`;
        try {
          if (copy) await keep(`${ORIGINALS}${path}`, bytes);
          await keep(path, copy || bytes);
        } catch (error) {
          await forget();
          throw error;
        }
        const document = { '@type': type, '@id': id, contentUrl: `${MEDIA_FOLDER}${path}`, ...size };
        const saved = await storage.save(reader, [{ document, openedAt: null }]);
        if (saved.ok) return { ok: true, value: saved.value[0] };
        const stored = await storage.get(reader, { id });
        if (stored.value?.contentUrl === document.contentUrl) return stored;
        if (stored.ok) await forget();
        return { ok: false, error: { code: 'failed', message: saved.error.message } };
      } catch (error) {
        return { ok: false, error: { code: 'failed', message: error instanceof Error ? error.message : String(error) } };
      }
    },
  };
}
