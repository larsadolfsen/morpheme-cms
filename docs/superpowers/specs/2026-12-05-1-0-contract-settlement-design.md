# 1.0 contract settlement (design for 0.19.13)

**Status:** approved by the owner, 5 Dec 2026 ("Approved contract"), after its review (first review 5 Dec 2026: 3 blockers, 12 majors; changes review: 1 blocker, 2
majors, 6 nits; changes review 2: 1 major, 4 nits; changes check 3: 1 major; changes check 4: 1 nit; all adopted or answered, see the
report). Written by Architect 15, 5 Dec 2026, from the sweep of every contract change the roadmap planned after the freeze
(`sweep-1-0-contracts`, Architect (7), 4 Dec 2026) and the owner's answers. No code here. Path when merged:
`docs/superpowers/specs/2026-12-05-1-0-contract-settlement-design.md`. It is the second spec of 0.19.13, beside
`specs/2026-12-04-0-19-13-contracts-design.md` (approved 4 Dec 2026), and is built in the same version.

**Goal:** after 0.19.13 no planned change breaks a site, a theme, an app or an icon pack: from 0.20.0 the contract only grows (owner, 4
Dec 2026: 1.0 right after 0.27, the contract frozen from 0.20 Safe updates; roadmap, note of 4 Dec 2026), so everything the roadmap would
otherwise rename, move or require later is settled now.

