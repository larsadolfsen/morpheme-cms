import { useEffect, useMemo, useState } from 'react';
import { splitFrontmatter, readFields } from '../lib/frontmatter.mjs';
import { siteBlocks } from './editor/data/blocks/registry';
import { promotionUses, type RepoFile } from './editor/data/save/github';
import { nameOf } from './editor/screens/promotions/promotionTexts';
import { t } from './i18n';
import { HTML } from './markdown.mjs';
import { byText } from './schema';

type PromotionUses = Awaited<ReturnType<typeof promotionUses>>['promotions'];

export type BlockUse = { href: string; title: string };

const HTML_LINE = /^<(?!div data-block)(iframe|table|div|figure|script|section|details|video|audio|form|style|center|blockquote)\b/m;

function pagesWith(type: string, files: RepoFile[]): { path: string; title: string }[] {
  return files
    .filter(
      (f) =>
        f.path.endsWith('.md') && (type === HTML ? HTML_LINE.test(splitFrontmatter(f.text).body) : f.text.includes(`data-block="${type}"`)),
    )
    .map((f) => ({ path: f.path, title: String(readFields(splitFrontmatter(f.text).yaml).title ?? f.path) }))
    .sort((a, b) => byText(a.title, b.title));
}

const usesIn = (files: RepoFile[], promotions: PromotionUses = []) =>
  new Map<string, BlockUse[]>(
    siteBlocks.map(({ type }) => [
      type,
      [
        ...pagesWith(type, files).map(({ path, title }) => ({ href: `#${path}`, title })),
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

  const uses = useMemo(() => usesIn(files, promotions), [files, promotions]);
  return { uses, known: !!promotions, problem, usesNow: async () => usesIn(files, await readPromotions()) };
}
