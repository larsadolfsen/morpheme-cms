import { randomInt } from 'node:crypto';
import { parse } from 'yaml';
import { unescape } from '../blocks.mjs';
import { ITEM_LIST_BLOCKS, isItemList, toItemList } from '../itemList.mjs';

const BLOCK_DIV = /<div data-block="([a-z]+)"(?: data-props="([^"]*)")?\s*><\/div>/g;
const FRONT = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

const KNOWN = new Set([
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
]);

/** A short `@id` that is not in `taken`, like `b4m9x`. The ids it makes are added to `taken`.
 * @param {Set<string>} taken */
export function idMaker(taken) {
  return () => {
    let id;
    do {
      id = Array.from({ length: 5 }, (_, i) => ALPHABET[randomInt(i ? 36 : 26)]).join('');
    } while (taken.has(id));
    taken.add(id);
    return id;
  };
}

const present = (fields) => Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined && value !== ''));

/**
 * The documents of one Markdown file with front matter: its page or post, the block rows of its `data-block` divs, and the
 * media records of its images. Anything that can't move is in `problems` (nothing is saved then) or, when it only changes, in `notes`.
 *
 * @param {string} source the file
 * @param {{ kind: 'page' | 'post', slug: string, newId: () => string, media: Map<string, Record<string, any>> }} context
 *   slug: the file's path without `.md`; media: the media records made so far, by `contentUrl`, shared by all files of an import
 */
export function documentsFromMarkdown(source, { kind, slug, newId, media }) {
  const problems = [];
  const notes = [];
  const front = source.match(FRONT);
  const data = front ? (parse(front[1]) ?? {}) : {};
  const body = front ? front[2] : source;
  for (const key of Object.keys(data))
    if (!KNOWN.has(key)) problems.push(`${slug}: the front matter key "${key}" has no name in the data model`);

  const mediaRef = (contentUrl, use = {}) => {
    if (!media.has(contentUrl)) {
      media.set(contentUrl, {
        '@type': 'ImageObject',
        '@id': newId(),
        contentUrl,
        ...present({ description: use.description, decorative: use.decorative || undefined }),
      });
    }
    const record = media.get(contentUrl);
    const differs = present({
      description: use.description !== record.description ? use.description : undefined,
      caption: use.caption,
      focalPoint: use.focalPoint,
    });
    return { '@id': record['@id'], ...differs };
  };

  const withIds = (value) => {
    if (Array.isArray(value)) {
      return value.map((each) => {
        const filled = withIds(each);
        return filled && typeof filled === 'object' && !Array.isArray(filled) && !filled['@id'] ? { '@id': newId(), ...filled } : filled;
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

  const pageId = newId();
  const image = data.image ? mediaRef(data.image, { description: data.imageAlt, decorative: data.imageDecorative }) : undefined;
  const shareImage = data.shareImage ? mediaRef(data.shareImage) : undefined;
  const status = data.status === 'draft' ? 'Draft' : 'Published';
  const blocks = [];
  const text = body
    .replace(BLOCK_DIV, (html, type, json) => {
      const props = json ? JSON.parse(unescape(json)) : {};
      const list = isItemList(props) ? props : ITEM_LIST_BLOCKS.includes(type) ? toItemList(type, props) : null;
      if (!list) {
        problems.push(`${slug}: the "${type}" block has no data model form yet`);
        return html;
      }
      const id = newId();
      blocks.push({ ...withIds(list), '@id': id, creativeWorkStatus: status });
      return `::block{#${id}}`;
    })
    .trim();

  const keywords = [
    ...new Set([
      ...(data.categories ?? []),
      ...String(data.keywords ?? '')
        .split(',')
        .map((word) => word.trim()),
    ]),
  ].filter(Boolean);
  const unlisted = data.status === 'unlisted';
  const scheduled = data.status === 'scheduled' && data.publishAt ? String(data.publishAt) : undefined;
  if (data.template) notes.push(`${slug}: template "${data.template}" is not kept, the data model has no layout for it`);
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
  });
  return { documents: [page, ...blocks], problems, notes };
}
