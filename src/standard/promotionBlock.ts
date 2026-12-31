import { blockNameOf } from '../../lib/appId.mjs';
import { promotionBlockName } from '../../lib/promotions.mjs';
import type { BlockDefinition } from '../blocks';

const definitions = Object.fromEntries(
  Object.entries(import.meta.glob<BlockDefinition>(['./*/index.tsx', '/src/apps/*/blocks/*/index.tsx'], { import: 'default' })).map(
    ([file, load]) => [blockNameOf(file), load],
  ),
);

export const promotionBlock = async (promotion: { blockType?: string; componentType?: string }): Promise<BlockDefinition | undefined> =>
  definitions[promotionBlockName(promotion) ?? '']?.();
