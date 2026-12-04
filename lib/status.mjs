// The status of a page or blog post: `status` in its front matter, "Status" at the top of it in the
// editor (packages/editor/defaults/collections.ts).
//   (none)     Udgivet: on the site.
//   draft      Kladde: not on the site (in dev, and on the editor's preview, it opens on its address).
// No dependencies, so the Worker can use it.

/** What a page or post is: 'published' or 'draft'.
 * @param {{ status?: unknown }} data
 * @returns {'published' | 'draft'} */
export function stateOf(data) {
  return data.status === 'draft' ? 'draft' : 'published';
}

/** Whether a blog post is kept out of the blog and every list of posts, "Hidden": `unlisted: true`. It is still published, opens at
 * its address, and is in Google and the sitemap (it has no `noindex`).
 * @param {{ unlisted?: unknown }} data */
export const isUnlisted = (data) => data.unlisted === true || data.unlisted === 'true';

/** Whether a page or post is hidden from search engines: `noindex`. A post that is not on the blog is not hidden from search engines.
 * @param {{ noindex?: unknown }} data */
export const hiddenFromSearch = (data) => data.noindex === true || data.noindex === 'true';

/** Whether search engines are told not to follow the links of a page or post: `nofollow`.
 * @param {{ nofollow?: unknown }} data */
export const nofollowLinks = (data) => data.nofollow === true || data.nofollow === 'true';

/** The content of the robots meta tag (and the X-Robots-Tag header) for a page or post: `noindex`, `nofollow`, both
 * (`noindex, nofollow`) or '' (nothing is sent: `index, follow` stays implicit).
 * @param {{ noindex?: boolean; nofollow?: boolean }} flags */
export const robotsContent = ({ noindex, nofollow }) => [noindex && 'noindex', nofollow && 'nofollow'].filter(Boolean).join(', ');
