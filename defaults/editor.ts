import type { Part, PartScreen } from '../src/schema';
import { site } from '../site/site';
import { privacy } from '@site/privacy';
import { internalLinks } from '@site/internalLinks';

import { config } from '@site/config';
export { config };
import { collections, standardPageFieldsOf } from '@site/collections';
import { drawActionBar, drawPopup } from '@site/popup';
import { materialIcon, type IconComponent as Icon } from '../src/icon';

const promotions = collections.find((c) => c.id === 'popups');
if (promotions?.kind === 'folder') {
  promotions.draws = { standard: (values, data) => drawPopup(values, data), bookingbar: drawActionBar };
  promotions.drawPart = drawPopup;
}
export { collections };
export { companyParts } from '@site/company';
export { blockParts } from '@site/blockTexts';
export { countsOf, keptBy, relationsOf, siteProblems, testimonialsOf, usedBy, usesOf, whatIsAt, type Use } from '@site/rules';
export { siteOf, type SiteData } from '@site/sitedata';
export { everyFixedPage, fixedPages, Texts, type Props } from '@theme/editor/previews';
export { HEADINGS as headingLooks, LOOKS as sectionLooks } from '@theme/editor/looks.mjs';
export { frontLeads, standardPages, standardPaths, type StandardPage } from '@site/standardPages';
export { colorFields, colorPairs, colorRoles, defaultColors } from '@site/colors';

export const partScreens: PartScreen[] = [privacy];

export const seoParts = [internalLinks];

export const siteName = site.name;

export const sharing = { name: site.name, description: site.description, image: site.portrait };

export const icons: Record<string, Icon> = {
  home: materialIcon('speed'),
  blog: materialIcon('newspaper'),
  pages: materialIcon('description'),
  header: materialIcon('web'),
  menu: materialIcon('list'),
  'mobile-menu': materialIcon('mobile'),
  tags: materialIcon('sell'),
  popups: materialIcon('campaign'),
  company: materialIcon('apartment'),
  content: materialIcon('article'),
  global: materialIcon('language'),
  style: materialIcon('palette'),
  settings: materialIcon('settings'),
  blocks: materialIcon('grid_view'),
  files: materialIcon('folder'),
  privacy: materialIcon('verified_user'),
  lists: materialIcon('checklist'),
  footer: materialIcon('splitscreen'),
  seo: materialIcon('search'),
  redirects: materialIcon('signpost'),
  appearance: materialIcon('brush'),
  'block-settings': materialIcon('toggle_on'),
  apps: materialIcon('extension'),
  appstore: materialIcon('storefront'),
  'installed-plugins': materialIcon('extension'),
  'installed-connectors': materialIcon('share'),
  'installed-themes': materialIcon('palette'),
  'theme-store': materialIcon('storefront'),
  morpheme: materialIcon('stars'),
  developer: materialIcon('build'),
  caching: materialIcon('build'),
  components: materialIcon('shapes'),
  licenses: materialIcon('workspace_premium'),
  assistants: materialIcon('forum'),
  themes: materialIcon('palette'),
  colors: materialIcon('palette'),
  logo: materialIcon('sticker'),
  'icon-packs': materialIcon('sentiment_satisfied'),
  motion: materialIcon('airwave'),
  'side-column': materialIcon('left_panel_open'),
  parts: materialIcon('shapes'),
  'style-color': materialIcon('palette'),
  'style-elevation': materialIcon('layers'),
  'style-icons': materialIcon('emoji_symbols'),
  'style-motion': materialIcon('airwave'),
  'style-shape': materialIcon('shapes'),
  'style-spacing': materialIcon('space_bar'),
  'style-typography': materialIcon('text_fields'),
};

export const appearance: Part[] = [
  {
    id: 'default-pages',
    label: 'Default pages',
    icon: materialIcon('house'),
    file: config.standardPages,
    fields: standardPageFieldsOf('front', 'blog', 'notFound', 'contact'),
    rows: true,
  },
];

export const groups: { id: string; title: string; href?: string; flat?: boolean; ids: string[] }[] = [
  { id: 'home', title: 'Dashboard', href: '#', ids: [] },
  {
    id: 'content',
    title: 'Content',
    ids: ['pages', 'blog', 'lists', 'popups', 'tags', 'files', internalLinks.id, 'redirects'],
  },
  { id: 'company', title: 'Business', ids: ['logo', 'company'] },
  {
    id: 'style',
    title: 'Style',
    ids: ['style-color', 'style-elevation', 'style-icons', 'style-motion', 'style-shape', 'style-spacing', 'style-typography'],
  },
  { id: 'global', title: 'Globals', ids: ['header', 'menu', 'footer', 'side-column', 'blocks'] },
  { id: 'apps', title: 'Apps', flat: true, ids: ['appstore', 'installed-connectors', 'installed-plugins', 'installed-themes'] },
];

export const settings: string[] = ['appearance', 'assistants', 'block-settings', 'caching', 'components', 'morpheme', 'privacy'];

export const lists: string[] = [];

export const header = ['menu', 'mobile-menu', 'header-button'];
