import { createHash } from 'node:crypto';
import { parse } from 'yaml';
import { splitFrontmatter } from '../frontmatter.mjs';
import { statusOf, timeOf } from '../versions.mjs';
import { BUILD_YAML } from './markdownExport.mjs';
import { editorTextOf, PAGE_BLOCK, SECTION_LINE, sectionBlock, storedBlock } from './pageFileBlocks.mjs';

/** The line of a page file's front matter that holds its ID. */
export const ID_LINE = /(?<![^\n])id:[ \t]*(\S[^\r\n]*)/;

/** The `id` a page file holds, if any. @param {string} text @returns {string | undefined} */
export function writtenId(text) {
  const [, written] = splitFrontmatter(text).yaml.match(ID_LINE) ?? [];
  if (!written) return undefined;
  try {
    const id = parse(written, { schema: 'failsafe' });
    return typeof id === 'string' && id ? id : undefined;
  } catch {
    return undefined;
  }
}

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

const KINDS = { order: 'number', imageDecorative: 'boolean', noindex: 'boolean', nofollow: 'boolean', unlisted: 'boolean' };

/** What the site's build can't read in a page file, or nothing. @param {string} text @param {'page' | 'post'} kind */
export function buildProblem(text, kind) {
  const { id: _id, header: _header, categories: _categories, updated: _updated, date, ...fields } = parse(text.match(FRONT)[1], BUILD_YAML);
  if (!fields.title) return 'needs a name';
  if (kind === 'post' && Number.isNaN(new Date(date).getTime())) return 'is a post, so it needs a datePublished that is a date';
  if (fields.status !== statusOf(text) || fields.publishAt !== timeOf(text)) return 'has a status or a time only the build can read';
  if (Object.entries(fields).some(([key, value]) => typeof value !== (KINDS[key] ?? 'string'))) return 'has a field of the wrong kind';
  if (editorTextOf(text).match(SECTION_LINE)) return 'has a block in its text that no page shows';
  return undefined;
}

/** A short `@id` made from a key, like `b4m9x`, so the same key gives the same id on every import. An id that is in `taken` for
 * another key, or that `claimed` has, is made again from the key with a number added. The ids it makes are added to `taken`.
 * @param {Set<string>} taken @param {{ has(id: string): boolean }} [claimed] @returns {(key: string) => string} */
export function idMaker(taken, claimed = new Set()) {
  const made = new Map();
  return (key) => {
    if (made.has(key)) return made.get(key);
    let id;
    for (let tries = 0; !id || taken.has(id) || claimed.has(id); tries++) {
      const digest = createHash('sha256').update(`${key}#${tries}`).digest();
      id = Array.from({ length: 5 }, (_, i) => ALPHABET[digest[i] % (i ? 36 : 26)]).join('');
    }
    taken.add(id);
    made.set(key, id);
    return id;
  };
}

export const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
export const isReference = (value) => Object.keys(value).length === 1 && '@id' in value;

/** `value` with the ID `idFor` gives each object in an array for the one it has, or none. An `@id` outside an array points to a
 * document, and stays. */
export const withEntryIds = (value, idFor) => {
  if (isObject(value)) return Object.fromEntries(Object.entries(value).map(([key, each]) => [key, withEntryIds(each, idFor)]));
  if (!Array.isArray(value)) return value;
  return value.map((each) => {
    if (!isObject(each) || isReference(each)) return each;
    const { '@id': written, ...rest } = each;
    const id = idFor(written);
    if (id && written) return { ...withEntryIds(each, idFor), '@id': id };
    return { ...(id ? { '@id': id } : {}), ...withEntryIds(rest, idFor) };
  });
};

/** A text without the blank lines before it and the white space after it. @param {string} text */
export const withoutBlankEnds = (text) => text.replace(/^\s*\n/, '').trimEnd();

const present = (fields) => Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined && value !== ''));

/**
 * The documents of one Markdown file with front matter: its page or post, the block rows of its `:::block{#id}` sections
 * and `data-block` divs, and the media records of its images. Anything that can't move is in `problems` (nothing is saved then) or, when it only changes, in `notes`.
 * A block with no data model form stays as its `data-block` div in `text`; such a problem doesn't make the file `broken`.
 * `lost` lists what would not come back if the page were written back as Markdown (a template, categories or keywords that merge, an image's caption).
 *
 * @param {string} source the file
 * @param {{ kind: 'page' | 'post', slug: string, newId: (key: string) => string, media: Map<string, Record<string, any>>, owns?: (id: string) => boolean, pageId?: string }} context
 *   slug: the file's path without `.md`; media: the media records made so far, by `contentUrl`, shared by all files of an import;
 *   owns: whether an ID the file holds is this page's to use, else it gets one from `newId`; pageId: the page's ID, when it's known
 */
export function documentsFromMarkdown(source, { kind, slug, newId, media, owns = () => true, pageId }) {
  const problems = [];
  const unmodelled = [];
  const notes = [];
  const lost = [];
  const front = source.match(FRONT);
  const data = front ? (parse(front[1]) ?? {}) : {};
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
      decorative: use.decorative !== record.decorative ? use.decorative : undefined,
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
        if (key === 'item' && each?.['@type'] === 'ImageObject' && each.contentUrl) {
          const { contentUrl, description, decorative, ...own } = each;
          return [key, { ...own, ...mediaRef(contentUrl, { description, decorative }) }];
        }
        return [key, withIds(each)];
      }),
    );
  };

  const written = writtenId(source);
  const id = pageId ?? (written && owns(written) ? written : newId(`${kind}:${slug}`));
  const used = new Set([id]);
  const image = data.image ? mediaRef(data.image, { description: data.imageAlt, decorative: data.imageDecorative }) : undefined;
  const shareImage = data.shareImage ? mediaRef(data.shareImage) : undefined;
  const status = data.status === 'draft' ? 'Draft' : 'Published';
  const blocks = [];
  const text = body.replace(PAGE_BLOCK, (source, writtenBlock, section, type, json) => {
    let block;
    try {
      block = writtenBlock ? sectionBlock(section) : storedBlock(type, json);
    } catch {
      problems.push(
        writtenBlock
          ? `${slug}: the block ${writtenBlock} is not a JSON object`
          : `${slug}: the "${type}" block has data-props that are not valid JSON`,
      );
      return source;
    }
    if (!block) {
      unmodelled.push(`${slug}: the "${type}" block has no data model form yet`);
      return source;
    }
    const key = `${kind}:${slug}:block:${blocks.length + 1}`;
    const isCopy = writtenBlock && (used.has(writtenBlock) || !owns(writtenBlock));
    owner = writtenBlock && !isCopy ? writtenBlock : newId(key);
    used.add(owner);
    count = 0;
    blocks.push({ ...withIds(isCopy ? withEntryIds(block, () => undefined) : block), '@id': owner, creativeWorkStatus: status });
    return `::block{#${owner}}`;
  });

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
  const fields = {
    '@type': kind === 'post' ? 'BlogPosting' : 'WebPage',
    '@id': id,
    url: kind === 'post' ? `/${slug}/` : (data.path ?? `/${slug}/`),
    name: data.title,
    description: data.description,
    text: withoutBlankEnds(text) || undefined,
    creativeWorkStatus: status,
    datePublished: data.date ? String(data.date) : scheduled,
    keywords: keywords.length ? keywords : undefined,
    focusKeyword: data.keyword,
    position: data.order ?? undefined,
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
  };
  return {
    documents: [present(fields), ...blocks],
    fields: Object.keys(fields),
    problems: [...problems, ...unmodelled],
    broken: problems.length > 0,
    notes,
    lost,
  };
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
