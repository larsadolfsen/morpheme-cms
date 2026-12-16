export const THEME_PACKS_FOLDER = 'icon-packs';

export const STORE_PACKS_FOLDER = 'src/icon-packs';

export const ICON_PACK_FILE = 'pack.json';

export const ICON_PACK_LICENSE = 'LICENSE';

export const SYSTEM_PACKS = ['material-symbols'];

export const RETIRED_PACKS = ['phosphor', 'lucide'];

export const isStorePack = (id) => /^icons_[0-9a-f]{16}$/.test(id);

export const themePackId = (theme, pack) => `${theme}/${pack}`;

export const packTheme = (id) => (id.includes('/') ? id.split('/')[0] : undefined);

export const themePack = (theme, name, own) => (own ? themePackId(theme, name) : name);

export function packInUse({ chosen, theme, icons, standardIcons, installed }) {
  const id =
    typeof chosen === 'string' && chosen
      ? chosen
      : (() => {
          const name = icons ?? standardIcons;
          return themePack(theme, name, installed.includes(themePackId(theme, name)));
        })();
  return RETIRED_PACKS.includes(id) || (isStorePack(id) && !installed.includes(id)) ? 'material-symbols' : id;
}
