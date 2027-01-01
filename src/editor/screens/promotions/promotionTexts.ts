import {
  conflictsOf,
  hasPromotionComponent,
  isOpened,
  placeOf,
  promotionBlockName,
  type PromotionEntry,
} from '../../../../lib/promotions.mjs';
import { locale, t } from '../../../i18n';
import type { SiteBlock } from '../../../blocks';
import { when } from '../../../when';
import { activeApps } from '../../../apps';
import { notOffered, siteBlocks } from '../../data/blocks/registry';
import type { PromotionList } from '../../data/save/github';
import { stateLine } from '../menus/Menu';
import { shownValuesOf } from './promotionValues.mjs';

const say = t.promotions;
type Files = Parameters<typeof notOffered>[0];
const namesShown = 5;

const joined = (names: string[]) => new Intl.ListFormat(locale, { type: 'conjunction' }).format(names);

export const blockOf = (promotion: Record<string, any>): SiteBlock | undefined =>
  siteBlocks.find((block) => block.type === promotionBlockName(promotion));

/** The blocks a new promotion can be made with: Morpheme's, and those of the apps that are on. */
export function promotionBlocks(files: Files) {
  const off = notOffered(files);
  return siteBlocks.filter((block) => block.promotion && hasPromotionComponent(block) && !off.includes(block.type));
}

export const nameOf = (promotion: Record<string, any>): string =>
  promotion.name ||
  promotion.description ||
  (promotion.potentialAction ?? []).flatMap((action: { name?: string }) => action.name ?? []).join(', ') ||
  (blockOf(promotion)?.label ?? '');

/** The promotions a button can open. */
export const openedOptions = (promotions: Record<string, any>[] = []) =>
  promotions.filter(isOpened).map((promotion) => ({ value: promotion['@id'] as string, label: nameOf(promotion) }));

export const timesText = ({ publishTime, unpublishTime }: Pick<PromotionEntry, 'publishTime' | 'unpublishTime'>) => [
  ...(publishTime ? [t.forms.versions.scheduledLine(when(new Date(publishTime)))] : []),
  ...(unpublishTime ? [t.forms.versions.unpublishLine(when(new Date(unpublishTime)))] : []),
];

function placeText(promotion: Record<string, any>, tagName: (tag: string) => string) {
  const { where, pages = [], tags = [] } = shownValuesOf(promotion);
  if (!placeOf(promotion)) return say.byButton;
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

/** What to tell about the promotions that want the same place on the same page as `entry`, without those of an app that is off. */
export function conflictTexts(entry: PromotionEntry, { promotions, pages }: PromotionList, files: Files) {
  const installed = activeApps(files);
  const isOn = ({ promotion }: PromotionEntry) => {
    const block = blockOf(promotion);
    return !!block && (!block.app || installed.includes(block.app));
  };
  if (!isOn(entry)) return [];
  const onSite = pages.map((page) => ({ ...page, url: new URL(page.url, location.origin) }));
  return conflictsOf(entry, promotions.filter(isOn), onSite).map(({ other, shows, live, pages: shared }) => {
    const name = nameOf(other.promotion);
    const shown = shared.slice(0, namesShown).map((page) => page.name);
    const rest = shared.length - shown.length;
    const on = joined(rest ? [...shown, say.morePages(rest)] : shown);
    const reopened = placeOf(entry.promotion) !== placeOf(other.promotion) && [entry, other].find(({ promotion }) => promotion.reopenLabel);
    return {
      id: `${other.promotion['@id']} ${shows} ${live}`,
      title: say.samePlace(name),
      text: [
        ...(reopened ? [say.reopening(nameOf(reopened.promotion))] : []),
        live ? say.sharedLive(on) : say.shared(on),
        say.shows[shows](name),
      ].join(' '),
    };
  });
}
