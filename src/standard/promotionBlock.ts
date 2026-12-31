import { blockNameOf } from '../../lib/appId.mjs';
import type { BlockDefinition } from '../blocks';

const definitions = Object.fromEntries(
  Object.entries(import.meta.glob<BlockDefinition>('/src/apps/*/blocks/*/index.tsx', { import: 'default' })).map(([file, load]) => [
    blockNameOf(file),
    load,
  ]),
);

export const promotionBlock = async ({ blockType }: { blockType?: string }): Promise<BlockDefinition | undefined> =>
  blockType === undefined ? undefined : definitions[blockType]?.();
