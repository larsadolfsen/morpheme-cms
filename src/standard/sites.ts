import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
import { blockViews } from './views';

const [{ default: BlockSite }] = Object.values(import.meta.glob<{ default: AstroComponentFactory }>('./BlockSite.astro', { eager: true }));

export const blockSites: Record<string, AstroComponentFactory> = Object.fromEntries(
  Object.keys(blockViews).map((type) => [type, BlockSite]),
);
