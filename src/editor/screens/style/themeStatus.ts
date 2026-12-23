import { t } from '../../../i18n';
import type { RepoFile } from '../../data/save/github';
import { theme } from '../../data/store/themes';
import { chosenTheme } from '../../../ThemeStore';

export const backToAppearance = { href: '#appearance', label: t.common.parts.appearance };

export function themeStatus(id: string, files: RepoFile[]): string | undefined {
  if (id === theme.id) return t.library.themeInUse;
  if (id === chosenTheme(files)) return t.library.themeNext;
}
