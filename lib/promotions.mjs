const KINDS = {
  BasicDialog: { place: 'dialog', opened: true, block: 'popup' },
  ModalBottomSheet: { opened: true, block: 'bottomsheet' },
  Banner: { place: 'top', block: 'notification', buttons: ['text'] },
  StandardBottomSheet: { place: 'bottom', block: 'actionbar' },
  SmallExtendedFab: { place: 'corner', block: 'actionbutton', buttons: [] },
  MediumExtendedFab: { place: 'corner', block: 'actionbutton', buttons: [] },
  LargeExtendedFab: { place: 'corner', block: 'actionbutton', buttons: [] },
  FabMenu: { place: 'corner', block: 'actionbutton', buttons: [] },
};

export const PROMOTION_COMPONENTS = Object.keys(KINDS);

/** Whether Morpheme can show a promotion, or a block's promotions, in the component it names. @param {{ componentType?: string }} promotion */
export const hasPromotionComponent = ({ componentType }) => !!KINDS[componentType]?.block;

/** The name of the block that makes a promotion, or nothing when Morpheme has none for it. @param {Record<string, any>} promotion @returns {string | undefined} */
export const promotionBlockName = ({ blockType, componentType }) => blockType ?? KINDS[componentType]?.block;

/** What a promotion's button at a place in its list looks like, or nothing when the promotion is the button. @param {{ componentType?: string }} promotion @param {number} at @returns {string | undefined} */
export const buttonKindAt = ({ componentType }, at) => {
  const { buttons = ['filled', 'outlined'] } = KINDS[componentType] ?? {};
  return buttons[Math.min(at, buttons.length - 1)];
};

/**
 * The promotions that have a block to draw them: an app's while its app is on, and Morpheme's own.
 *
 * @param {Record<string, any>[]} promotions
 * @param {string[]} appBlocks the names of the blocks of the apps that are on
 */
export const drawnPromotions = (promotions, appBlocks) =>
  promotions.filter((promotion) => hasPromotionComponent(promotion) && (!promotion.blockType || appBlocks.includes(promotion.blockType)));

/** The `filter` that finds the promotions among the `WebPageElement` rows. */
export const PROMOTIONS = {
  match: 'any',
  rules: PROMOTION_COMPONENTS.map((value) => ({ field: 'componentType', comparison: 'equals', value })),
};

/** The order that puts the promotion published last first, for a visitor's list. */
export const LAST_PUBLISHED = { field: 'publication.startDate', direction: 'desc' };

/** Whether a document is a promotion: a block of its own that no page places. @param {Record<string, any>} document */
export const isPromotion = (document) => document['@type'] === 'WebPageElement' && PROMOTION_COMPONENTS.includes(document.componentType);

const isTagged = ({ match, rules = [] } = {}, tags) =>
  rules.length > 0 && rules[match === 'any' ? 'some' : 'every'](({ field, value }) => field === 'keywords' && tags.includes(value));

const closeness = ({ isPartOf = [], filter }, { id, tags }) => {
  const parts = [isPartOf].flat().map((part) => part['@id']);
  if (id && parts.includes(id)) return 3;
  if (isTagged(filter, tags)) return 2;
  return parts.includes('site') ? 1 : 0;
};

const pageOf = ({ origin, pathname }) => `${origin}${pathname.replace(/\/$/, '')}`;
const opensHere = ({ potentialAction = [] }, url) =>
  potentialAction.some(
    ({ target }) => target && !target.startsWith('#') && URL.canParse(target, url) && pageOf(new URL(target, url)) === pageOf(url),
  );

/** The place on the screen where a promotion shows by itself, or nothing when only a button opens it. @param {Record<string, any>} promotion */
export const placeOf = ({ openOn, componentType }) => (openOn === 'button' ? undefined : KINDS[componentType].place);

const placesOf = (promotion) => [placeOf(promotion), promotion.reopenLabel && 'corner'].filter(Boolean);

const claimOn = (promotion, page) => {
  const close = closeness(promotion, page);
  return close && !promotion.showOnTarget && opensHere(promotion, page.url) ? 0 : close;
};

