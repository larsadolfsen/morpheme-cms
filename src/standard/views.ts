import { appLooks } from './siteLooks';
import { blockViews as standardViews } from './themeBlocks';
import { scoped } from './appScope';
import { appIdOf, blockNameOf } from '../../lib/appId.mjs';
import type { Contract, View } from './view';
import { parseBlock } from '../../lib/blocks.mjs';
import { BLOCK_NAME } from '../../lib/itemList.mjs';
import { sideBlockOf } from '../../lib/side-block.mjs';
import { sideSetting } from '../../site/side';
import { withDynamic } from './dynamic';

const byType = <T>(found: Record<string, T>) => Object.fromEntries(Object.entries(found).map(([file, m]) => [blockNameOf(file), m]));

export const blockViews: Record<string, View<any>> = {
  ...standardViews,
  ...Object.fromEntries(Object.entries(appLooks.views).map(([file, m]) => [blockNameOf(file), scoped(appIdOf(file), m.default)])),
};

const dynamic = (loads: Record<string, Contract<any>>): Record<string, Contract<any>> =>
  Object.fromEntries(
    Object.entries(loads).map(([type, contract]) => [
      type,
      { ...contract, load: async (props, at) => contract.load(await withDynamic(type, props, at?.reading), at) },
    ]),
  );

export const blockLoads: Record<string, Contract<any>> = dynamic({
  ...byType(import.meta.glob<Contract<any>>('./*/load.ts', { eager: true })),
  ...byType(appLooks.loads),
});

export const sideBlock = (template: string): string | null =>
  sideBlockOf(template, sideSetting, (type) => blockLoads[type]?.beside === true);

const END = new RegExp(`<div data-block="(${BLOCK_NAME})"(?: data-props="[^"]*")?\\s*></div>\\s*$`);

export function endBlock(html: string): { type: string; props: Record<string, unknown>; html: string } | null {
  const end = html.match(END);
  if (!end || !blockLoads[end[1]]?.across) return null;
  const block = parseBlock(end[0]);
  if (!block || block.props.hidden) return null;
  return { type: end[1], props: block.props, html: html.replace(END, '') };
}
