import { createHash } from 'node:crypto';
import { parse } from 'yaml';
import { appBlock, BLOCK_NAME, cookieListElement, siteTitleElement, unescape } from '../blocks.mjs';
import { ITEM_LIST_BLOCKS, isItemList, toItemList } from '../itemList.mjs';
import { SAFE_ID } from './pagePaths.mjs';

const BLOCK_DIV = new RegExp(`<div data-block="(${BLOCK_NAME})"(?: data-props="([^"]*)")?\\s*></div>`, 'g');
const FRONT = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

const KNOWN = new Set([
  'id',
  'title',
  'path',
  'description',
  'categories',
  'keywords',
  'keyword',
  'order',
  'status',
  'publishAt',
  'date',
  'updated',
  'image',
  'imageAlt',
  'imageDecorative',
  'seoTitle',
  'seoDescription',
  'shareImage',
  'shareTitle',
  'shareDescription',
  'canonical',
  'noindex',
  'nofollow',
  'unlisted',
  'template',
  'review',
  'header',
]);

/** A short `@id` made from a key, like `b4m9x`, so the same key gives the same id on every import. An id that is in `taken` for
 * another key is made again from the key with a number added. The ids it makes are added to `taken`. `claim` takes an id a file
 * has written, unless it is taken.
 * @param {Set<string>} taken @returns {((key: string) => string) & { claim: (id: string) => boolean }} */
export function idMaker(taken) {
  const made = new Map();
  const make = (key) => {
    if (made.has(key)) return made.get(key);
    let id;
    for (let tries = 0; !id || taken.has(id); tries++) {
      const digest = createHash('sha256').update(`${key}#${tries}`).digest();
      id = Array.from({ length: 5 }, (_, i) => ALPHABET[digest[i] % (i ? 36 : 26)]).join('');
    }
    taken.add(id);
    made.set(key, id);
    return id;
  };
  make.claim = (id) => !taken.has(id) && !!taken.add(id);
  return make;
}

const frontData = (front) => (front ? (parse(front[1]) ?? {}) : {});

const propsIn = (json) => {
  try {
    return json ? JSON.parse(unescape(json)) : {};
  } catch {
    return null;
  }
};

const writtenIn = (body) => [...body.matchAll(BLOCK_DIV)].map((match) => propsIn(match[2])?.['@id']);

/** The `@id`s a page file has written: its page's `id`, then each block's `@id`. @param {string} source */
export function writtenIds(source) {
  const front = source.match(FRONT);
  const { id } = frontData(front);
  return { page: id === undefined ? undefined : String(id), blocks: writtenIn(front ? front[2] : source).filter(Boolean) };
}

/**
 * Page files in the order they claim the ids written in them, so of two files with one id the same one keeps it every time: a
 * file whose name gives its `id` first, then by path.
 *
 * @template {{ path: string, kind: 'page' | 'post', slug: string, ids: ReturnType<typeof writtenIds> }} T
 * @param {T[]} files
 * @returns {T[]}
 */
export function inOwnerOrder(files) {
  const named = ({ kind, slug, ids }) => ids.page === idMaker(new Set())(`${kind}:${slug}`);
  return [...files].sort((a, b) => named(b) - named(a) || (a.path < b.path ? -1 : 1));
}

const present = (fields) => Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined && value !== ''));

/**
 * The documents of one Markdown file with front matter: its page or post, the block rows of its `data-block` divs, and the
 * media records of its images. Anything that can't move is in `problems` (nothing is saved then) or, when it only changes, in `notes`.
 * A block with no data model form stays as its `data-block` div in `text`; such a problem doesn't make the file `broken`.
 * `lost` lists what would not come back if the page were written back as Markdown (a template, categories or keywords that merge, an image's caption).
 *
 * @param {string} source the file
 * @param {{ kind: 'page' | 'post', slug: string, newId: (key: string) => string, media: Map<string, Record<string, any>> }} context
 *   slug: the file's path without `.md`; media: the media records made so far, by `contentUrl`, shared by all files of an import
 */
