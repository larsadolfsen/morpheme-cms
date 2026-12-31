import { appIdOf, scopeAttr } from '../lib/appId.mjs';

type Script = () => void;
type Load = () => Promise<Script>;

const USED_BY: Record<string, string> = {
  'filterable/filterable': '[data-filterable]',
  'components/actionBar': '.mo-action-bar',
  'components/popup': 'dialog[data-popup]',
  'components/promotions': 'dialog[data-promotion]',
  'ui/bottomSheet': '[data-bottom-sheet-standard]',
  'ui/carousel': '[data-carousel]',
  'ui/checkbox': '[data-indeterminate]',
  'ui/copyText': '[data-copy-text]',
  'ui/dataTable': '[data-table-source]',
  'ui/datePicker': '[data-date-picker]',
  'ui/dropdownMenu': '[data-dropdown-menu]',
  'ui/fabMenu': '[data-fab-menu]',
  'ui/lightbox': 'dialog[data-lightbox]',
  'ui/list': 'details.mo-list__item-expand, [data-list-more]',
  'ui/navigationRail': '[data-navigation-rail]',
  'ui/scrollField': '[data-scroll-field]',
  'ui/search': '[data-search]',
  'ui/sideSheet': '[data-side-sheet-open]',
  'ui/slider': '[data-slider]',
  'ui/snackbar': 'template[data-snackbar]',
  'ui/splitButton': '[data-split-button]',
  'ui/submenu': '.mo-tabs [popovertarget]',
  'ui/tabs': '.mo-tabs__tab[aria-current], .mo-tabs[role="tablist"]',
  'ui/textField': '[data-text-field], .mo-text-field:has([data-error])',
  'ui/timePicker': '[data-time-picker]',
  'ui/toolbar': '.mo-toolbar[role="toolbar"]',
  'ui/tooltip': '*',
  'ui/video': 'a[data-video]',
};

const nameOf = (file: string) =>
  file.endsWith('/script.ts') ? file.split('/').at(-2)! : file.split('/').slice(-2).join('/').replace('.script.ts', '');

const byName = (found: Record<string, Load>) =>
  Object.fromEntries(Object.entries(found).map(([file, load]) => [nameOf(file), { file, load }]));

const standard = byName(
  import.meta.glob<Script>(
    ['@saturn/blocks/*/script.ts', '@saturn/{ui,components}/*.script.ts', '@saturn/behaviors/filterable/*.script.ts'],
    { import: 'default' },
  ),
);
const theme = byName(import.meta.glob<Script>(['@theme/blocks/*/script.ts', '@theme/{ui,components}/*.script.ts'], { import: 'default' }));

const appScripts = import.meta.glob<Script>(['/src/apps/*/blocks/*/script.ts', '/src/apps/*/*/script.ts'], { import: 'default' });

const scripts: [string, Load][] = [
  ...Object.entries({ ...standard, ...theme }).map(([name, { file, load }]): [string, Load] => [
    file === standard[name]?.file ? (USED_BY[name] ?? '*') : '*',
    load,
  ]),
  ...Object.entries(appScripts).map(([file, load]): [string, Load] => [scopeAttr(appIdOf(file)), load]),
];

export async function runPageScripts() {
  const used = scripts.filter(([selector]) => document.querySelector(selector));
  const loaded = await Promise.allSettled(used.map(([, load]) => load()));
  loaded.forEach((script) => (script.status === 'fulfilled' ? queueMicrotask(script.value) : reportError(script.reason)));
}
