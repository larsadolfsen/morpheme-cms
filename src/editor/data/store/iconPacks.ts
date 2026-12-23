import { packInUse, packTheme, themePackId } from '../../../../site/iconPacks.mjs';
import { STANDARD_THEME } from '../../../store';
import { theme, themes } from './themes';

export type IconPack = {
  id: string;
  name: string;
  author: string;
  license: string;
  version?: string;
  url?: string;
  theme?: string;
  includes?: { name: string; author: string; license: string; licenseFile: string; icons: string[] }[];
  samples: string[];
};

const SAMPLES = ['home', 'search', 'calendar_today', 'mail', 'favorite'];

type Manifest = Omit<IconPack, 'id' | 'theme' | 'samples'>;
const manifests = import.meta.glob<Manifest>(
  ['@icons/*/pack.json', '/src/icon-packs/*/pack.json', '/src/themes/*/icon-packs/*/pack.json'],
  {
    eager: true,
    import: 'default',
    exhaustive: true,
  },
);
const files = import.meta.glob<string>(
  [
    '@icons/*/{home,search,calendar_today,mail,favorite}.svg',
    '/src/icon-packs/*/{home,search,calendar_today,mail,favorite}.svg',
    '/src/themes/*/icon-packs/*/{home,search,calendar_today,mail,favorite}.svg',
  ],
  { eager: true, query: '?raw', import: 'default', exhaustive: true },
);
const chosen = import.meta.glob<{ pack?: string }>('/src/data/icons.json', { eager: true, import: 'default' })['/src/data/icons.json'];

const idOf = (path: string) => {
  const own = path.match(/\/themes\/([^/]+)\/icon-packs\/([^/]+)\//);
  return own ? themePackId(own[1], own[2]) : path.split('/').at(-2)!;
};
const folderOf = (path: string) => path.slice(0, path.lastIndexOf('/') + 1);

export const iconPacks: IconPack[] = Object.entries(manifests)
  .map(([path, m]) => {
    const id = idOf(path);
    const folder = folderOf(path);
    const pack: IconPack = {
      id,
      name: m.name,
      author: m.author,
      license: m.license,
      samples: SAMPLES.map((name) => files[`${folder}${name}.svg`]).filter(Boolean),
    };
    if (m.version) pack.version = m.version;
    if (m.url) pack.url = m.url;
    if (m.includes?.length) pack.includes = m.includes;
    const from = packTheme(id);
    if (from) pack.theme = from;
    return pack;
  })
  .sort((a, b) => a.name.localeCompare(b.name));

const installed = iconPacks.map((p) => p.id);
const standard = themes.find((x) => x.id === STANDARD_THEME);

export const packOfTheme = (id: string): string =>
  packInUse({ chosen: undefined, theme: id, icons: themes.find((x) => x.id === id)?.icons, standardIcons: standard?.icons, installed });

export const iconPack: string = packInUse({
  chosen: chosen?.pack,
  theme: theme.id,
  icons: theme.icons,
  standardIcons: standard?.icons,
  installed,
});
