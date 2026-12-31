import { BLOCK_LINE, isBlockRow } from '../blocks.mjs';
import { blockTypeOf } from '../itemList.mjs';
import { isPromotion, PROMOTION_COMPONENTS } from '../promotions.mjs';
import { MEDIA_TYPES } from '../storage/storage.mjs';
import { placedBy } from './appRules.mjs';

const ACCOUNT = { kind: 'account' };
const PROMOTIONS = {
  match: 'any',
  rules: PROMOTION_COMPONENTS.map((value) => ({ field: 'componentType', comparison: 'equals', value })),
};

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
 * Why a save would leave a promotion with a block or a form field its own block doesn't allow, or without one it needs.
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
