import colors from '@data/colors.json';
import { colorRoles } from '@site/colors';
import { completeColors } from '@morphemecms/cms/lib/dynamic-colors';
import { colorProblems, withMaterialNames, type Colors } from '@morphemecms/cms/lib/colors';
import { colorsOfScheme } from '@morphemecms/cms/lib/storage/colorFiles.mjs';
import { once } from '@morphemecms/cms/lib/requestOnce.mjs';
import { reading } from './content';
import type { PageColors } from './pageColors';

export type { PageColors };

const site = completeColors(withMaterialNames(colors as Colors), colorRoles);
const VISITOR = { kind: 'visitor' } as const;

const row = async (id: string) => {
  const found = await reading?.get(VISITOR, { id });
  if (found && !found.ok) throw new Error(found.error.message);
  return found?.value;
};

const shown = () =>
  once('colors', async () => {
    const id = (await row('site'))?.activeColorScheme?.['@id'];
    const scheme = id ? await row(id) : undefined;
    const stored = scheme && completeColors(colorsOfScheme(scheme) as Colors, colorRoles);
    return stored && !colorProblems(stored, Object.keys(colorRoles)).length ? stored : site;
  });

export const pageColors = async (_page: { path: string; pictures: (string | undefined)[] }): Promise<PageColors> => ({
  colors: await shown(),
});
