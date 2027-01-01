import { t } from '../../../i18n';
import { isVague, vagueLinks } from '../lists/vagueLink';
import { images, altUseOk, outsideCode, paragraphs, plain, LABEL, DEST } from './seoImages';
import { readFields, splitFrontmatter } from '../../../../lib/frontmatter.mjs';
import { searchedAs } from '../lists/googleResult.mjs';

export type SeoInput = {
  post: boolean;
  title: string;
  body: string;
  seoTitle?: string;
  seoDescription?: string;
  description?: string;
  descriptionFrom?: string;
  h1?: string;
  keyword?: string;
  noindex?: boolean;
  canonical?: string;
  image?: string;
  imageAlt?: string;
  imageDecorative?: boolean;
  relations?: { pages?: { value: string }[]; fixed?: { value: string }[]; blog?: { value: string }[] };
};

export type SeoCheck = { ok: boolean; text: string; fix?: string };

export function seoInputOf(values: Record<string, unknown>, body: string, post: boolean, relations: SeoInput['relations']): SeoInput {
  const text = (name: string) => String(values[name] ?? '');
  return {
    post,
    body,
    title: text('title'),
    seoTitle: text('seoTitle'),
    seoDescription: text('seoDescription'),
    description: text('description'),
    keyword: text('keyword'),
    noindex: values.noindex === true,
    canonical: text('canonical'),
    image: text('image'),
    imageAlt: text('imageAlt'),
    imageDecorative: values.imageDecorative === true,
    relations,
  };
}

export function fileRating(text: string, post: boolean, relations: SeoInput['relations']): SeoCheck[] {
  const { yaml, body } = splitFrontmatter(text);
  return seoRating(seoInputOf(readFields(yaml), body, post, relations));
}

export const SEO_FIELDS = ['seoTitle', 'seoDescription', 'keyword', 'keywords', 'canonical', 'noindex', 'nofollow'];

export const SHARE_FIELDS = ['shareImage', 'shareTitle', 'shareDescription'];

export type ShareInput = {
  title: string;
  front?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  shareTitle?: string;
  shareDescription?: string;
  shareImage?: string;
  description?: string;
  image?: string;
  site: { name: string; description: string; image: string };
};

export const sharedAs = (input: ShareInput) => {
  const searched = searchedAs(input);
  return {
    title: input.shareTitle?.trim() || searched.title,
    description: input.shareDescription?.trim() || searched.description,
    image: input.shareImage || input.image || input.site.image,
  };
};

export const firstImage = (body: string): string | undefined =>
  body.replace(/^<div data-block=.*$/gm, '').match(/!\[[^\]]*\]\(([^)\s]+)\)/)?.[1];

export const TITLE_MAX = 60;
export const DESCRIPTION_MIN = 120;
export const DESCRIPTION_MAX = 160;