const ranked = (promotions, page) =>
  promotions
    .map((promotion) => ({ promotion, close: claimOn(promotion, page) }))
    .filter(({ close }) => close)
    .sort((a, b) => b.close - a.close)
    .map(({ promotion }) => promotion);

/**
 * The promotions a page shows by itself, one for each place on the screen: the one chosen for the page wins over one for its tag, a tag over
 * every page, and between equals the one published last.
 *
 * @param {Record<string, any>[]} promotions the live ones, the one published last first
 * @param {{ id?: string, url: URL, tags: string[] }} page
 * @returns {Record<string, any>[]}
 */
export function promotionsFor(promotions, page) {
  const shown = new Map();
  for (const promotion of ranked(promotions, page)) {
    const place = placeOf(promotion);
    if (place && !shown.has(place)) shown.set(place, promotion);
  }
  return [...shown.values()];
}

/**
 * The popups a page can open again from the corner once a visitor has closed them, the one that wins the corner first. An action button that
 * wins over one keeps the corner.
 *
 * @param {Record<string, any>[]} promotions the live ones, the one published last first
 * @param {{ id?: string, url: URL, tags: string[] }} page
 * @returns {Record<string, any>[]}
 */
export function reopenedOn(promotions, page) {
  const inCorner = ranked(promotions, page).filter((promotion) => placesOf(promotion).includes('corner'));
  const button = inCorner.findIndex(({ reopenLabel }) => !reopenLabel);
  return button < 0 ? inCorner : inCorner.slice(0, button);
}

/** @typedef {{ promotion: Record<string, any>, state: 'draft' | 'waiting' | 'published', archived: boolean, publishTime?: string, unpublishTime?: string, live?: Record<string, any> }} PromotionEntry a promotion as the editor lists it, with the version on the site as `live` while a newer one waits */

const overlap = (a, b) => {
  const starts = ({ state, publishTime }) => (state !== 'published' && publishTime ? Date.parse(publishTime) : -Infinity);
  const ends = ({ unpublishTime }) => (unpublishTime ? Date.parse(unpublishTime) : Infinity);
  return starts(a) < ends(b) && starts(b) < ends(a);
};

/** The version of a promotion on the site, and the one that isn't there yet. @param {PromotionEntry} entry */
const versionsOf = (entry) => ({
  live:
    entry.state === 'draft'
      ? undefined
      : {
          promotion: entry.live ?? entry.promotion,
          state: 'published',
          unpublishTime: (entry.state === 'waiting' && entry.publishTime) || entry.unpublishTime,
        },
  next: entry.state === 'published' ? undefined : entry,
});

/**
 * The promotions that want the same place as `entry` on the same pages at the same time, with an answer for each group of pages: who shows
 * there now, `this` one or the `other`, and who takes the place when a version that waits is published: `thisNext` when it is this one's,
 * `otherNext` when it is the other's, `otherAfterThis` and `thisAfterOther` when publishing one gives the place to the other, or the one
 * published `last` while neither is there. `live` marks what ends when each has its newest version on the site.
 *
 * @template {{ id: string, url: URL, tags: string[] }} P
 * @param {PromotionEntry} entry
 * @param {PromotionEntry[]} entries the site's promotions, the one published last first
 * @param {P[]} pages
 * @returns {{ other: PromotionEntry, shows: 'this' | 'other' | 'thisNext' | 'otherNext' | 'otherAfterThis' | 'thisAfterOther' | 'last', live: boolean, pages: P[] }[]}
 */
