import type { BlockData } from '../../blocks';
import { siteT, t } from '../../i18n';
import { defineShared, fill, sharedIn } from '../../shared';
import type { PostChoice } from '../site';

const shared = defineShared({
  fields: [
    { name: 'all', label: t.blocks.posts.allLink, type: 'string', required: true, max: 30 },
    { name: 'allAbout', label: t.blocks.posts.allAboutLink, type: 'string', required: true, max: 40, hint: t.blocks.posts.allAboutHint },
  ],
  values: { all: siteT.blocks.posts.allText, allAbout: siteT.blocks.posts.allAboutText },
});

export default shared;

export const allPostsText = (texts: Record<string, string>, tag?: string): string =>
  tag ? fill(texts.allAbout, { tag: tag.toLowerCase() }) : texts.all;

export const postCount = (count: unknown) => Math.min(6, Math.max(3, Number(count) || 3));

export function postsOf(choice: PostChoice, data: BlockData) {
  const { show = 'categories', categories = [], order = 'newest', picked = [] } = choice;
  const pool = data.site.posts.filter((p) => !categories.length || p.categories.some((c) => categories.includes(c)));
  if (show === 'all') return { posts: pool, note: '', all: '' };
  const n = postCount(choice.count);
  const posts =
    show === 'picked'
      ? picked.map((slug) => data.site.posts.find((p) => p.slug === slug)).filter((p) => p !== undefined)
      : pool.slice(0, n);
  const random = show !== 'picked' && order === 'random' && pool.length > n;
  const slug = choice.link || (show !== 'picked' && categories.length === 1 ? categories[0] : null);
  const tag = slug && !data.site.tagsOffBlog.includes(slug) ? data.relations.categories?.find((o) => o.value === slug)?.label : undefined;
  return {
    posts,
    note: random ? siteT.blocks.posts.randomNote(n, pool.length) : '',
    all: allPostsText(sharedIn(data.site, 'posts', shared.values), tag),
  };
}
