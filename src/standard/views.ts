import { appLooks, themeViews } from './siteLooks';
import { scoped } from './appScope';
import { appIdOf } from '../../lib/appId.mjs';
import type { Contract, View } from './view';
import { parseBlock } from '../../lib/blocks.mjs';
import { sideBlockOf } from '../../lib/side-block.mjs';
import { sideSetting } from '../../site/side';
import { withDynamic } from './dynamic';

const byType = <T>(found: Record<string, T>) => Object.fromEntries(Object.entries(found).map(([file, m]) => [file.split('/').at(-2)!, m]));
const defaults = <T>(found: Record<string, { default: T }>) =>
  Object.fromEntries(Object.entries(byType(found)).map(([type, m]) => [type, m.default]));

export const blockViews: Record<string, View<any>> = {
  ...defaults(themeViews.standard),
  ...defaults(themeViews.own),
  ...Object.fromEntries(Object.entries(appLooks.views).map(([file, m]) => [file.split('/').at(-2)!, scoped(appIdOf(file), m.default)])),
};

const dynamic = (loads: Record<string, Contract<any>>): Record<string, Contract<any>> =>
  Object.fromEntries(
    Object.entries(loads).map(([type, contract]) => [
      type,
      { ...contract, load: async (props, at) => contract.load(await withDynamic(type, props), at) },
    ]),
  );

export const blockLoads: Record<string, Contract<any>> = dynamic({
  ...byType(import.meta.glob<Contract<any>>('./*/load.ts', { eager: true })),
  ...byType(appLooks.loads),
});

export const sideBlock = (template: string): string | null =>
  sideBlockOf(template, sideSetting, (type) => blockLoads[type]?.beside === true);

const END = /<div data-block="([\w-]+)"(?: data-props="[^"]*")?\s*><\/div>\s*$/;

export function endBlock(html: string): { type: string; props: Record<string, unknown>; html: string } | null {
  const end = html.match(END);
  if (!end || !blockLoads[end[1]]?.across) return null;
  const block = parseBlock(end[0]);
  if (!block || block.props.hidden) return null;
  return { type: end[1], props: block.props, html: html.replace(END, '') };
}