const H1 = /^ {0,3}#(?!#)[ \t]+\S/;
const HEADING = /^ {0,3}#{1,6}([ \t]|$)/;
export function h1s(body: string): { text: string; at: number }[] {
  return outsideCode(body)
    .filter(({ line }) => H1.test(line))
    .map(({ line, at }) => ({ text: plain(line.replace(/^ {0,3}#[ \t]+/, '').replace(/[ \t]+#+[ \t]*$/, '')), at }));
}

export function h1First(body: string): boolean {
  const first = body.split(/\r?\n/).find((line) => line.trim());
  return !!first && H1.test(first);
}

export function firstParagraph(body: string): string {
  const lines = outsideCode(body);
  const text = (line: string) =>
    line.trim() &&
    !HEADING.test(line) &&
    !/^\s*</.test(line) &&
    !/^\s*!\[[^\]]*\]\([^)]*\)\s*$/.test(line) &&
    !/^ {0,3}([-*_])( *\1){2,} *$/.test(line);
  const start = lines.findIndex(({ line }) => text(line));
  if (start < 0) return '';
  const paragraph: string[] = [];
  for (let i = start; i < lines.length && lines[i].line.trim() && (i === start || lines[i].at === lines[i - 1].at + 1); i++)
    paragraph.push(lines[i].line);
  return plain(paragraph.join(' '));
}

export const lengthOf = (text: string) => [...text.trim()].length;

export const hasWord = (text: string, word: string) =>
  !!word.trim() && plain(text).toLocaleLowerCase().includes(word.trim().replace(/\s+/g, ' ').toLocaleLowerCase());

const LINK = new RegExp(String.raw`(?<![\\!])\[${LABEL}\]${DEST}`, 'g');
const A = /(?<!\\)<a\b[^>]*>([\s\S]*?)<\/a\s*>/gi;

export function links(body: string): string[] {
  return paragraphs(body).flatMap((p) => [...[...p.matchAll(LINK)].map((m) => plain(m[1])), ...[...p.matchAll(A)].map((m) => plain(m[1]))]);
}

export const vague = (text: string) => isVague(text, vagueLinks);

const pathOf = (address: string) => {
  const path = address.trim().replace(/[?#].*$/, '');
  return path ? `/${path}/`.replace(/\/{2,}/g, '/') : '';
};

export function canonicalFound(canonical: string, relations: SeoInput['relations']): boolean | null {
  const path = pathOf(canonical);
  if (!path || !relations || /^([a-z][a-z\d+.-]*:|\/\/)/i.test(canonical.trim())) return null;
  return [...(relations.pages ?? []), ...(relations.fixed ?? []), ...(relations.blog ?? [])].some((o) => pathOf(o.value) === path);
}

export function seoRating(input: SeoInput): SeoCheck[] {
  const r = t.forms.seoRating;
  const { post } = input;
  const checks: SeoCheck[] = [];
  if (input.noindex) checks.push({ ok: false, text: r.noindex(post), fix: r.fixNoindex(post) });
  const canonical = canonicalFound(input.canonical ?? '', input.relations);
  if (canonical === false) checks.push({ ok: false, text: r.noCanonical, fix: r.fixCanonical });
  const ownH1 = input.h1 !== undefined;
  const headings = post || ownH1 ? [] : h1s(input.body);
  if (!post && !ownH1) {
    const n = headings.length;
    checks.push(
      n === 1
        ? { ok: true, text: r.oneH1 }
        : n === 0
          ? { ok: false, text: r.noH1, fix: r.fixNoH1 }
          : { ok: false, text: r.manyH1(n), fix: r.fixManyH1 },
    );
    if (n) checks.push(h1First(input.body) ? { ok: true, text: r.h1First } : { ok: false, text: r.h1NotFirst, fix: r.fixH1First });
  }
  const title = lengthOf(input.seoTitle ?? '');
  checks.push(
    !title
      ? { ok: false, text: r.noTitle(post), fix: r.fixTitle }
      : title > TITLE_MAX
        ? { ok: false, text: r.longTitle(title), fix: r.fixTitle }
        : { ok: true, text: r.goodTitle(title) },
  );
  const description = lengthOf(input.seoDescription ?? '');
  checks.push(
    !description
      ? {
          ok: false,
          text: input.descriptionFrom ? r.noDescriptionFrom(input.descriptionFrom) : r.noDescription(!!input.description?.trim()),
          fix: r.fixDescription,
        }
      : description < DESCRIPTION_MIN
        ? { ok: false, text: r.shortDescription(description), fix: r.fixDescription }
        : description > DESCRIPTION_MAX
          ? { ok: false, text: r.longDescription(description), fix: r.fixDescription }
          : { ok: true, text: r.goodDescription(description) },
  );
  const keyword = input.keyword?.trim();
  if (keyword) {
    const h1 = post ? input.title : ownH1 ? input.h1 : headings[0]?.text;
    if (h1 != null) {
      const inH1 = hasWord(h1, keyword);
      checks.push({ ok: inH1, text: r.keywordInH1(keyword, post, inH1), fix: inH1 ? undefined : r.fixKeywordInH1(post) });
    }
    const inText = hasWord(firstParagraph(input.body), keyword);
    checks.push({ ok: inText, text: r.keywordInText(keyword, inText), fix: inText ? undefined : r.fixKeywordInText });
  }
  const shown = images(input.body, input);
  if (shown.length) {
    const without = shown.filter((image) => !altUseOk(image)).length;
    checks.push(without ? { ok: false, text: r.noAlt(without), fix: r.fixAlt } : { ok: true, text: r.allAlt });
  }
  const texts = links(input.body);
  if (texts.length) {
    const first = texts.find(vague);
    checks.push(first ? { ok: false, text: r.vagueLink(first), fix: r.fixLink } : { ok: true, text: r.goodLinks(texts.length) });
  }
  return checks;
}

export { images, altUseOk, plain };
