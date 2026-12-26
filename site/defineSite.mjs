import { storageProblems } from '../lib/storage/providers.mjs';

/** @typedef {{ value: string; label: string; note?: string; pick?: string; pickLabel?: string }} ButtonTarget */

/**
 * What a site says of itself in its config.ts.
 * @typedef {object} SiteOwn
 * @property {string} name The editor's name as an app (on the home screen, in the tab).
 * @property {string} description What the editor is for (the app's description).
 * @property {string} locale The site's language, with the country (BCP 47): the editor's, unless one is picked on "Account" or
 *   the browser asks for another the editor has (src/i18n/); the commits are always in it.
 * @property {string} domain The site's own domain: a link written with it is a link within the site. The site is at
 *   https://<domain>/ (Astro's `site`, the structured data), and measures only there and at www.<domain> (site/tracking.ts).
 * @property {string} siteDescription What search engines show of the site when a page has no description of its own.
 * @property {{ owner: string; name: string; branch: string }} repo Where a save goes: one commit on this branch (src/editor/data/save/github.ts).
 * @property {{ content: string; fallback?: string; media?: string }} storage Which storage providers keep the content and the files
 *   (docs/gateway/storage-providers.md, "Storage providers", and docs/gateway/media.md, "Media providers"): `content` is `'d1'`,
 *   `'sqlite'` or `'github'`, `fallback` is `'github'` or nothing, and `media` is `'r2'` or `'folder'`. A site with two database
 *   providers, or none named, fails its check.
 * @property {{ provider: string; pages?: 'cached' }} [deploy] Which host makes a change to the site's content show
 *   (docs/gateway/deploy.md, "The deploy contract"), like `{ provider: 'cloudflare', pages: 'cached' }`. A site whose content is in
 *   a database names it, or fails its check.
 */

/**
 * What a site can say of itself, else the standard: the owner's image (beside a blog post, and shown when a page with
 * none of its own is shared), the booking page and the pages a booking ends on, the page about the owner, the block
 * drawn after every blog post, the word a page's title can end in, images that are the same though their names say
 * otherwise, the file of its redirects from old addresses, the logo in the structured data, whether it posts the
 * CMS's releases on its blog, the folder of its files, the address of its testimonials page and the anchor of the
 * directions on its contact page. A site that sets none of the last three and still has the old Danish names keeps them:
 * they are found in its content when it is built (lib/siteSettings.mjs, `settings` in site/settings.ts).
 * @typedef {object} SiteChoices
 * @property {{ src: string; alt: string } | null} picture The owner's image, or none.
 * @property {{ path: string; thanks: string[] }} booking The booking page, where "Book an appointment" goes when no booking sheet
 *   opens ('': the site has none, and the header has no button to it), and the pages a booking or an order ends on: not
 *   for search engines (site/noindex.mjs), and without the action bar.
 * @property {string} aboutPath The page about the owner (an AboutPage in the structured data), or ''.
 * @property {string} componentsPath The address of the page that shows the theme's UI components as a visitor sees them (`/ui/`), with a slash at
 *   both ends, or '': no page, as on every site that does not set it. Only the CMS's demo and `morpheme-staging` set it; the page is not for search
 *   engines (site/noindex.mjs), not in the menu and not in the lists of pages.
 * @property {string} postEnd The block drawn across the page after every blog post (its type, with its shared texts), or ''.
 * @property {string} titleEnd A word a page's title can end in, after a dash, for search engines (" – Copenhagen"): kept in
 *   <title>, left out of the page's heading (displayTitle in site/text.ts). Empty: nothing is left out.
 * @property {Record<string, string>} samePictures Images that are the same though their names say otherwise (a crop
 *   saved under a new name), by name (samePicture in site/images.mjs).
 * @property {{ rules: string; map: string }} siteRedirects The site's other redirects: rules ("<from> <to> 301", one to a
 *   line) and the Worker's map (`{ ids, paths }`, worker/index.js), shown and changed with the editor's own under
 *   "Redirects" (src/editor/data/lists/redirectData.ts).
 * @property {string} logo The address of the site's logo in the structured data (the business's `logo`,
 *   site/schema.ts), a path on the site ("/logo.svg").
 * @property {{ categories?: string[] } | null} releasePosts Whether each new version of the CMS on npm's `latest` gets a blog
 *   post on the site, minutes after it is released, with its release notes in the site's language (worker/release-post.js),
 *   tagged with `categories` (their ids). Morpheme's own site has it; null: no posts.
 * @property {{ files: string }} folders The folders a site can set, in `folders` (the others are the same on every site):
 *   `files`, the PDFs, videos and zip files shown with the images in "Files", "public/files" (at /files/<name> on the site).
 * @property {string} testimonialsPath The address of the page that shows the testimonials, with a slash at both ends: "/testimonials/".
 * @property {string} contactAnchor The anchor on the contact page that the footer's address links to (a heading "Directions"
 *   is `directions`), without #: "directions".
 * @property {string} timeZone The site's own time zone (IANA, "Europe/Copenhagen"), when it is not the one of its locale's country:
 *   pages are scheduled and the editor shows its times in it, and the Worker checks npm for a new version of the CMS once a day at 03:00 in it (lib/cms-version.mjs, siteZone). '': the zone
 *   of the locale's country, else UTC.
 * @property {string[]} pinned Which of `folders.files`, `testimonialsPath` and `contactAnchor` the site set itself (written by
 *   defineSite, not by the site): a setting a site does not set is found in its content when it is built (lib/siteSettings.mjs).
 */

