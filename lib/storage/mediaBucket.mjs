/** The site's media files in a bucket, R2 on Cloudflare. @param {any} bucket @returns {import('./mediaFolder.mjs').MediaFiles} */
export const mediaBucket = (bucket) => ({
  async put(path, bytes) {
    const kept = await bucket.put(path, bytes, { onlyIf: new Headers({ 'if-none-match': '*' }) });
    if (!kept) throw new Error(`There is already a file at ${path}`);
  },
  delete: (path) => bucket.delete(path),
});
