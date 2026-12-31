import { actionsOfButtons, buttonsOfActions } from '../../../../lib/itemList.mjs';
import { OPENED_ON } from '../../../../lib/promotions.mjs';

/** @typedef {Record<string, any>} Row */
/** @typedef {{ where: string, pages: string[], tags: string[], openOn: string, delay: string, scroll: string, showOnTarget: boolean }} Shown when and where a promotion is shown, as its form holds it */

const EVERY_PAGE = 'site';
const AT = { time: 'delay', scroll: 'scroll' };

const linkOf = ({ to, href }, isPage) => {
  if (to === 'copy' || href === undefined) return {};
  if (href.startsWith('#')) return { to: 'promotion', promotion: href.slice(1) };
  return isPage(href) ? { to: 'page', href } : { to: 'address', address: href };
};

const targetOf = ({ to, href = '', address = '', promotion = '' }, addressOf) => {
  if (to === 'copy') return undefined;
  if (to === 'promotion') return `#${promotion}`;
  return to === 'page' ? href : addressOf(address);
};

const buttonsOf = (actions = [], isPage) =>
  buttonsOfActions(actions).map(({ href, ...button }, i) => ({
    '@id': actions[i]['@id'],
    ...button,
    ...linkOf({ to: button.to, href }, isPage),
  }));

const formValue = (/** @type {{ name: string, type: string }} */ { name, type }, value, isPage) => {
  if (name === 'potentialAction') return buttonsOf(value, isPage);
  return type === 'image' ? (value?.contentUrl ?? '') : value;
};

/**
 * The values of a promotion's own fields, as its form holds them.
 *
 * @param {Row} promotion
 * @param {{ name: string, type: string }[]} fields the fields of the promotion's block
 * @param {(address: string) => boolean} isPage whether an address is one of the site's pages
 * @returns {Row}
 */
export const ownValuesOf = (promotion, fields, isPage) =>
  Object.fromEntries(
    fields
      .filter(({ name }) => promotion[name] !== undefined)
      .map((field) => [field.name, formValue(field, promotion[field.name], isPage)]),
  );

/** @param {Row} promotion @returns {Partial<Shown>} */
export function shownValuesOf({ isPartOf, filter, openOn, openAt, showOnTarget }) {
  const pages = [isPartOf ?? []].flat().map((part) => part['@id']);
  return {
    ...(pages.includes(EVERY_PAGE) ? { where: 'all' } : pages.length ? { where: 'some', pages } : {}),
    ...(filter ? { where: 'tags', tags: filter.rules.map(({ value }) => value) } : {}),
    ...(openOn ? { openOn } : {}),
    ...(openAt === undefined ? {} : { [AT[openOn]]: String(openAt) }),
    ...(showOnTarget ? { showOnTarget } : {}),
  };
}

const placeOf = ({ where, pages, tags, openOn }, match = 'any') => {
  if (!where || openOn === 'button') return {};
  if (where === 'all') return { isPartOf: { '@id': EVERY_PAGE } };
  if (where === 'some') return { isPartOf: pages.map((id) => ({ '@id': id })) };
  return { filter: { match, rules: tags.map((value) => ({ field: 'keywords', comparison: 'contains', value })) } };
};

/**
 * The promotion to save, from the values of its form.
 *
 * @param {Row} promotion the stored one, or what a new one starts with
 * @param {{ name: string, type: string }[]} fields the fields of the promotion's block
 * @param {Row} own
 * @param {Partial<Shown>} shown
 * @param {(typed: string) => string} addressOf the address of what a person typed, like a phone number
 * @returns {Row}
 */
export function rowOf(promotion, fields, own, shown, addressOf) {
  const { isPartOf, filter, openOn: _openOn, openAt: _openAt, showOnTarget: _showOnTarget, ...rest } = promotion;
  const alsoOn = isPartOf && filter && shown.where === shownValuesOf(promotion).where && shown.openOn !== 'button' ? { isPartOf } : {};
  const kept = Object.fromEntries(Object.entries(rest).filter(([name]) => !fields.some((field) => field.name === name)));
  const content = Object.fromEntries(
    fields
      .filter(({ name }) => own[name] !== undefined)
      .map(({ name, type }) => {
        if (name === 'potentialAction')
          return [name, actionsOfButtons(own[name].map((button) => ({ ...button, href: targetOf(button, addressOf) })))];
        return [name, type === 'image' ? { contentUrl: own[name] } : own[name]];
      }),
  );
  return {
    ...kept,
    ...content,
    ...alsoOn,
    ...placeOf(/** @type {Shown} */ (shown), filter?.match),
    ...(shown.openOn ? { openOn: shown.openOn } : {}),
    ...(OPENED_ON[shown.openOn]?.at ? { openAt: Number(shown[AT[shown.openOn]]) } : {}),
    ...(shown.showOnTarget && shown.openOn !== 'button' ? { showOnTarget: true } : {}),
  };
}