/** @type {Omit<SiteChoices, 'pinned'>} */
const CHOICES = {
  picture: null,
  booking: { path: '', thanks: [] },
  aboutPath: '',
  componentsPath: '',
  postEnd: '',
  titleEnd: '',
  samePictures: {},
  siteRedirects: { rules: 'public/_redirects', map: 'src/data/old-addresses.json' },
  logo: '/logo.svg',
  releasePosts: null,
  folders: { files: 'public/files' },
  testimonialsPath: '/testimonials/',
  contactAnchor: 'directions',
  timeZone: '',
};

const STANDARD = {
  wrangler: 'wrangler.jsonc',
  folders: {
    blog: 'src/content/blog',
    pages: 'src/content/pages',
    data: 'src/data',
    media: 'public/images/uploads',
    drafts: 'src/drafts',
  },
  redirects: 'src/data/redirects.json',
  blockSettings: 'src/data/block-settings.json',
  apps: { installed: 'src/data/apps.json', settings: 'src/data/apps', folder: 'src/apps' },
  blockTexts: 'src/data/blocks.json',
  theme: 'src/data/theme.json',
  icons: 'src/data/icons.json',
  motion: 'src/data/motion.json',
  side: 'src/data/side.json',
  themes: 'src/themes',
  csp: 'src/data/csp.json',
  colors: 'src/data/colors.json',
  reserved: ['/editor/', '/admin/', '/oauth/', '/images/', '/media/', '/new/', '/404/'],
  lists: { testimonials: 'testimonials', tags: 'tags', cookies: 'cookies' },
  cookieList: 'src/data/cookie-list',
  /** Where a button of the standard block "Buttons" can go besides a page: the booking sheet, the phone (their
   * addresses and texts: `buttons` in defaults/standard.ts and defaults/sitedata.ts), and a promotion on the page that a
   * button can open (`picked` in defaults/standard.ts, the choices `promotions` in defaults/rules.ts).
   * @type {ButtonTarget[]} */
  buttonTargets: [
    { value: 'booking', label: 'Book an appointment' },
    { value: 'phone', label: 'Call', note: 'With Call, the phone number is shown after the text.' },
    {
      value: 'promotion',
      label: 'Open promotion',
      note: "With Open promotion, the promotion's text is used.",
      pick: 'promotions',
      pickLabel: 'Promotion',
    },
  ],
  standardPages: 'src/data/standard-pages.json',
  fileRecords: 'src/data/files',
};

/** @typedef {SiteOwn & SiteChoices & typeof STANDARD} SiteConfig */

const PINNABLE = ['folders.files', 'testimonialsPath', 'contactAnchor'];

/** @param {SiteOwn['deploy']} deploy @param {SiteOwn['storage']} storage */
const deployProblems = (deploy, storage) => {
  if (!deploy)
    return storage.content === 'github'
      ? []
      : ["deploy is missing: name the host in src/site/config.ts, like deploy: { provider: 'cloudflare', pages: 'cached' }."];
  const problems = [];
  if (deploy.provider !== 'cloudflare') problems.push(`deploy.provider is "${deploy.provider}", and only "cloudflare" is built.`);
  if (deploy.pages !== undefined && deploy.pages !== 'cached')
    problems.push(`deploy.pages is "${deploy.pages}", and only "cached" is built.`);
  return problems;
};

/**
 * A site's settings: what it says of itself (`own`), with the standard ones for the rest. `folders` is merged key by key, so
 * `folders: { files: 'public/files' }` alone is valid. `pinned` lists the settings the site set itself.
 * @param {SiteOwn & Partial<Omit<SiteChoices, 'folders' | 'pinned'>> & { folders?: Partial<SiteChoices['folders']> }} own
 * @returns {SiteConfig}
 */
export const defineSite = (own) => {
  const problems = storageProblems(own.storage);
  if (problems.length) throw new Error(`The site's storage is wrong:\n${problems.join('\n')}`);
  const hosting = deployProblems(own.deploy, own.storage);
  if (hosting.length) throw new Error(`The site's host is wrong:\n${hosting.join('\n')}`);
  const folders = { ...STANDARD.folders, ...CHOICES.folders, ...own.folders };
  const pinned = PINNABLE.filter((name) => (name === 'folders.files' ? own.folders?.files : own[name]) !== undefined);
  const files = `/${folders.files.replace(/^public\//, '')}/`;
  const reserved = [...new Set([...STANDARD.reserved, files, '/filer/', '/files/', '/ny/'])];
  if (own.componentsPath) reserved.push(own.componentsPath);
  return { ...STANDARD, ...CHOICES, ...own, folders, reserved, pinned };
};
