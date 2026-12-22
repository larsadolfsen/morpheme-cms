import colors from '@data/colors.json';
import { colorRoles } from '@site/colors';
import { completeColors } from '@morphemecms/cms/lib/dynamic-colors';
import { withMaterialNames, type Colors } from '@morphemecms/cms/lib/colors';
import type { PageColors } from './pageColors';

export type { PageColors };

const site = completeColors(withMaterialNames(colors as Colors), colorRoles);

export const pageColors = async (_page: { path: string; pictures: (string | undefined)[] }): Promise<PageColors> => ({ colors: site });
