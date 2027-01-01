import { decorated, decorativeOf } from '../../../../lib/crop.mjs';
import { actionsOfButtons, buttonsOfActions } from '../../../../lib/itemList.mjs';
import { buttonKindAt, promotionBlockName } from '../../../../lib/promotions.mjs';

/** @typedef {Record<string, any>} Row */
/** @typedef {{ where: string, pages: string[], tags: string[], openOn: string, delay: string, scroll: string, showOnTarget: boolean, reopens: boolean, reopenLabel: string }} Shown when and where a promotion is shown, as its form holds it */

const EVERY_PAGE = 'site';
const AT = { time: 'delay', scroll: 'scroll' };

const linkOf = (href, kindOf) => {
  if (href === undefined) return {};
  const to = kindOf(href);
  if (to === 'promotion') return { to, promotion: href.slice(1) };
  return to === 'page' ? { to, href } : { to, address: href };
};

const targetOf = ({ to, href = '', address = '' }, addressOf) => (to === 'page' ? href : addressOf(address));

const buttonsOf = (actions = [], kindOf) =>
  buttonsOfActions(actions).map(({ href, kind: _kind, ...button }) => ({ ...button, ...linkOf(href, kindOf) }));

/** @typedef {{ name: string, type: string, libraryText?: string | string[] }} OwnField */

const altNameOf = (/** @type {OwnField[]} */ fields, name) => fields.find(({ libraryText }) => [libraryText].flat().includes(name))?.name;

const formValues = (/** @type {OwnField} */ { name, type }, value, fields, kindOf) => {
  if (name === 'potentialAction') return { [name]: buttonsOf(value, kindOf) };
  if (type !== 'image') return { [name]: value };
  const { contentUrl, description, decorative } = value;
  if (contentUrl === undefined) return {};
  const altName = altNameOf(fields, name);
  return { [name]: decorated(contentUrl, decorative), ...(altName && description !== undefined ? { [altName]: description } : {}) };
};

const imageOf = (picked, altName, own) => {
  const { address: contentUrl, decorative } = decorativeOf(picked);
  return { contentUrl, ...(altName ? { description: own[altName] ?? '' } : {}), ...(decorative ? { decorative } : {}) };
};

/**
 * The values of a promotion's own fields, as its form holds them.
 *
 * @param {Row} promotion
 * @param {OwnField[]} fields the fields of the promotion's block
 * @param {(address: string) => 'page' | 'promotion' | 'address'} kindOf what an address opens
 * @returns {Row}
 */
export const ownValuesOf = (promotion, fields, kindOf) =>
  Object.assign(
    {},
    ...fields.filter(({ name }) => promotion[name] !== undefined).map((field) => formValues(field, promotion[field.name], fields, kindOf)),
  );

/** @param {Row} promotion @returns {Partial<Shown>} */
export function shownValuesOf({ isPartOf, filter, openOn, openAt, showOnTarget, reopenLabel }) {
  const pages = [isPartOf ?? []].flat().map((part) => part['@id']);
  return {
    ...(pages.includes(EVERY_PAGE) ? { where: 'all' } : pages.length ? { where: 'some', pages } : {}),
    ...(filter ? { where: 'tags', tags: filter.rules.map(({ value }) => value) } : {}),
    ...(openOn ? { openOn } : {}),
    ...(openAt === undefined ? {} : { [AT[openOn]]: String(openAt) }),
    ...(showOnTarget ? { showOnTarget } : {}),
    ...(reopenLabel ? { reopens: true, reopenLabel } : {}),
  };
}

const placeOf = ({ where, pages, tags }, match = 'any') => {
  if (!where) return {};
  if (where === 'all') return { isPartOf: { '@id': EVERY_PAGE } };
  if (where === 'some') return { isPartOf: pages.map((id) => ({ '@id': id })) };
  return { filter: { match, rules: tags.map((value) => ({ field: 'keywords', comparison: 'contains', value })) } };
};

const componentOf = (promotion, { potentialAction = [] }) => {
  if (promotionBlockName(promotion) !== 'actionbutton') return {};
  if (potentialAction.length > 1) return { componentType: 'FabMenu' };
  return promotion.componentType === 'FabMenu' ? { componentType: 'SmallExtendedFab' } : {};
};

/**
 * The promotion to save, from the values of its form.
 *
 * @param {Row} promotion the stored one, or what a new one starts with
 * @param {OwnField[]} fields the fields of the promotion's block
 * @param {Row} own
 * @param {Partial<Shown>} shown without the fields that aren't in use
 * @param {(typed: string) => string} addressOf the address of what a person typed, like a phone number
 * @returns {Row}
 */
export function rowOf(promotion, fields, own, shown, addressOf) {
  const { isPartOf, filter, openOn: _openOn, openAt: _openAt, showOnTarget: _showOnTarget, reopenLabel: _reopenLabel, ...rest } = promotion;
  const alsoOn = isPartOf && filter && shown.where === shownValuesOf(promotion).where ? { isPartOf } : {};
  const kept = Object.fromEntries(Object.entries(rest).filter(([name]) => !fields.some((field) => field.name === name)));
  const content = Object.fromEntries(
    fields
      .filter(({ name, libraryText }) => own[name] !== undefined && !libraryText)
      .map(({ name, type }) => {
        if (name === 'potentialAction')
          return [
            name,
            actionsOfButtons(
              own[name].map((button, i) => ({ ...button, kind: buttonKindAt(promotion, i), href: targetOf(button, addressOf) })),
            ),
          ];
        return [name, type === 'image' ? imageOf(own[name], altNameOf(fields, name), own) : own[name]];
      }),
  );
  const { image } = promotion;
  return {
    ...kept,
    ...(image && !image.contentUrl ? { image } : {}),
    ...content,
    ...componentOf(promotion, content),
    ...alsoOn,
    ...placeOf(/** @type {Shown} */ (shown), filter?.match),
    ...(shown.openOn ? { openOn: shown.openOn } : {}),
    ...(AT[shown.openOn] ? { openAt: Number(shown[AT[shown.openOn]]) } : {}),
    ...(shown.showOnTarget ? { showOnTarget: true } : {}),
    ...(shown.reopenLabel ? { reopenLabel: shown.reopenLabel } : {}),
  };
}
