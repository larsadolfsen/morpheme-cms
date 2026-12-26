import type { RepoFile } from '../../data/save/github';
import { themes, theme } from '../../data/store/themes';
import { chosenTheme, chosenPack } from '../../../ThemeStore';
import type { Part } from '../../../schema';
import { t } from '../../../i18n';
import { icons, appearance, groups, backFrom } from '../../data/settings/site';
import { iconPacks } from '../../data/store/iconPacks';
import { sideChoicesOf, sideSettingOf } from '../../../SideColumn';
import { motionOf } from './motionOf';
import { Parts } from '../settings/parts';
import { shownMode } from '../../../theme';
import { colorsOf } from '../../../Colors';
import { ColorSwatches } from '../../../ui';

export function Theme({ files }: { files: RepoFile[] }) {
  const chosen = themes.find((x) => x.id === chosenTheme(files)) ?? theme;
  const parts: Part[] = [
    { id: 'theme-store', label: t.common.parts.themeStore, icon: icons['theme-store'] },
    { id: 'themes', label: t.common.parts.themes, icon: icons.themes, detail: chosen.name },
    ...appearance,
  ];
  const placed = (id: string) => groups.some((g) => g.ids.includes(id));
  if (!placed('header')) parts.splice(1, 0, { id: 'header', label: t.common.parts.header, icon: icons.header, href: '#global/header' });
  if (!placed('footer')) parts.splice(2, 0, { id: 'footer', label: t.common.parts.footer, icon: icons.footer, href: '#global/footer' });
  if (!placed('side-column'))
    parts.push({
      id: 'side-column',
      label: t.common.parts.sideColumn,
      icon: icons['side-column'],
      href: '#global/side-column',
      detail: sideChoicesOf(files).find((x) => x.type === sideSettingOf(files))?.label ?? t.library.sideNone,
    });
  if (!placed('style-color') && !placed('colors'))
    parts.push({
      id: 'colors',
      label: t.common.parts.styleColor,
      icon: icons.colors,
      href: '#style/color',
      trailing: <ThemeColors files={files} />,
    });
  if (!placed('style-icons'))
    parts.push({
      id: 'icons',
      label: t.common.parts.styleIcons,
      icon: icons['style-icons'],
      href: '#style/icons',
      detail: iconPacks.find((x) => x.id === chosenPack(files))?.name,
    });
  if (!placed('style-motion'))
    parts.push({
      id: 'motion',
      label: t.common.parts.motion,
      icon: icons.motion,
      href: '#style/motion',
      detail: t.library.motionSchemes[motionOf(files)],
    });
  return <Parts title={t.common.parts.appearance} route="appearance" parts={parts} back={backFrom('appearance')} />;
}

function ThemeColors({ files }: { files: RepoFile[] }) {
  const mode = shownMode();
  const colors = colorsOf(files)[mode];
  return (
    <ColorSwatches colors={['accent', 'secondary', 'tertiary'].map((n) => colors[n])} label={t.colors.pages.swatches(t.colors[mode])} />
  );
}
