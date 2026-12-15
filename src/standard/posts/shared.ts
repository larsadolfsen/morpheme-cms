import { siteT, t } from '../../i18n';
import { defineShared, fill } from '../../shared';

export default defineShared({
  fields: [
    { name: 'all', label: t.blocks.posts.allLink, type: 'string', required: true, max: 30 },
    { name: 'allAbout', label: t.blocks.posts.allAboutLink, type: 'string', required: true, max: 40, hint: t.blocks.posts.allAboutHint },
  ],
  values: { all: siteT.blocks.posts.allText, allAbout: siteT.blocks.posts.allAboutText },
});

export const allPostsText = (texts: Record<string, string>, tag?: string): string =>
  tag ? fill(texts.allAbout, { tag: tag.toLowerCase() }) : texts.all;

export const postCount = (count: unknown) => Math.min(6, Math.max(3, Number(count) || 3));
