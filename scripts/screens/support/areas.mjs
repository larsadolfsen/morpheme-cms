import { select } from '../../../lib/affected.mjs';

export const AREAS = [
  'block-bar',
  'cards',
  'carousel',
  'choice-groups',
  'demo-names',
  'density',
  'files',
  'forms',
  'inline-blocks',
  'lists',
  'page-rows',
  'scroll-fields',
  'scroll-time-picker',
  'search-and-palette',
  'sections',
  'sheets',
  'site-checks',
  'start-screens',
  'tables',
  'text-bar',
  'type',
];

export const CORE_UNITS = [
  'screens 390',
  'screens 1280',
  'key states',
  'checkSaveKeyNoAutosave',
  'checkSpacingGrid 375',
  'checkSpacingGrid 1280',
];

const BLOCKS = ['inline-blocks', 'lists', 'cards', 'carousel', 'tables', 'sections', 'block-bar', 'page-rows', 'site-checks'];

const s = (names) => new RegExp(`^src/(?:editor/(?:[\\w-]+/)*)?(?:${names})\\.(?:tsx?|mjs|css)$`);

/** @type {Array<[RegExp, string[] | 'all' | 'none']>} */
export const RULES = [
  [/^\.github\/(workflows\/check\.yml|actions\/.+)$/, 'all'],
  [/^scripts\/ci-changes(\.test)?\.mjs$/, 'all'],
  [/^scripts\/(editor-screens|built-site|core-blocks-page|spacing-grid\.allow)\.mjs$/, 'all'],
  [/^scripts\/screens\/(support\/|order\.txt$)/, 'all'],
  [/^lib\/affected(\.test)?\.mjs$/, 'all'],
  [/^scripts\/screens-areas\.test\.mjs$/, 'all'],
  ...AREAS.map((a) => [new RegExp(`^scripts/screens/${a}\\.mjs$`), [a]]),
  [/^scripts\/(screens\/unit-times\.json|refresh-unit-times\.mjs)$/, 'none'],
  [/^scripts\/screens\//, 'all'],
  [/\.test\.(mjs|js|ts|tsx)$/, 'none'],
  [/^(lib\/fixtures|lib\/sandbox\/fixtures|worker\/fixtures|scripts\/fixtures)\//, 'none'],
  [/^(docs|\.claude|\.agents|\.changeset)\//, 'none'],
  [/^\.github\/workflows\/(publish|cache-fill|daily-full|delete-stale-branches|locked-files)\.yml$/, 'none'],
  [/^\.github\/(stale-branches(-unmerged)?\.txt|pull_request_template\.md)$/, 'none'],
  [
    /^(README|CLAUDE|AGENTS|SECURITY)\.md$|^LICENSE$|^skills-lock\.json$|^\.(prettierrc\.json|prettierignore|gitignore|gitattributes)$/,
    'none',
  ],
  [/^worker\//, 'none'],
  [/^gateway\.js$/, 'none'],
  [
    /^scripts\/(check-phosphor|check-web|check-editor-colors|check-colors|check-colors\.allow|check-css-values|check-css-values\.allow|check-density|check-color-roles|color-roles\.allow)\.mjs$/,
    'none',
  ],
  [/^scripts\/(phosphor|web)-allowlist\.json$/, 'none'],
  [/^scripts\/(a11y\.mjs|a11y-allowlist\.json)$/, ['start-screens']],
  [/^scripts\/check-a11y\.mjs$/, 'none'],
  [/^scripts\/accessibility\.mjs$/, 'none'],
  [/^scripts\/(keyboard\.mjs|keyboard-flows\.mjs|keyboard-allowlist\.json)$/, ['start-screens']],
  [/^scripts\/check-keyboard\.mjs$/, 'none'],
  [/^scripts\/(allowlist\.mjs|announce\.mjs|announce-flows\.mjs|announce-allowlist\.json)$/, ['start-screens']],
  [/^scripts\/check-announce\.mjs$/, 'none'],
  [/^scripts\/(css-tokens-allowlist|renamed-tokens)\.json$/, 'none'],
  [/^scripts\/(check-css-tokens|check-token-names|check-token-registry|check-release-notes|gen-token-registry)\.mjs$/, 'none'],
  [/^scripts\/check-(save-twice|unlisted|popup-focus|test-page|text-measure|preview)\.mjs$/, 'none'],
  [/^(release-notes\/|CHANGELOG\.md$)/, ['start-screens']],

  [/^src\/Inline(Table)\.tsx$/, ['tables', 'inline-blocks']],
  [/^src\/Inline(Cards|Testimonials|Posts)\.tsx$/, ['cards', 'inline-blocks', 'lists']],
  [/^src\/InlineCarousel\.tsx$/, ['carousel', 'cards', 'inline-blocks']],
  [/^src\/Inline(List|Expand|LiveList|Steps|Buttons|Notice|Video|Single)\.tsx$/, ['inline-blocks', 'lists']],
  [/^src\/(Inline\w*|inline\w*)\.(tsx?|mjs)$/, BLOCKS],
  [
    s(
      'Dashboard\\w*|AddWidget|WidgetSettings|Start\\w*|Updates\\w*|ReleaseNote\\w*|CmsVersion|cms\\w*|dashboard\\w*|start\\w*|widget\\w*|widgets/\\w+',
    ),
    ['start-screens'],
  ],
  [s('Library|Media\\w*|File\\w*|Redirects|Deleted|file\\w*|tagUses|mediaDelete|redirectData|bulkDelete'), ['files', 'sheets']],
  [s('CommandPalette|ShortcutsSheet|palette\\w*|shortcuts\\w*'), ['search-and-palette']],
  [s('textBar|textActions|styleMenu|styleKind|ToolSelect|TextSizeIcons'), ['text-bar']],
  [s('blockBar|blockActions\\w*|blockDrag|blockRow|SelectionBar|SelectionParts|MoveButtons|moveItem'), ['block-bar', 'page-rows']],
  [/^theme\/behaviors\/selectable\/(?!.*\.test\.)[^/]+\.(?:tsx?|mjs)$/, ['block-bar', 'page-rows']],
  [/^theme\/behaviors\/sortable\/(?!.*\.test\.)[^/]+\.mjs$/, ['block-bar', 'page-rows']],
  [/^src\/editor\/page-editor\/blockActionRules\.mjs$/, ['block-bar', 'page-rows']],
  [s('Section\\w*|section\\w*'), ['sections', 'page-rows']],
  [
    s('Sheet|CropView|LinkSheet|OwnListSheet|BlockSettings|liveSheet|sheetPlacement|sheetCopy|useSheetBack'),
    ['sheets', 'forms', 'block-bar', 'page-rows'],
  ],
  [s('EntryForm|FormFrame|DataForm|formSection\\w*'), ['forms', 'sheets']],
  [s('choiceSamples'), ['choice-groups']],
  [
    s('time-picker|timePicker|TimePicker|scroll-field|scrollField|ScrollField|scrollTime|PickerParts'),
    ['scroll-time-picker', 'scroll-fields'],
  ],
  [/^src\//, 'all'],

  [/^theme\/blocks\//, BLOCKS],
  [/^theme\/(screenshots\/|LICENSE$)/, 'none'],
  [/^theme\//, 'all'],

  [/^demo\/src\/content\/pages\/blocks-[\w-]+\.md$/, BLOCKS],
  [/^demo\/(src\/content\/pages\/typography\.md|public\/demo-type\.js)$/, ['type']],
  [/^demo\/public\/demo-names\.js$/, ['demo-names']],
  [/^demo\//, 'all'],

  [/^lib\/sandbox\//, ['page-rows']],
  [/^lib\//, 'all'],

  [/^(pages|site|defaults|icons|starter|bin|scripts)\//, 'all'],
  [/^(astro\.mjs|client\.d\.ts|package\.json|package-lock\.json|\.npmrc|wrangler\.jsonc|tsconfig\.types\.json)$/, 'all'],
];

/**
 * What a pull request's changed paths ask of the screens check: `all`, or the areas to run besides the core set.
 * @param {string[]} paths
 */
export function screensSelection(paths) {
  return select(paths, RULES);
}

/**
 * `areas=` for CI and `--areas`: `all`, or the comma list of areas (empty when only the core set must run: `none`).
 * @param {string[]} paths
 */
export function areasArg(paths) {
  const r = screensSelection(paths);
  if (r.all) return 'all';
  return r.areas.length ? r.areas.join(',') : 'none';
}