export function conflictsOf(entry, entries, pages) {
  const id = entry.promotion['@id'];
  const at = entries.findIndex(({ promotion }) => promotion['@id'] === id);
  const own = versionsOf(entry);
  const claims = new Map(
    [own.live, own.next].map((version) => [version, version && new Map(pages.map((page) => [page, claimOn(version.promotion, page)]))]),
  );
  const winner = (one, two, page, equals) => {
    const meet = one && two && placesOf(one.promotion).some((place) => placesOf(two.promotion).includes(place));
    const mine = meet && overlap(one, two) && claims.get(one).get(page);
    const theirs = mine && claimOn(two.promotion, page);
    if (!theirs) return undefined;
    return mine === theirs ? equals : mine > theirs ? 'this' : 'other';
  };

  return entries.flatMap((other, i) => {
    if (i === at || other.archived) return [];
    const theirs = versionsOf(other);
    const found = new Map();
    for (const page of pages) {
      const newest = winner(own.next ?? own.live, theirs.next ?? theirs.live, page, 'last');
      const now = winner(own.live, theirs.live, page, at < i ? 'this' : 'other');
      const afterThis = winner(own.next, theirs.live, page, 'this');
      const afterOther = winner(own.live, theirs.next, page, 'other');
      const answers = [now];
      if (afterThis && afterThis !== now) answers.push(afterThis === 'this' ? 'thisNext' : now ? 'otherAfterThis' : 'other');
      else if (afterOther && afterOther !== now) answers.push(afterOther === 'other' ? 'otherNext' : now ? 'thisAfterOther' : 'this');
      else if (!now) answers.push(newest === 'last' ? newest : newest && `${newest}Next`);
      for (const shows of answers.filter(Boolean)) {
        const live = !newest;
        const key = `${shows} ${live}`;
        if (!found.has(key)) found.set(key, { other, shows, live, pages: [] });
        found.get(key).pages.push(page);
      }
    }
    return [...found.values()];
  });
}

/** Whether a promotion can show by itself, in a place of its own on the screen. @param {Record<string, any>} promotion */
export const showsByItself = ({ componentType }) => !!KINDS[componentType]?.place;

/** Whether a button can open a promotion. @param {Record<string, any>} promotion */
export const isOpened = ({ componentType }) => !!KINDS[componentType]?.opened;

/** Whether a person chooses when a promotion opens, in `openOn`. @param {Record<string, any>} promotion */
export const hasMoment = (promotion) => showsByItself(promotion) && isOpened(promotion);

/**
 * A page's HTML without the buttons to an address like `#g1h2` that leads nowhere.
 *
 * @param {string} html
 * @param {Set<string>} gone the IDs that nothing has
 */
export const withoutDeadButtons = (html, gone) =>
  gone.size
    ? html.replace(/<a ([^>]*)>.*?<\/a>/gs, (link, attributes) =>
        attributes.includes('mo-button') && gone.has(attributes.match(/href="#([^"]+)"/)?.[1]) ? '' : link,
      )
    : html;

/**
 * The promotions without the actions that lead nowhere, and without the action bars and action buttons that have no action left.
 *
 * @param {Record<string, any>[]} promotions
 * @param {Set<string>} gone the IDs that nothing has
 */
export const withoutDeadActions = (promotions, gone) =>
  promotions.flatMap((promotion) => {
    if (!promotion.potentialAction) return promotion;
    const potentialAction = promotion.potentialAction.filter(({ target }) => !target?.startsWith('#') || !gone.has(target.slice(1)));
    return potentialAction.length || !['actionbar', 'actionbutton'].includes(promotionBlockName(promotion))
      ? { ...promotion, potentialAction }
      : [];
  });

/**
 * The promotions a page holds: those it shows by itself, those a button in its HTML opens, and those a button in one of them opens.
 *
 * @param {Record<string, any>[]} promotions the live ones
 * @param {Record<string, any>[]} shown
 * @param {string} html
 * @returns {Record<string, any>[]}
 */
export function promotionsIn(promotions, shown, html) {
  const opened = new Map(promotions.filter(isOpened).map((promotion) => [promotion['@id'], promotion]));
  const held = new Set(shown);
  const add = (id) => opened.has(id) && held.add(opened.get(id));
  for (const [, id] of html.matchAll(/ commandfor="([^"]+)"/g)) add(id);
  for (const { potentialAction = [] } of held) for (const { target } of potentialAction) if (target?.startsWith('#')) add(target.slice(1));
  return [...held];
}
