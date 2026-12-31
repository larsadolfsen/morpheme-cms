import { BLOCK_LINE, blockIdsOf, isBlockRow } from '../blocks.mjs';
import { blockTypeOf } from '../itemList.mjs';
import { isPromotion } from '../promotions.mjs';

const ACCOUNT = { kind: 'account' };

const isForm = (block) => !block?.blockType && block?.componentType === 'Form';
const nameOf = (block) => (isForm(block) ? 'form' : block && blockTypeOf(block));

function formProblem({ '@id': id, itemListElement }, { allowedFormFields, requiredFormFields = [] }) {
  const fields = [itemListElement ?? []].flat().map((entry) => entry.item ?? {});
  const missing = requiredFormFields.find((name) => !fields.some((field) => field.valueName === name && field.valueRequired === true));
  if (missing) return `The form ${id} needs the field ${missing}, and it must be required`;
  const extra = allowedFormFields && fields.find((field) => !allowedFormFields.includes(field.valueName));
  return extra && `The form ${id} can't have the field ${extra.valueName}`;
}

function problemOf(promotion, blocks, settings) {
  const id = promotion['@id'];
  const { allowedBlocks = [], requiredBlocks = [] } = settings;
  const names = blocks.map(([, block]) => nameOf(block));
  const refused = names.findIndex((name) => !allowedBlocks.includes(name));
  if (refused >= 0) return `${id} can't hold the block ${blocks[refused][0]}`;
  if ([promotion, ...Object.values(promotion.breakpoints ?? {})].some(({ text }) => text?.replace(BLOCK_LINE, '').trim())) {
    if (!allowedBlocks.includes('text')) return `${id} can't hold text`;
    names.push('text');
  }
  const missing = requiredBlocks.find((name) => !names.includes(name));
  if (missing) return `${id} needs the block ${missing}`;
  const [holder] = blocks.find(([, block]) => blockIdsOf(block).length) ?? [];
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
  const promotions = [...saved.values()].filter(isPromotion);
  if (changes.some(({ document }) => isBlockRow(document))) {
    const stored = await storage.list(ACCOUNT, { type: 'WebPageElement' });
    promotions.push(
      ...stored.filter((each) => isPromotion(each) && !saved.has(each['@id']) && blockIdsOf(each).some((id) => saved.has(id))),
    );
  }
  for (const promotion of promotions) {
    const settings = await promotionBlock(promotion);
    if (settings?.promotion) {
      const blocks = await Promise.all(
        blockIdsOf(promotion).map(async (id) => [id, saved.get(id) ?? (await storage.get(ACCOUNT, { id }))]),
      );
      const problem = problemOf(promotion, blocks, settings);
      if (problem) return problem;
    } else if (saved.has(promotion['@id'])) return `${promotion['@id']} is a promotion the site has no block for`;
  }
  return undefined;
}
