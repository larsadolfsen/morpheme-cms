const OUTSIDE = '(10039)';

/** The site's media files in a bucket, R2 on Cloudflare. @param {any} bucket @returns {import('./mediaFolder.mjs').MediaFiles & import('../gateway/media.mjs').ReadFiles} */
export const mediaBucket = (bucket) => ({
  async put(path, bytes) {
    const kept = await bucket.put(path, bytes, { onlyIf: new Headers({ 'if-none-match': '*' }) });
    if (!kept) throw new Error(`There is already a file at ${path}`);
  },
  delete: (path) => bucket.delete(path),
  async read(path, headers) {
    try {
      const file = await bucket.get(path, { range: headers });
      return file && { body: file.body, size: file.size, etag: file.httpEtag, range: file.range };
    } catch (error) {
      if (!String(error?.message).endsWith(OUTSIDE)) throw error;
      const file = await bucket.head(path);
      return file && { body: null, size: file.size, etag: file.httpEtag };
    }
  },
});
