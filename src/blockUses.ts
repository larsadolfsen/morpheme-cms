import { useEffect, useMemo, useState } from 'react';
import { splitFrontmatter, readFields } from '../lib/frontmatter.mjs';
import { siteBlocks } from './editor/data/blocks/registry';
import { promotionUses, type RepoFile } from './editor/data/save/github';
import { nameOf } from './editor/screens/promotions/promotionTexts';
import { t } from './i18n';
import { HTML } from './markdown.mjs';
import { byText } from './schema';

type PromotionUses = Awaited<ReturnType<typeof promotionUses>>['promotions'];

/** A page or a promotion that uses a block. `path` is the page's file. */
export type BlockUse = { href: string; title: string; path?: string };

const HTML_LINE = /^<(?!div data-block)(iframe|table|div|figure|script|section|details|video|audio|form|style|center|blockquote)\b/m;

function typesOn({ text }: RepoFile): string[] {
  const types = [...text.matchAll(/data-block="([^"]+)"/g)].map(([, type]) => type).filter((type) => type !== HTML);
  return HTML_LINE.test(splitFrontmatter(text).body) ? [...types, HTML] : types;
}

function pageUses(files: RepoFile[]) {
  const pages = files
    .filter(({ path }) => path.endsWith('.md'))
    .map((file) => ({
      types: typesOn(file),
      use: { href: `#${file.path}`, title: String(readFields(splitFrontmatter(file.text).yaml).title ?? file.path), path: file.path },
    }))
    .sort((a, b) => byText(a.use.title, b.use.title));
  return (type: string): BlockUse[] => pages.filter(({ types }) => types.includes(type)).map(({ use }) => use);
}

const withPromotions = (pagesWith: (type: string) => BlockUse[], promotions: PromotionUses = []) =>
  new Map<string, BlockUse[]>(
    siteBlocks.map(({ type }) => [
      type,
      [
        ...pagesWith(type),
        ...promotions
          .filter(({ blocks }) => blocks.includes(type))
          .map(({ promotion }) => ({ href: `#promotions/${promotion['@id']}`, title: nameOf(promotion) })),
      ],
    ]),
  );

export type BlockUses = ReturnType<typeof useBlockUses>;

export function useBlockUses(files: RepoFile[]) {
  const [promotions, setPromotions] = useState<PromotionUses>();
  const [problem, setProblem] = useState('');

  const readPromotions = async () => {
    try {
      const read = (await promotionUses()).promotions;
      setPromotions(read);
      setProblem('');
      return read;
    } catch (e) {
      const text = t.promotions.notRead((e as Error).message);
      setProblem(text);
      throw new Error(text);
    }
  };
  useEffect(() => {
    readPromotions().catch(() => {});
  }, []);

  const pagesWith = useMemo(() => pageUses(files), [files]);
  const uses = useMemo(() => withPromotions(pagesWith, promotions), [pagesWith, promotions]);
  return { uses, known: !!promotions, problem, usesNow: async () => withPromotions(pagesWith, await readPromotions()) };
}
