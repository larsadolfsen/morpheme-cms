import { useEffect, useMemo, useState } from 'react';
import { splitFrontmatter, readFields } from '../lib/frontmatter.mjs';
import { promotionsWith, type PromotionEntry } from '../lib/promotions.mjs';
import { siteBlocks } from './editor/data/blocks/registry';
import { loadPromotions, type RepoFile } from './editor/data/save/github';
import { nameOf } from './editor/screens/promotions/promotionTexts';
import { t } from './i18n';
import { HTML } from './markdown.mjs';
import { byText } from './schema';

export type BlockUse = { href: string; title: string };

const HTML_LINE = /^<(?!div data-block)(iframe|table|div|figure|script|section|details|video|audio|form|style|center|blockquote)\b/m;

export function pagesWith(type: string, files: RepoFile[]): { path: string; title: string }[] {
  return files
    .filter(
      (f) =>
        f.path.endsWith('.md') && (type === HTML ? HTML_LINE.test(splitFrontmatter(f.text).body) : f.text.includes(`data-block="${type}"`)),
    )
    .map((f) => ({ path: f.path, title: String(readFields(splitFrontmatter(f.text).yaml).title ?? f.path) }))
    .sort((a, b) => byText(a.title, b.title));
}

/** The pages and promotions that use each block, of one app or of the site. `known` is false until the promotions are read. */
export function useBlockUses(files: RepoFile[], app?: string) {
  const blocks = useMemo(() => siteBlocks.filter((block) => !app || block.app === app), [app]);
  const makesPromotions = blocks.some((block) => block.promotion);
  const [promotions, setPromotions] = useState<PromotionEntry[]>();
  const [problem, setProblem] = useState('');
  useEffect(() => {
    if (makesPromotions)
      loadPromotions().then(
        (list) => setPromotions(list.promotions),
        (e: Error) => setProblem(t.promotions.notRead(e.message)),
      );
  }, [makesPromotions]);
  const uses = useMemo(
    () =>
      new Map<string, BlockUse[]>(
        blocks.map(({ type }) => [
          type,
          [
            ...pagesWith(type, files).map(({ path, title }) => ({ href: `#${path}`, title })),
            ...promotionsWith(type, promotions ?? []).map(({ promotion }) => ({
              href: `#promotions/${promotion['@id']}`,
              title: nameOf(promotion),
            })),
          ],
        ]),
      ),
    [blocks, files, promotions],
  );
  return { uses, known: !makesPromotions || !!promotions, problem };
}
