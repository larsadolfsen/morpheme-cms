import { BLOCK_LINE, isBlockRow } from '../blocks.mjs';
import { CONTAINER_COLORS } from '../color-pairs.mjs';
import { blockTypeOf, isLinkAddress } from '../itemList.mjs';
import { hasMoment, isOpened, isPromotion, placeOf, promotionBlockName, PROMOTIONS } from '../promotions.mjs';
import { MEDIA_TYPES } from '../storage/storage.mjs';
import { placedBy } from './appRules.mjs';

const ACCOUNT = { kind: 'account' };
const MOMENTS = ['time', 'scroll', 'exit', 'button'];
const MEASURED = ['time', 'scroll'];

const isForm = (block) => !block?.blockType && block?.componentType === 'Form';
const entriesOf = ({ itemListElement }) => [itemListElement ?? []].flat().map(({ item }) => item ?? {});

function namesOf(block) {
  if (!block) return [];
  if (isForm(block)) return ['form'];
  const entries = entriesOf(block);
  const isMedia = !block.blockType && entries.length > 0 && entries.every((entry) => MEDIA_TYPES.includes(entry['@type']));
  return [blockTypeOf(block), ...(isMedia ? ['media'] : [])];
}

function formProblem(form, { allowedFormFields, requiredFormFields = [] }) {
  const id = form['@id'];
  const fields = entriesOf(form);
  const missing = requiredFormFields.find((name) => !fields.some((field) => field.valueName === name && field.valueRequired === true));
  if (missing) return `The form ${id} needs the field ${missing}, and it must be required`;
  const extra = allowedFormFields && fields.find((field) => !allowedFormFields.includes(field.valueName));
  return extra && `The form ${id} can't have the field ${extra.valueName}`;
}

function actionButtonProblem({ '@id': id, componentType, name, icon, potentialAction = [] }) {
  const isMenu = componentType === 'FabMenu';
  const [least, most] = isMenu ? [2, 6] : [1, 1];
  const count = potentialAction.length;
  if (!(count >= least && count <= most) || !potentialAction.every((action) => action.name && action.target && action.icon))
    return `${id} needs ${isMenu ? 'two to six actions' : 'one action'}, with a text in name, an address in target, and an icon`;
  return isMenu && !(name && icon) ? `${id} needs a name and an icon for the button that opens its menu` : undefined;
}

function shownProblem(promotion) {
  const { '@id': id, name, description, containerColor, openOn, openAt, reopenLabel, isPartOf, filter, potentialAction = [] } = promotion;
  if (isOpened(promotion) && !name) return `${id} needs a headline in name`;
  if (promotionBlockName(promotion) === 'notification' && !description) return `${id} needs its text in description`;
  if (containerColor !== undefined && !CONTAINER_COLORS.includes(containerColor)) return `${id} can't have the color ${containerColor}`;
  const wrongButton = promotionBlockName(promotion) === 'actionbutton' && actionButtonProblem(promotion);
  if (wrongButton) return wrongButton;
  if (hasMoment(promotion) && !MOMENTS.includes(openOn)) return `${id} needs a moment to open in openOn: ${MOMENTS.join(', ')}`;
  if (!hasMoment(promotion) && openOn !== undefined) return `${id} can't have openOn, because it doesn't open by itself`;
  if ((!hasMoment(promotion) || openOn === 'button') && reopenLabel !== undefined)
    return `${id} can't have reopenLabel, because it isn't a popup that opens by itself`;
  if (MEASURED.includes(openOn) && typeof openAt !== 'number') return `${id} needs a number in openAt for when it opens`;
  if (placeOf(promotion) && ![isPartOf ?? []].flat().length && !filter?.rules?.length)
    return `${id} needs the pages or the tags it is shown on`;
  if (filter?.rules?.some(({ field, comparison }) => field !== 'keywords' || comparison !== 'contains'))
    return `The filter of ${id} can only choose tags: keywords with contains`;
  if (potentialAction.some(({ target, copyText }) => (target === undefined) === (copyText === undefined)))
    return `A button in ${id} needs an address or a text to copy, not both`;
  const wrong = potentialAction.find(({ target }) => target !== undefined && !isLinkAddress(target));
  return wrong && `A button in ${id} can't open ${wrong.target}. Use a full address, or one that starts with /`;
}

function problemOf(promotion, blocks, settings) {
  const id = promotion['@id'];
  const { allowedBlocks = [], requiredBlocks = [] } = settings;
  const names = blocks.map(([, block]) => namesOf(block));
  const refused = names.findIndex((each) => !each.some((name) => allowedBlocks.includes(name)));
  if (refused >= 0) return `${id} can't hold the block ${blocks[refused][0]}`;
  if (promotion.text?.replace(BLOCK_LINE, '').trim()) {
    if (!allowedBlocks.includes('text')) return `${id} can't hold text`;
    names.push(['text']);
  }
  const missing = requiredBlocks.find((name) => !names.flat().includes(name));
  if (missing) return `${id} needs the block ${missing}`;
  const [holder] = blocks.find(([, block]) => placedBy(block).length) ?? [];
  if (holder) return `${holder} is inside the promotion ${id}, so it can't hold a block`;
  for (const [, block] of blocks) {
    const problem = isForm(block) && formProblem(block, settings);
    if (problem) return problem;
  }
  return undefined;
}

/**
 * Why a save would leave a promotion without what it needs to show, with a block or a form field its own block doesn't allow, or without one it needs.
 * @param {{ get: Function, list: Function }} storage
 * @param {{ document: Record<string, any> }[]} changes
 * @param {(promotion: Record<string, any>) => Promise<import('../../src/blocks').PromotionSettings | undefined>} promotionBlock
 * @returns {Promise<string | undefined>}
 */
export async function promotionProblem(storage, changes, promotionBlock) {
  const saved = new Map(changes.map(({ document }) => [document['@id'], document]));
  const promotions = [...saved.values()].filter((each) => isPromotion(each) || each.blockType);
  if (changes.some(({ document }) => isBlockRow(document))) {
    const stored = await storage.list(ACCOUNT, { type: 'WebPageElement', filter: PROMOTIONS });
    promotions.push(...stored.filter((each) => !saved.has(each['@id']) && placedBy(each).some((id) => saved.has(id))));
  }
  for (const { document } of changes) {
    const problem = isPromotion(document) && shownProblem(document);
    if (problem) return problem;
  }
  for (const promotion of promotions) {
    const settings = await promotionBlock(promotion);
    if (settings?.promotion && !isPromotion(promotion)) return `${promotion['@id']} is a promotion, so it can't be saved as a plain block`;
    if (settings?.promotion) {
      const blocks = await Promise.all(placedBy(promotion).map(async (id) => [id, saved.get(id) ?? (await storage.get(ACCOUNT, { id }))]));
      const problem = problemOf(promotion, blocks, settings);
      if (problem) return problem;
    } else if (
      isPromotion(promotion) &&
      promotion.blockType &&
      (await storage.get(ACCOUNT, { id: promotion['@id'] }))?.blockType !== promotion.blockType
    ) {
      return `${promotion['@id']} is a promotion the site has no block for`;
    }
  }
  return undefined;
}
