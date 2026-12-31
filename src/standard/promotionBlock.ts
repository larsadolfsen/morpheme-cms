import { blockNameOf } from '../../lib/appId.mjs';
import { promotionBlockName } from '../../lib/promotions.mjs';
import type { BlockDefinition } from '../blocks';

const files = {
  ...import.meta.glob<BlockDefinition>('./*/index.tsx', { import: 'default' }),
  ...import.meta.glob<BlockDefinition>('/src/apps/*/blocks/*/index.tsx', { import: 'default' }),
};
const definitions = Object.fromEntries(Object.entries(files).map(([file, load]) => [blockNameOf(file), load]));

export const promotionBlock = async (promotion: { blockType?: string; componentType?: string }): Promise<BlockDefinition | undefined> =>
  definitions[promotionBlockName(promotion) ?? '']?.();
