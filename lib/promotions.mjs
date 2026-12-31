const KINDS = {
  BasicDialog: { place: 'dialog', opened: true, block: 'popup' },
  ModalBottomSheet: { opened: true },
  Banner: { place: 'top' },
  StandardBottomSheet: { place: 'bottom', block: 'actionbar' },
  SmallExtendedFab: { place: 'corner' },
  MediumExtendedFab: { place: 'corner' },
  LargeExtendedFab: { place: 'corner' },
  FabMenu: { place: 'corner' },
};

export const PROMOTION_COMPONENTS = Object.keys(KINDS);

/** The name of the block that makes a promotion, or nothing when Morpheme has none for it. @param {Record<string, any>} promotion @returns {string | undefined} */
export const promotionBlockName = ({ blockType, componentType }) => blockType ?? KINDS[componentType]?.block;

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

const claimOn = (promotion, page) => {
  const close = closeness(promotion, page);
  return close && !promotion.showOnTarget && opensHere(promotion, page.url) ? 0 : close;
};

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
  for (const promotion of promotions) {
    const place = placeOf(promotion);
    if (!place) continue;
    const close = claimOn(promotion, page);
    if (close > (shown.get(place)?.close ?? 0)) shown.set(place, { close, promotion });
  }
  return [...shown.values()].map(({ promotion }) => promotion);
}

/** @typedef {{ promotion: Record<string, any>, state: 'draft' | 'waiting' | 'published', archived: boolean, publishTime?: string, unpublishTime?: string, live?: Record<string, any> }} PromotionEntry a promotion as the editor lists it, with the version on the site as `live` while a newer one waits */

const overlap = (a, b) => {
  const starts = ({ state, publishTime }) => (state === 'draft' && publishTime ? Date.parse(publishTime) : -Infinity);
  const ends = ({ unpublishTime }) => (unpublishTime ? Date.parse(unpublishTime) : Infinity);
  return starts(a) < ends(b) && starts(b) < ends(a);
};

const onSite = (entry) => (entry.live ? { ...entry, promotion: entry.live, state: 'published', live: undefined } : entry);

const isPublished = ({ state }) => state === 'published';
const winnerOf = (entry, other, isFirst, closer) => {
  if (closer > 0) return isPublished(entry) ? 'this' : 'thisNext';
  if (closer < 0) return isPublished(other) ? 'other' : 'otherNext';
  if (!isPublished(entry)) return isPublished(other) ? 'thisNext' : 'last';
  if (!isPublished(other)) return 'otherNext';
  return isFirst ? 'this' : 'other';
};
const isSame = (now, next) => now === next || `${now}Next` === next;

/**
 * The promotions that want the same place as `entry` on the same pages at the same time, with an answer for each group of pages: who shows
 * there, `this` one or the `other`, `thisNext` or `otherNext` once it is published, or the one published `last` while that isn't decided.
 * `live` marks what only holds for the versions on the site, while a newer version of one of them waits.
 *
 * @template {{ id: string, url: URL, tags: string[] }} P
 * @param {PromotionEntry} entry
 * @param {PromotionEntry[]} entries the site's promotions, the one published last first
 * @param {P[]} pages
 * @returns {{ other: PromotionEntry, shows: 'this' | 'other' | 'thisNext' | 'otherNext' | 'last', live: boolean, pages: P[] }[]}
 */
export function conflictsOf(entry, entries, pages) {
  const id = entry.promotion['@id'];
  const at = entries.findIndex(({ promotion }) => promotion['@id'] === id);
  const claimsOf = ({ promotion }) => new Map(placeOf(promotion) ? pages.map((page) => [page, claimOn(promotion, page)]) : []);
  const [claims, liveClaims] = [claimsOf(entry), claimsOf(onSite(entry))];

  return entries.flatMap((other, i) => {
    if (i === at || other.archived) return [];
    const showsOn = (one, two, mine, page) => {
      if (placeOf(one.promotion) !== placeOf(two.promotion) || !mine.get(page) || !overlap(one, two)) return undefined;
      const theirs = claimOn(two.promotion, page);
      return theirs ? winnerOf(one, two, at < i, mine.get(page) - theirs) : undefined;
    };
    const areLive = entry.state !== 'draft' && other.state !== 'draft';
    const found = new Map();
    const add = (shows, live, page) => {
      const key = `${shows} ${live}`;
      if (!found.has(key)) found.set(key, { other, shows, live, pages: [] });
      found.get(key).pages.push(page);
    };
    for (const page of pages) {
      const next = showsOn(entry, other, claims, page);
      const now = areLive ? showsOn(onSite(entry), onSite(other), liveClaims, page) : undefined;
      if (now) add(now, !isSame(now, next), page);
      if (next && !(now && isSame(now, next))) add(next, false, page);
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
 * The promotions a page holds, each without the buttons that lead nowhere: those it shows by itself, those a button in its HTML opens, and those a button in one of them opens.
 *
 * @param {Record<string, any>[]} promotions the live ones
 * @param {Record<string, any>[]} shown
 * @param {string} html
 * @param {Set<string>} [gone] the IDs that nothing has
 * @returns {Record<string, any>[]}
 */
export function promotionsIn(promotions, shown, html, gone = new Set()) {
  const opened = new Map(promotions.filter(isOpened).map((promotion) => [promotion['@id'], promotion]));
  const held = new Set(shown);
  const add = (id) => opened.has(id) && held.add(opened.get(id));
  for (const [, id] of html.matchAll(/ commandfor="([^"]+)"/g)) add(id);
  for (const { potentialAction = [] } of held) for (const { target } of potentialAction) if (target?.startsWith('#')) add(target.slice(1));
  const leads = ({ target }) => !target?.startsWith('#') || !gone.has(target.slice(1));
  return [...held].map((promotion) =>
    promotion.potentialAction ? { ...promotion, potentialAction: promotion.potentialAction.filter(leads) } : promotion,
  );
}
