import type { RepoFile } from '../src/editor/data/save/github';
import type { NavItem } from '../site/header.mjs';
import type { Option, TestimonialRow } from '../src/editor/blocks/fields/context';
import type { PageState } from '../src/editor/components/PageState';
import type { Status } from '../src/editor/shell/FormFrame';
import { blocksIn } from '../lib/blocks.mjs';
import { inPreview } from '../lib/previewAddress.mjs';
import { readFields, splitFrontmatter } from '../lib/frontmatter.mjs';
import { siteText } from '../src/i18n';
import { promotionTags, recordUse, tagUses, taggedWith } from '../src/editor/data/files/tagUses.mjs';
import type { TagFolders } from '../src/editor/data/files/tagUses.mjs';
import { byText, fixedName, slugOf, type Collection, type Relation } from '../src/schema';
import { collections } from '@site/collections';
import { config } from '@site/config';
import { differentPages, standardPages, standardPaths } from '@site/standardPages';
import { twiceIn, upgradeSocial } from '../site/social.mjs';
import { settings } from '../site/settings';

const fm = (file: RepoFile) => readFields(splitFrontmatter(file.text).yaml);
const pagePath = (f: RepoFile) => String(fm(f).path ?? `/${slugOf(f.path, config.folders.pages)}/`);
const isPage = (f: RepoFile) => f.path.startsWith(`${config.folders.pages}/`) && f.path.endsWith('.md');
const standardOf = (files: { path: string; text: string }[]) => standardPaths(files.find((f) => f.path === config.standardPages)?.text);
const standardFile = (files: RepoFile[], key: string) => {
  const path = standardOf(files)[key];
  return path ? files.find((f) => isPage(f) && pagePath(f) === path) : undefined;
};
const shownAt = (path: string, files: { path: string; text: string }[]) => {
  const paths = standardOf(files);
  return standardPages.find((p) => p.at && paths[p.key] === path)?.at ?? path;
};
const json = (file: RepoFile) => JSON.parse(file.text) as Record<string, unknown>;
const byLabel = (a: Option, b: Option) => byText(a.label, b.label);
const stateOf = (f: RepoFile): PageState => {
  const s = fm(f).status;
  return s === 'draft' || s === 'scheduled' ? s : 'published';
};
const menuAddresses = (items: NavItem[]): string[] =>
  items.flatMap((item) => [(item.url ?? '').replace(/#.*/, ''), ...menuAddresses(item.hasPart ?? [])]);

export function relationsOf(files: RepoFile[], mainMenu: NavItem[] = []): Record<Relation, Option[]> {
  const inFolder = (folder: string, ext: string) => files.filter((f) => f.path.startsWith(`${folder}/`) && f.path.endsWith(ext));
  const menu = new Set(menuAddresses(mainMenu));
  const page = (f: RepoFile): Option => ({
    value: pagePath(f),
    label: String(fm(f).title),
    state: stateOf(f),
    inMenu: menu.has(pagePath(f)) || menu.has(shownAt(pagePath(f), files)),
  });
  return {
    pages: inFolder(config.folders.pages, '.md').map(page).sort(byLabel),
    standardPages: inFolder(config.folders.pages, '.md')
      .filter((f) => !['draft', 'scheduled'].includes(String(fm(f).status ?? '')) && !inPreview(pagePath(f)))
      .map(page)
      .sort(byLabel),
    fixed: [
      { value: '/', label: siteText('Home page'), inMenu: menu.has('/') },
      {
        value: '/blog/',
        label: String((standardFile(files, 'blog') && fm(standardFile(files, 'blog')!).title) || siteText('Blog')),
        inMenu: menu.has('/blog/'),
      },
    ],
    blog: inFolder(config.folders.blog, '.md')
      .map((f) => ({
        value: slugOf(f.path, config.folders.blog),
        label: String(fm(f).title),
        state: stateOf(f),
        date: String(fm(f).date ?? ''),
      }))
      .sort(byLabel),
    categories: inFolder('src/data/categories', '.json')
      .map((f) => ({ value: slugOf(f.path, 'src/data/categories'), label: String(json(f).name) }))
      .sort(byLabel),
    testimonials: inFolder('src/data/testimonials', '.json')
      .map((f) => ({ value: slugOf(f.path, 'src/data/testimonials'), label: String(json(f).name) }))
      .sort(byLabel),
    files: inFolder(settings.filesFolder, '.pdf')
      .map((f) => ({ value: f.path.replace(/^public/, ''), label: f.path.split('/').pop()! }))
      .sort(byLabel),
  };
}

const frontPage = (files: RepoFile[]) => ({
  to: standardFile(files, 'front')?.path ?? config.standardPages,
  text: siteText('Edit the home page'),
});

export function keptBy(path: string, data: Record<string, unknown>, files: RepoFile[]): Status {
  if (path !== config.standardPages) return null;
  const chosen = standardPages.map((p) => ({ ...p, path: String(data[p.key] ?? '') })).filter((p) => p.path);
  if (!differentPages(Object.fromEntries(chosen.map((p) => [p.key, p.path]))))
    return { text: siteText('The default pages must be different pages.'), error: true };
  for (const p of chosen) {
    const page = files.find((f) => isPage(f) && pagePath(f) === p.path);
    if (!p.needs || !page || blocksIn(page.text).some((b: { type: string }) => b.type === p.needs!.type)) continue;
    return {
      text: siteText('The page "{page}" does not have the block {block}, which {what} must have. Put it in on the page first.', {
        page: String(fm(page).title),
        block: siteText(p.needs.label),
        what: siteText(p.the).toLowerCase(),
      }),
      error: true,
      edit: { to: page.path, text: siteText('Edit the page') },
    };
  }
  return null;
}

export function siteProblems(files: { path: string; text: string }[]): string[] {
  const problems: string[] = [];
  if (files.some((f) => f.path === config.standardPages)) {
    for (const p of standardPages) {
      const page = standardFile(files as RepoFile[], p.key);
      if (!page || ['draft', 'scheduled'].includes(String(fm(page).status ?? '')))
        problems.push(`${config.standardPages}: ${siteText('{page} must be a published page.', { page: siteText(p.the) })}`);
    }
    if (!differentPages(standardOf(files)))
      problems.push(`${config.standardPages}: ${siteText('The default pages must be different pages.')}`);
  }
  const social = files.find((f) => f.path === 'src/data/social.json');
  if (social) {
    try {
      const profiles = upgradeSocial(JSON.parse(social.text) as Record<string, unknown>).profiles;
      for (const url of twiceIn(Array.isArray(profiles) ? profiles : []))
        problems.push(`${social.path}: ${siteText('The URL {url} is in the list of profiles more than once.', { url })}`);
    } catch {}
  }
  return problems;
}

const TAG_FOLDERS: TagFolders = {
  blog: config.folders.blog,
  pages: config.folders.pages,
  testimonials: 'src/data/testimonials',
  popups: 'src/data/popups',
  fileRecords: config.fileRecords,
};

export function usedBy(collection: Collection, file: RepoFile, files: RepoFile[]): Status {
  if (collection.kind === 'files') return null;
  const slug = slugOf(file.path, collection.folder);
  if (collection.id === 'pages') {
    const used = standardPages.find((p) => standardFile(files, p.key)?.path === file.path);
    if (used)
      return {
        text: siteText('{page} is a default page, so it cannot be deleted. Select another page under "Default pages" first.', {
          page: siteText(used.the),
        }),
        error: true,
        edit: { to: config.standardPages, text: siteText('Edit the default pages') },
      };
  }
  const home = standardFile(files, 'front');
  const front = Object.fromEntries(
    (home ? (blocksIn(home.text) as { type: string; props: Record<string, unknown> }[]) : []).map((b) => [b.type, b.props]),
  );
  if (collection.id === 'tags') {
    const { posts, pages, testimonials: quotes, records } = taggedWith(files, slug, TAG_FOLDERS);
    if (posts.length)
      return {
        text:
          posts.length === 1
            ? siteText('The tag is used on a blog post. Remove it from the post first.')
            : siteText('The tag is used on {count} blog posts. Remove it from them first.', { count: posts.length }),
        error: true,
      };
    if (pages.length)
      return {
        text:
          pages.length === 1
            ? siteText('The tag is used on a page. Remove it from the page first.')
            : siteText('The tag is used on {count} pages. Remove it from them first.', { count: pages.length }),
        error: true,
        ...(pages.length === 1 ? { edit: { to: pages[0].path, text: siteText('Edit the page') } } : {}),
      };
    if (quotes.length)
      return {
        text:
          quotes.length === 1
            ? siteText('The tag is used on a testimonial. Remove it from the testimonial first.')
            : siteText('The tag is used on {count} testimonials. Remove it from them first.', { count: quotes.length }),
        error: true,
      };
    if (records.length)
      return {
        text:
          records.length === 1
            ? siteText('The tag is used on a file. Remove it from the file first.')
            : siteText('The tag is used on {count} files. Remove it from them first.', { count: records.length }),
        error: true,
        ...(records.length === 1 ? { edit: { to: recordUse(records[0], config.fileRecords)!.path, text: siteText('Open the file') } } : {}),
      };
    const promotion = files.find(
      (f) => f.path.startsWith('src/data/popups/') && f.path.endsWith('.json') && promotionTags(json(f)).includes(slug),
    );
    if (promotion) {
      const d = json(promotion);
      return {
        text: siteText('The tag is used in the promotion "{name}". Remove it from the promotion first.', {
          name: String(d.heading ?? d.name ?? ''),
        }),
        error: true,
        edit: { to: promotion.path, text: siteText('Edit the promotion') },
      };
    }
    const fp = front.posts as Record<string, unknown> | undefined;
    if ((fp?.categories as string[] | undefined)?.includes(slug) || fp?.link === slug)
      return {
        text: siteText('The tag selects the posts on the home page under "From the blog". Select another one first.'),
        error: true,
        edit: frontPage(files),
      };
  }
  if (collection.id === 'blog' && ((front.posts as Record<string, unknown>)?.picked as string[])?.includes(slug))
    return {
      text: siteText('The post is selected for the home page under "From the blog". Select another one first.'),
      error: true,
      edit: frontPage(files),
    };
  if (collection.id === 'blog') {
    const page = files.find(
      (f) =>
        f.path.startsWith(`${config.folders.pages}/`) && f.text.includes('data-block="posts"') && f.text.includes(`&quot;${slug}&quot;`),
    );
    if (page)
      return {
        text: siteText('The post is selected in a block of blog posts on the page "{page}". Select another one first.', {
          page: String(fm(page).title),
        }),
        error: true,
        edit: { to: page.path, text: siteText('Edit the page') },
      };
  }
  if (collection.id === 'tags') {
    const use = usesOf(collection, files)(file)[0];
    if (use) {
      const post = use.path.startsWith(`${config.folders.blog}/`);
      return {
        text: siteText(
          post
            ? 'The tag is selected in a block in the blog post "{page}". Select another one first.'
            : 'The tag is selected in a block on the page "{page}". Select another one first.',
          { page: use.name },
        ),
        error: true,
        edit: { to: use.path, text: siteText(post ? 'Edit the post' : 'Edit the page') },
      };
    }
  }
  return null;
}

function nameOf(file: RepoFile): string {
  for (const c of collections)
    if (c.kind === 'files') {
      const own = c.files.find((f) => f.file === file.path);
      if (own) return fixedName({ ...own, label: siteText(own.label) }, file.text);
    } else if (c.kind === 'folder' && file.path.startsWith(`${c.folder}/`) && file.path.endsWith('.json'))
      return c.summary(json(file)) || siteText(c.label);
  return String(fm(file).title ?? file.path);
}

export type Use = { path: string; name: string };

export function usesOf(collection: Collection, files: RepoFile[]): (file: RepoFile) => Use[] {
  if (collection.kind === 'files' || collection.id !== 'tags') return () => [];
  const uses = tagUses(files, TAG_FOLDERS);
  return (file) =>
    [...(uses.get(slugOf(file.path, collection.folder))?.values() ?? [])]
      .map((f) => recordUse(f, config.fileRecords) ?? { path: f.path, name: nameOf(f) })
      .sort((a, b) => byText(a.name, b.name));
}

export function countsOf(collection: Collection, files: RepoFile[]): (file: RepoFile) => number | null {
  if (collection.kind === 'files' || collection.id !== 'tags') return () => null;
  const uses = tagUses(files, TAG_FOLDERS);
  return (file) => uses.get(slugOf(file.path, collection.folder))?.size ?? 0;
}

export const testimonialsOf = (files: RepoFile[]) =>
  files
    .filter((f) => f.path.startsWith('src/data/testimonials/') && f.path.endsWith('.json'))
    .map((f) => ({ ...(json(f) as TestimonialRow & { order?: number }), slug: slugOf(f.path, 'src/data/testimonials') }))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

export function whatIsAt(address: string, relations: Record<Relation, Option[]>): string {
  const base = address.split('#')[0];
  if (base === '/') return siteText('the home page');
  if (base === '/blog/') return siteText('the blog');
  const page = [...relations.fixed, ...relations.pages].find((o) => o.value === base);
  if (page) return siteText('the page "{name}" ({address})', { name: page.label, address });
  const post = relations.blog.find((o) => `/${o.value}/` === base);
  if (post) return siteText('the blog post "{name}" ({address})', { name: post.label, address });
  const tag = relations.categories.find((o) => `/blog/tags/${o.value}/` === base);
  if (tag) return siteText('the tag "{name}" on the blog ({address})', { name: tag.label, address });
  if (base.startsWith(config.folders.media.replace(/^public/, '') + '/'))
    return siteText('the image {name}', { name: base.split('/').pop()! });
  return address;
}
