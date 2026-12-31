import { conflictsOf, promotionBlockName, showsByItself, type PromotionEntry } from '../../../../lib/promotions.mjs';
import { locale, t } from '../../../i18n';
import type { SiteBlock } from '../../../blocks';
import { when } from '../../../when';
import { notOffered, siteBlocks } from '../../data/blocks/registry';
import type { PromotionPage } from '../../data/save/github';
import { stateLine } from '../menus/Menu';
import { shownValuesOf } from './promotionValues.mjs';

const say = t.promotions;
const namesShown = 5;

const joined = (names: string[]) => new Intl.ListFormat(locale, { type: 'conjunction' }).format(names);

export const blockOf = (promotion: Record<string, any>): SiteBlock | undefined =>
  siteBlocks.find((block) => block.type === promotionBlockName(promotion));

/** The blocks a new promotion can be made with: Morpheme's, and those of the apps that are on. */
export function promotionBlocks(files: Parameters<typeof notOffered>[0]) {
  const off = notOffered(files);
  return siteBlocks.filter(({ type, promotion }) => promotion && !off.includes(type));
}

export const nameOf = (promotion: Record<string, any>): string =>
  promotion.name ||
  (promotion.potentialAction ?? []).flatMap((action: { name?: string }) => action.name ?? []).join(', ') ||
  (blockOf(promotion)?.label ?? '');

export const timesText = ({ publishTime, unpublishTime }: Pick<PromotionEntry, 'publishTime' | 'unpublishTime'>) => [
  ...(publishTime ? [t.forms.versions.scheduledLine(when(new Date(publishTime)))] : []),
  ...(unpublishTime ? [t.forms.versions.unpublishLine(when(new Date(unpublishTime)))] : []),
];

function placeText(promotion: Record<string, any>, tagName: (tag: string) => string) {
  const { where, pages = [], tags = [], openOn } = shownValuesOf(promotion);
  if (openOn === 'button' || !showsByItself(promotion)) return say.byButton;
  if (where === 'all') return say.everywhere;
  return where === 'tags' ? say.onTags(joined(tags.map(tagName))) : say.onPages(pages.length);
}

export const lineOf = (entry: PromotionEntry, tagName: (tag: string) => string) =>
  [
    blockOf(entry.promotion)?.label,
    ...(entry.archived ? [] : [stateLine[entry.state], ...timesText(entry)]),
    placeText(entry.promotion, tagName),
  ]
    .filter(Boolean)
    .join(' · ');

/** What to tell about the promotions that want the same place on the same page as `entry`. */
export function conflictTexts(entry: PromotionEntry, promotions: PromotionEntry[], pages: PromotionPage[]) {
  const onSite = pages.map((page) => ({ ...page, url: new URL(page.url, location.origin) }));
  return conflictsOf(entry, promotions, onSite).map(({ other, shows, live, pages: shared }) => {
    const name = nameOf(other.promotion);
    const shown = shared.slice(0, namesShown).map((page) => page.name);
    const rest = shared.length - shown.length;
    const on = joined(rest ? [...shown, say.morePages(rest)] : shown);
    return {
      id: `${other.promotion['@id']} ${shows} ${live}`,
      title: say.samePlace(name),
      text: `${live ? say.sharedLive(on) : say.shared(on)} ${say.shows[shows](name)}`,
    };
  });
}
