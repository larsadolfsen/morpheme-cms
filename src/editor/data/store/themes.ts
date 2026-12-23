import chosen from '@data/theme.json';
import { STANDARD_THEME, type StoreRecord } from '../../../store';
import type { ThirdParty } from './licenseData';
import type { Category } from '../../../../lib/storeCategories.mjs';

export type ThemeInfo = {
  id: string;
  name: string;
  version: string;
  author: string;
  icon: string;
  license: string;
  thirdParty: ThirdParty[];
  category?: Category;
  subcategory?: string;
  icons?: string;
  motion?: string;
  templates?: string[];
  description?: Record<string, string>;
  highlights?: Record<string, string[]>;
  screenshots: { key: string; src: string }[];
  inStore?: boolean;
  store?: StoreRecord;
  accessibility?: unknown;
};

const asStandard = <T>(found: Record<string, T>) =>
  Object.fromEntries(Object.entries(found).map(([path, v]) => [`/src/themes/${STANDARD_THEME}/${path.split('/theme/').pop()}`, v]));
type Manifest = Omit<ThemeInfo, 'id' | 'screenshots' | 'inStore' | 'store' | 'accessibility'> & { store?: boolean };
const manifests = {
  ...asStandard(import.meta.glob<Manifest>('@saturn/theme.json', { eager: true, import: 'default' })),
  ...import.meta.glob<Manifest>('/src/themes/*/theme.json', { eager: true, import: 'default' }),
};
const statements = {
  ...asStandard(import.meta.glob<unknown>('@saturn/accessibility.json', { eager: true, import: 'default' })),
  ...import.meta.glob<unknown>('/src/themes/*/accessibility.json', { eager: true, import: 'default' }),
};
const records = import.meta.glob<StoreRecord>('/src/themes/*/store.json', { eager: true, import: 'default' });
const images = {
  ...asStandard(import.meta.glob<string>('@saturn/screenshots/*.jpg', { eager: true, query: '?url', import: 'default' })),
  ...import.meta.glob<string>('/src/themes/*/screenshots/*.jpg', { eager: true, query: '?url', import: 'default' }),
};
const idOf = (path: string) => path.split('/')[3];

const screenshotsOf = (id: string) =>
  Object.entries(images)
    .filter(([path]) => idOf(path) === id)
    .map(([path, src]) => ({
      name: path
        .split('/')
        .pop()!
        .replace(/\.jpg$/, ''),
      src,
    }))
    .sort((a, b) => parseInt(a.name) - parseInt(b.name))
    .map(({ name, src }) => ({ key: name.replace(/^\d+-/, ''), src }));

export const themes: ThemeInfo[] = Object.entries(manifests)
  .map(([path, m]) => ({
    id: idOf(path),
    name: m.name,
    version: m.version,
    author: m.author,
    icon: m.icon,
    license: m.license,
    thirdParty: m.thirdParty,
    ...(m.category ? { category: m.category } : {}),
    ...(m.subcategory ? { subcategory: m.subcategory } : {}),
    ...(m.icons ? { icons: m.icons } : {}),
    ...(m.motion ? { motion: m.motion } : {}),
    ...(m.templates ? { templates: m.templates } : {}),
    description: m.description,
    highlights: m.highlights,
    screenshots: screenshotsOf(idOf(path)),
    ...(m.store ? { inStore: true } : {}),
    ...(statements[`/src/themes/${idOf(path)}/accessibility.json`]
      ? { accessibility: statements[`/src/themes/${idOf(path)}/accessibility.json`] }
      : {}),
    ...(records[`/src/themes/${idOf(path)}/store.json`] ? { store: records[`/src/themes/${idOf(path)}/store.json`] } : {}),
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const theme: ThemeInfo = themes.find((x) => x.id === chosen.theme)!;