export function documentsFromMarkdown(source, { kind, slug, newId, media }) {
  const problems = [];
  const unmodelled = [];
  const notes = [];
  const lost = [];
  const front = source.match(FRONT);
  const data = frontData(front);
  const body = front ? front[2] : source;
  for (const key of Object.keys(data))
    if (!KNOWN.has(key)) problems.push(`${slug}: the front matter key "${key}" has no name in the data model`);

  const mediaRef = (contentUrl, use = {}) => {
    if (!media.has(contentUrl)) {
      media.set(contentUrl, {
        '@type': 'ImageObject',
        '@id': newId(`media:${contentUrl}`),
        contentUrl,
        ...present({ description: use.description, decorative: use.decorative || undefined }),
      });
    }
    const record = media.get(contentUrl);
    if (use.caption !== undefined || use.focalPoint !== undefined)
      lost.push(`${slug}: an image in a block has a caption or a focal point, and the editor's block has no field for either`);
    const differs = present({
      description: use.description !== record.description ? use.description : undefined,
      caption: use.caption,
      focalPoint: use.focalPoint,
    });
    return { '@id': record['@id'], ...differs };
  };

  let owner = '';
  let count = 0;
  const withIds = (value) => {
    if (Array.isArray(value)) {
      return value.map((each) => {
        const filled = withIds(each);
        return filled && typeof filled === 'object' && !Array.isArray(filled) && !filled['@id']
          ? { '@id': newId(`${owner}:${(count += 1)}`), ...filled }
          : filled;
      });
    }
    if (value === null || typeof value !== 'object') return value;
    return Object.fromEntries(
      Object.entries(value).map(([key, each]) => {
        if (key === 'image' && typeof each === 'string') return [key, mediaRef(each)];
        if (key === 'image' && each?.['@type'] === 'ImageObject' && each.contentUrl) {
          const { '@type': _type, contentUrl, ...use } = each;
          return [key, mediaRef(contentUrl, use)];
        }
        return [key, withIds(each)];
      }),
    );
  };

  const claim = (written) => {
    if (written === undefined) return undefined;
    const id = String(written);
    if (!SAFE_ID.test(id)) problems.push(`${slug}: "${id}" can't be an id`);
    return newId.claim?.(id) ? id : undefined;
  };
  const pageClaim = claim(data.id);
  const blockClaims = writtenIn(body).map(claim);
  const pageId = pageClaim ?? newId(`${kind}:${slug}`);
  let place = 0;
  const image = data.image ? mediaRef(data.image, { description: data.imageAlt, decorative: data.imageDecorative }) : undefined;
  const shareImage = data.shareImage ? mediaRef(data.shareImage) : undefined;
  const status = data.status === 'draft' ? 'Draft' : 'Published';
  const blocks = [];
  const text = body
    .replace(BLOCK_DIV, (html, type, json) => {
      const written = blockClaims[place++];
      const parsed = propsIn(json);
      if (!parsed) {
        problems.push(`${slug}: the "${type}" block has data-props that are not valid JSON`);
        return html;
      }
      const { '@id': _id, ...props } = parsed;
      const list = type.includes('/')
        ? appBlock(type, props)
        : type === 'search' && props['@type'] === 'SearchAction'
          ? props
          : type === 'sitetitle'
            ? siteTitleElement(props)
            : type === 'cookies' && !Object.keys(props).length
              ? cookieListElement()
              : isItemList(props)
                ? props
                : ITEM_LIST_BLOCKS.includes(type)
                  ? toItemList(type, props)
                  : null;
      if (!list) {
        unmodelled.push(`${slug}: the "${type}" block has no data model form yet`);
        return html;
      }
      const id = written ?? newId(`${kind}:${slug}:block:${blocks.length + 1}`);
      owner = id;
      count = 0;
      blocks.push({ ...withIds(list), '@id': id, creativeWorkStatus: status });
      return `::block{#${id}}`;
    })
    .trim();

  const keywords = [
    ...new Set([
      ...[].concat(data.categories ?? []),
      ...String(data.keywords ?? '')
        .split(',')
        .map((word) => word.trim()),
    ]),
  ].filter(Boolean);
  const unlisted = data.status === 'unlisted';
  const scheduled = data.status === 'scheduled' && data.publishAt ? String(data.publishAt) : undefined;
  if (data.template) {
    notes.push(`${slug}: template "${data.template}" is not kept, the data model has no layout for it`);
    lost.push(`${slug}: the template "${data.template}" has no place in the data model`);
  }
  if (kind === 'page' && data.categories) lost.push(`${slug}: a page's "categories" would be written back as "keywords"`);
  if (kind === 'post' && data.keywords) lost.push(`${slug}: a post's "keywords" would be written back as "categories"`);
  if (data.categories && data.keywords) lost.push(`${slug}: "categories" and "keywords" are one list in the data model`);
  if (data.updated) notes.push(`${slug}: "updated" is replaced by the time of the import`);
  const page = present({
    '@type': kind === 'post' ? 'BlogPosting' : 'WebPage',
    '@id': pageId,
    url: kind === 'post' ? `/${slug}/` : (data.path ?? `/${slug}/`),
    name: data.title,
    description: data.description,
    text: text || undefined,
    creativeWorkStatus: status,
    datePublished: data.date ? String(data.date) : scheduled,
    keywords: keywords.length ? keywords : undefined,
    focusKeyword: data.keyword,
    position: data.order || undefined,
    image,
    shareImage,
    seoTitle: data.seoTitle,
    seoDescription: data.seoDescription,
    shareTitle: data.shareTitle,
    shareDescription: data.shareDescription,
    canonicalUrl: data.canonical,
    noindex: data.noindex === true || data.noindex === 'true' || (unlisted && kind === 'page') || undefined,
    nofollow: data.nofollow === true || data.nofollow === 'true' || undefined,
    unlisted: data.unlisted === true || data.unlisted === 'true' || (unlisted && kind === 'post') || undefined,
    review: data.review ? { '@type': 'Review', reviewBody: data.review } : undefined,
    header: data.header ? { '@id': String(data.header) } : undefined,
  });
  return { documents: [page, ...blocks], problems: [...problems, ...unmodelled], broken: problems.length > 0, notes, lost };
}

/**
 * The blocks of a Markdown text on its own, and the text that places them.
 *
 * @param {string} source
 * @param {{ slug: string, newId: (key: string) => string, media: Map<string, Record<string, any>> }} context
 */
export function blocksFromMarkdown(source, context) {
  const {
    documents: [page, ...blocks],
    problems,
    lost,
  } = documentsFromMarkdown(`---\n\n---\n${source}`, { kind: 'page', ...context });
  return { text: page.text ?? '', blocks, problems, lost };
}