**The rule it applies** (owner, 4 Dec 2026: "this also means that we need to remove all future contracts that are planned to be solved
before 0.20 goes live into 1"): a planned change that renames, moves, removes or newly requires something a site, theme, app or pack
stores or uses is made now; one that only adds (a new optional key, token, setting or file) is left where the roadmap has it. Nothing is
migrated and nothing old is kept (`CLAUDE.md`, *No backwards compatibility, no fallback*): the demo, the starter and the tests change in
the same pull request; Venus, the store apps and Sara's app in 0.19.16 (until then they fail `check:themes` and `check:content` against
0.19.13's CMS, as expected). Version numbers below are the roadmap's after its note of 4 Dec
2026 (1.1 Forms … 1.13 hosting).

## 1. Mechanism

1. **Unknown optional keys are ignored** (owner, 4 Dec 2026, sweep A1: "A"), at every depth of every object the CMS reads from
   `app.json`, `theme.json` and `pack.json` (`mcp`, media providers, settings), and so are an unknown read scope (`READ_SCOPES`,
   `lib/appManifest.mjs:23,165`) and an unknown hook name. A known key with a wrong value still fails. Today only `app.json` refuses
   unknown keys (`docs/app-contract.md:53`; `lib/appManifest.mjs:83,126`; `lib/mediaProviders.mjs:63,98`); `lib/appManifest.test.mjs:23`
   changes to assert the new rule. The contract number rises only on a rename or a removal (`lib/contracts.mjs`).
2. **A minimum CMS version.** The three files get the optional key `cms`, a version range (`">=1.3.0"`), checked when an item is
   installed and by `check:content`: an item that needs a later key is refused with its reason instead of half-working.
3. **What a planned feature adds is an optional key with a default**, so these need nothing now: B8 (new colour roles), B9 and 1.1
   (forms), C17 (page transitions; the base theme's new type and shape token names), D19 (1.6: the sandbox's `worker` key, `env` stubs,
   server hosts beside `csp`), D20 (storage; `uses` and `needs` beside `provides`), D23 (`locked` lists, a provider's auth field, roles
   beside `canEdit`). A Cloudflare binding a later feature needs (1.1 Forms' storage) is optional: without it the feature is off and the
   editor says what to add; 0.20.0's update design says how an update adds it.
4. **One raise.** `THEME_API`, `APP_API` and `ICON_PACK_API` rise once, in the last step of 0.19.13, after both specs' other steps. The
   first spec's step 9 moves there (a one-line change to that spec in step 1).

## 2. Content

1. **The FAQ block** (owner, 4 Dec 2026, B2: "Yes, now in 0.19.13"). The FAQ is a standard block of its own, type `faq`, with the
   Expandable list's item fields (questions and answers with Markdown answers); its contract in `src/standard/faq/`, its look in
   `theme/blocks/faq/`, its demo page `/blocks/faq/`, and `CLAUDE.md`'s *The standard blocks* and `editorBlocks()` in
   `scripts/demo-blocks.mjs`. *List - Expand* loses *Mark as FAQ* (`faq`, `src/standard/expand/index.tsx:49`). The CMS gathers the FAQPage
   structured data from a page's or post's `faq` blocks itself, in `theme/layouts/Base.astro` (which already writes the structured data),
   instead of in `PageLayout.astro:67-71`, a file a theme may replace; so every layout and posts give it. The demo's four pages with `faq:
   true` (`home.md`, `contact.md`, `app-store.md`, `blocks-lists.md`) move to `faq` blocks in the same pull request. 0.23.4 only adds
   editing features.
2. **Looks are `styles` and `style`** (owner, 4 Dec 2026, B3: "Yes, 0.19.13"). Cards (`src/standard/cards/index.tsx:44`), List and the
   Expandable list (`src/standard/rows/listParts.ts:90-91`, `src/standard/expand/index.tsx:57`) and Carousel
   (`src/standard/carousel/index.tsx:81`) move their `design` field to the block's `styles` and the stored prop `style`, WordPress's shape,
   as 0.19.12 does for Blog posts and Testimonials. Every block saves its look one way; the base theme (0.27.3) only redraws the looks.
3. **Price cards and Testimonials stay standard blocks** (owner, 5 Dec 2026: "keep aa block", confirmed the same day as "keep them
   standard blocks"). This replaces the owner's "Yes" of 4 Dec 2026 to making them apps before 1.0, after the review found that
   Testimonials is a content type, not only a block (`site/testimonials.ts`, `src/data/testimonials/`, `testimonialsPath` and
   `lists.testimonials` in `site/defineSite.mjs:52,75,131,162`, home's `testimonials` section in `site/home.ts:18`,
   `defaults/collections.ts`, its own editor screens, the public imports `lib/public-imports.mjs:39-46`), and that a theme may style only
   standard blocks (`site/theme.mjs:313`). Nothing changes: both stay in `CLAUDE.md`'s *The standard blocks* and `editorBlocks()`, and
   Material and Venus keep styling them.
4. **The Table on the shared item** (B5). The 0.24.1 table design (`specs/2026-11-13-table-md2-design.md`) is rewritten on 0.19.12's item
   and `columns` before 0.24.1 is built; its column kinds, sorting, sticky header, density, pagination and search are optional additions.
5. **A block's type per window size** (B6; owner, 23 Nov 2026, 0.23.1: "every part that can change type does so per size with the same
   data"). The type a block saves stays the type at the smallest window; 0.23.1 adds an optional map of the type per M3 window size class
   (medium, expanded, large, extra-large) beside it. A block without the map is one type at every size, as today.
6. **No old shapes in 0.19.12** (owner, 4 Dec 2026, B12: "We don't do backwards compat"). The shared item's spec
   (`specs/2026-12-03-shared-item-design.md`) loses section 6's migration and section 7's two-shape compatibility (deprecated
   `LinkCardProps`/`ListRowProps` fields, functions taking both shapes, `view.layout`/`view.design` filled from `style`), and its 12.4 text
   that Cards' and List's `design` "stay their own fields … left for the base theme" becomes "moved to `styles` in 0.19.13 (settlement
   spec 2.2)", before PM 0.19.12 gets it; the changes are reviewed again.
7. **Languages** (owner, 4 Dec 2026, B10: "Yes"). A site's pages, posts and their addresses today are its main language and never move. A
   translation (4.1) is an extra file linked to its page, with its own address under `/<language>/`. A site with one language never sees
   any of it. Written into `docs/app-contract.md` (what `reads` gives) and the roadmap's 4.1.
8. **Colours** (B7): no contract change (owner, 4 Dec 2026: "I don't think this changes the contract. Only the colors."). Themes and apps
   read the colour tokens; `style.json`'s colour keys (first spec) only grow.

## 3. Themes

1. **A theme names its parent** (owner, 5 Dec 2026, C13: "Parent is a good idea"). `theme.json` gets `parent`, the id of the theme it
   builds on (WordPress's parent and child themes). Material, and later the base theme, are the only themes without one; every other
   theme without `parent` fails `themeProblems` (`site/theme.mjs:286`). A parent is a theme in the package: Material, and the base theme
   from 0.27.3; allowing other parents later only adds. What a theme leaves out comes from its parent instead of from the
   fixed `STANDARD_THEME` (`site/theme.mjs:44`), in every place that assumes it: `THEME_FILES` and the `@theme` fallback of the theme
   plugin, `importProblem` (`site/theme.mjs:92-104`: a theme's `global.css` imports its parent's `global.css`; for Material that stays
   `@import '@morphemecms/cms/theme/styles/global.css'`), the block-look globs (`src/standard/siteLooks.ts:11`,
   `src/standard/themeBlocks.ts:11`) and the standard-block rule (`site/theme.mjs:313`). The skill `theme` says: a theme must have the look
   of every standard block "by tokens, its own CSS or its parent".
2. **Material's id is `material`** (owner, 5 Dec 2026: "Fix naming", then "Yes"). Every `saturn` id becomes `material`
   (`git grep -n -w saturn -- ':!docs/superpowers' ':!demo/src/content' ':!demo/public' ':!demo/src/data/files' ':!demo/README.md'`),
   including `src/themes.ts`, the editor's address `appearance/themes/material`, `starter/src/data/theme.json`, the scripts, `README.md` and
   the skill `theme`. The id `material` is reserved: `themeProblems` refuses a site's own theme in `src/themes/material/`. The internal
   import alias `@saturn/…` (`site/theme.mjs:436-441`, `starter/tsconfig.json:14`, `site/blockScripts.ts`, `site/motion.ts`,
   `lib/licenses.mjs`) goes: the CMS imports Material's files by the package path `@morphemecms/cms/theme/…`, as themes already do. There is
   no `@material/…` alias: it would shadow the npm package `@material/material-color-utilities` (`package.json`,
   `lib/dynamic-colors.ts:36`). The same day, `morpheme-website`'s `src/data/theme.json` and the store's record in `morpheme-appstore`
   change through their PMs.
3. **The cascade order is written down** (C14; the owner's three layers, `specs/2026-11-21-customizer-notes.md`: base, theme, custom),
   with no change to a theme's files:
   - **Base.** The CMS's CSS (Material's, or a theme's parent's): its rules and `sys.css` sit in its layers (`theme/styles/base.css:4`:
     `mo-app, base, components, prose, utilities, fallback`); its token files (`ref.css`, `registry.css` and the comp-token files,
     `theme/styles/global.css:3-35`) are unlayered declarations on the selectors listed below.
   - **Theme.** A theme's own CSS is unlayered, so its rules beat the layered ones whatever their specificity (`base.css:1-3`). A token the
     CMS declares is set by a theme only on the selectors the CMS declares it on (`:root`, a component's `:where(.mo-<part>)`, the mode and
     section selectors, the editor's); `check:themes` reads that set of selectors from the parent's token files and fails on any other, from
     0.19.13. A theme-wide value (a colour, a shape, a type scale) is one of those `--mo-` tokens, set on `:root`: M3's system tokens are
     the theme's whole palette. A theme's own tokens are only for its own parts, the ones Material does not have: they are named
     `--<theme id>-<part>-…` (`--venus-hero-padding`), the theme's id being its own short name as its author writes it (`venus`), not the
     folder a store theme is installed in (`src/themes/theme_<16 hex>/`), outside `--mo-`, so a token the CMS adds later never shares a name
     with one, and they sit on that part's `:where(…)`, never on `:root`, `html` or `body` (`scripts/check-css-tokens.mjs:10-11`,
     unchanged). `check:themes` does not limit their selectors further, and the owner's choices never reach them. `morpheme-apps` already
     names a theme's own variables `--<theme>-…` (its `CLAUDE.md`, `scripts/variable-names.test.mjs`); a theme-wide one there, such as
     `--venus-surface`, becomes a `--mo-sys-…` value or a part token when Venus moves in 0.19.16. Step 8 writes this into the skill `theme`
     and `CLAUDE.md`.
   - **Custom.** The CMS writes the site owner's Style choices (first spec, `style.json`) on those same selectors, in a stylesheet bundled
     after the theme's `global.css` (not as an inline `<style>` in `Base.astro`'s head), so with equal specificity and a later place they
     win. A unit test on the built CSS proves the order. The customizer (3.1) writes the owner's choices the same way, component tokens on
     the component's own selector, and only adds.

   The CMS's per-page CSS that is unlayered today (page colours and motion springs, `Base.astro:148-149`) stays as it is and is listed in
   the contract as the CMS's. Step 8 rewrites the customizer notes' example (`specs/2026-11-21-customizer-notes.md:65,93-115`) to this
   order.
4. **Start and end, not left and right** (C15). Material's CSS (`theme/styles`, `theme/blocks`, `theme/ui`, about 94 physical declarations,
   plus inline styles in its `.tsx` parts) and every theme's own CSS and `.tsx` files use logical properties and values
   (`inset-inline-start`, `margin-inline`, `text-align: start`). `check:themes` fails on a physical left or right in a theme's own files; a
   repository script in CI does the same for `theme/`. `npm run compare:styles` proves Material looks the same.
   `theme/layouts/Base.astro:116` adds `dir="ltr"` to `<html>` (right to left comes with 4.1).
5. **The token rule applies to themes** (C16). Every value a theme's own CSS sets is a token (the token pattern, `CLAUDE.md`): a property
   that paints or sizes reads one token, a `--mo-…` token or, in a theme's own part, the theme's own `--<theme id>-<part>-…` token (3.3).
   `check:themes` enforces it from 0.19.13; a later check (0.27.0) enforces nothing a theme that passes at 0.20 does not already meet.
6. **Material after the base theme** (E26; roadmap 0.27.3: "Material becomes a theme like Venus"). At 0.27.3 Material stops being the
   default for new sites and is a theme like Venus in that sense; it stays in the package, because it is the parent of the themes that name
   it, and so does the base theme. Morpheme's other themes go to the store (1.4).

## 4. Apps

1. **What an app's steps run on** (owner, 4 Dec 2026, B11: "Yes"). `docs/app-contract.md` names each step by what starts it, never by the
   build: a block's `load` runs when a page is drawn, must be quick and use only what it is given; a hook (`page-colors`) and
   `after-build.ts` run after a page's content changes; `reads` sees the saved content. Today's build already does this; only the words
   change (`docs/app-contract.md:15,17,81,112-117,251-254`).
2. **Typing a block in place** (D21). `@morphemecms/cms/src/inline` and `@morphemecms/cms/lib/inline` leave the public list
   (`lib/public-imports.mjs`, `docs/app-contract.md:147,224,446-457`) until 0.23.2 designs the inline parts and adds them back. The demo's
   `inline-example` app, their only user, leaves the demo in the same step with its `check:screens` entry, and comes back with 0.23.2.
3. **A widget's card** (D22). The editor draws a dashboard widget's card, its drag handle and its menu; a widget draws only what is inside
   the card. Today a widget draws its own card inside the editor's (`src/widgets/status.tsx:17`, `src/DashboardGrid.tsx`); 0.19.13 builds
   the change (1.9.0's first item moves here), the built-in widgets and the demo app's widget drop their own card, and
   `docs/app-contract.md:412-431` says a widget returns only the card's content (its example's Phosphor icon becomes a Material Symbol).
4. **What app code may use** (D24). `docs/app-contract.md` lists, for every kind of app file (`index.ts`, `editor.ts`, a block's
   `View.tsx`, `load.ts`, `viewOf.ts`, `Inline.tsx` from 0.23.2, `script.ts`, page scripts, hooks and `after-build.ts`), what it may import
   (the public list, `lib/public-imports.mjs`) and touch (its own block's element and the props it is given). Anything else is outside the
   contract, so a later sandbox (1.6, 2.1) breaks nothing the contract allows. The public list is also what 0.21.1's import map holds.
5. **Release notes** (E25). `releaseNotes` has one shape in `app.json`, `theme.json` and `pack.json`: language, then version, then text
   (`{ "en-US": { "1.2.0": "…" } }`, as themes have today, `site/theme.mjs:333-348`; `app.json`'s version-to-text form,
   `lib/appManifest.mjs:139`, changes). `pack.json` gets `version` (`site/icons.mjs:89`). They are required, with English, for an item in
   the store, which auto-update (1.3) needs, and optional for a site's own theme, app or a theme's bundled pack, which never update by
   themselves (the Architect's decision by the order of priority: no extra work for a site's own items; the owner may change it). The
   demo's apps get notes in the same step; Morpheme's store items in 0.19.16.

## 5. Steps (one pull request each, after the first spec's steps 1 to 8)

1. Unknown optional keys ignored and `cms` (1.1, 1.2), `releaseNotes` and pack `version` (4.5), the inline imports and `inline-example`
   out (4.2), `docs/app-contract.md`'s words (4.1, 4.4, 2.7), and the one-line change that moves the first spec's step 9 to step 7 here
   (1.4). If the owner approves this spec before the first spec's step 9 is built, the PM holds that step until step 7.
2. Material's id and the alias gone (3.2), then `parent` (3.1).
3. Logical properties in Material and the check (3.4), `dir`, the token check for themes (3.5), the cascade order in the contract (3.3).
4. The FAQ block (2.1).
5. `styles`/`style` for Cards, List, the Expandable list and Carousel (2.2).
6. The widget card (4.3).
7. The one raise (1.4).
8. Docs: the shared item's spec (2.6, re-reviewed), the table design note (2.4), the customizer notes' example (3.3), a theme's own tokens
   (3.3, 3.5) in the skill `theme` (section 3, its first bullet and the pattern's point 1) and in `CLAUDE.md`'s *Every value is a token*
   (its first bullet: "reads one `var(--mo-…)`, or in a theme's own part one `var(--<theme id>-<part>-…)`"), the skill `theme`'s line on
   `THEME_API` (defined in `lib/contracts.mjs`, not `src/store.ts`), the roadmap lines for 0.23.1, 0.23.4, 0.24.1, 1.9.0 and 4.1.

Steps 1, 2 (the id), 3 (the checks) and 7 change nothing a person sees: they are proved by unit tests in their pull requests
(`lib/appManifest.test.mjs`, a theme fixture under `scripts/fixtures/`, a `git grep` for `saturn`, a test on the built CSS for the order
of 3.3) and their **How to test** says so. Step 3's PR attaches `npm run compare:styles` output, which the PM reads.

## 6. Tests

QA runs these on each step's Preview (skill `qa`), at 390 and 1280 px, light.

1. **Material is `material`.** Where: the Preview's `/editor/`, *Style › Theme*. Do: open the theme list and Material's page. Expect:
   Material is listed and chosen, and its page opens at the address ending `themes/material`. Source: 3.2.
2. **The same values after logical properties.** Where: step 3's Preview and the demo, `/blocks/cards/` and `/blocks/lists/`, 1280 px. Do:
   in the browser's console, read `document.documentElement.dir`, and with `getComputedStyle` the first card's `margin-inline-start`,
   `padding-inline-start` and `border-radius` and the first list row's `padding-inline-start`, on both. Expect: `dir` is `ltr` on the
   Preview; each value equals the demo's. Source: 3.4.
3. **The FAQ block.** Where: the Preview's `/blocks/faq/`. Do: open each question, then view the page source. Expect: each answer opens
   and closes; the page's structured data has a FAQPage with the page's questions. In the editor's block menu, *FAQ* is offered and *List -
   Expand*'s settings have no *Mark as FAQ*. Source: 2.1.
4. **Looks.** Where: the Preview's editor, a page with Cards, a List, an Expandable list and a Carousel. Do: change each block's look in
   Block settings. Expect: each block's look changes at once in the editor. (That the saved prop is `style` is a unit test in step 5.)
   Source: 2.2.
5. **One card per widget.** Where: the Preview's `/editor/` start screen at 1280 px. Do: turn on editing of the dashboard. Expect: each
   widget shows one card outline, with its drag handle and menu on it. Source: 4.3.
6. **Smoke.** The `qa` skill's smoke test.
