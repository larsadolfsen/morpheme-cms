import { appIdOf, scopeAttr } from '../lib/appId.mjs';

type Script = () => void;
type Load = () => Promise<Script>;

const USED_BY: Record<string, string> = {
  cards: '[data-cards-filter], [data-cards-lightbox]',
  carousel: '[data-carousel-block]',
  expand: 'details.mo-list__item-expand',
  list: '.mo-block-more',
  menutabs: '.mo-block-menutabs',
  'components/popup': 'dialog[data-popup]',
  'ui/bottomSheet': '[data-bottom-sheet-standard]',
  'ui/carousel': '[data-carousel]',
  'ui/checkbox': '[data-indeterminate]',
  'ui/copyLink': '[data-copy-link]',
  'ui/datePicker': '[data-date-picker]',
  'ui/dropdownMenu': '[data-dropdown-menu]',
  'ui/fabMenu': '[data-fab-menu]',
  'ui/navigationRail': '[data-navigation-rail]',
  'ui/scrollField': '[data-scroll-field]',
  'ui/search': '[data-search]',
  'ui/sideSheet': '[data-side-sheet-open]',
  'ui/slider': '[data-slider]',
  'ui/snackbar': 'template[data-snackbar]',
  'ui/splitButton': '[data-split-button]',
  'ui/tabs': '.mo-tabs[role="tablist"]',
  'ui/textField': '[data-text-field], .mo-text-field:has([data-error])',
  'ui/timePicker': '[data-time-picker]',
  'ui/toolbar': '.mo-toolbar[role="toolbar"]',
  'ui/tooltip': '[data-tooltip]',
};

const byType = (found: Record<string, Load>) =>
  Object.fromEntries(Object.entries(found).map(([file, load]) => [file.split('/').at(-2)!, load]));

const byFile = (found: Record<string, Load>) =>
  Object.fromEntries(Object.entries(found).map(([file, load]) => [file.split('/').slice(-2).join('/').replace('.script.ts', ''), load]));

const themeScripts: Record<string, Load> = {
  ...byType(import.meta.glob<Script>('@saturn/blocks/*/script.ts', { import: 'default' })),
  ...byType(import.meta.glob<Script>('@theme/blocks/*/script.ts', { import: 'default' })),
  ...byFile(import.meta.glob<Script>('@saturn/{ui,components}/*.script.ts', { import: 'default' })),
  ...byFile(import.meta.glob<Script>('@theme/{ui,components}/*.script.ts', { import: 'default' })),
};

const appScripts = import.meta.glob<Script>(['/src/apps/*/blocks/*/script.ts', '/src/apps/*/*/script.ts'], { import: 'default' });

const scripts: [string, Load][] = [
  ...Object.entries(themeScripts).map(([name, load]): [string, Load] => [USED_BY[name] ?? '*', load]),
  ...Object.entries(appScripts).map(([file, load]): [string, Load] => [scopeAttr(appIdOf(file)), load]),
];

export async function runPageScripts() {
  const used = scripts.filter(([selector]) => document.querySelector(selector));
  const loaded = await Promise.allSettled(used.map(([, load]) => load()));
  loaded.forEach((script) => (script.status === 'fulfilled' ? queueMicrotask(script.value) : reportError(script.reason)));
}
