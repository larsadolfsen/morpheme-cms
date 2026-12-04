# 0.19.10 Clean foundation (plan)

## PM status (updated 4 Dec 2026 by PM 0.19.10 (3))

- **Merged into `feature/0.19.10`:** steps 1 to 3 (#1492, #1498, #1501); step 4.1 buttons, icon buttons, FAB, FAB menu, split button, button groups (#1513); 4.2 text field, search, menus, chips, scroll field (#1518); 4.3 navigation, top app bar, toolbar, tabs (#1519); 4.4 dialog, side sheet, bottom sheet, snackbar, tooltip (#1520). Docs #1489.
- **Forward merges of `feature/0.19.9`, all merged:** #1484 and #1485 (the first two), then (c) #1491, (d) #1496, (e) #1505, (f) #1509, (g) #1514, (h) #1517, (i) #1522, (j) #1524, (k) #1525. Another is expected (PM 0.19.9 plans a merge of `main` into `feature/0.19.9`); merge `feature/0.19.9` again the same day anything more lands on it.
- **Open:** step 4.5 list, card, carousel, avatar, badge, divider, Lightbox; 4.6 slider, switch, checkbox, radio button, progress indicators, loading indicator, pickers; 4.7 ripple and target size, the token files not yet covered, the blocks and the rest of `theme/styles/`, the editor's CSS, the five scripts with a token fallback, `lib/`. Then step 5, the guard.
- **Owner decisions:** paused on 4 Dec 2026 at about 04:15 ("Don't start any new tasks on 0.19.10"), then resumed ("Then continue, but expect alot of mergin"). Architect (8) on the 4.1 findings: the section-colour buttons bug is outside 0.19.10, the demo stays unchanged, a permanent demo page comes with the later fix.
- **Collected for step 4.7:** `src/editor.css` lines 635, 638, 641 and 687 (`var(--mo-comp-side-sheet-width, 22.5rem)`, the token is declared in `side-sheet.css`); editor CSS readers of 4.4's tokens (`src/editor.css` about 447, 465, 656 to 662, 708, 1755 and 1797; `src/editor-ui.css` 763; `src/editor-forms.css` 274); the five scripts: `theme/ui/modalSheetSize.ts` was done in #1520, `src/Library.tsx` (line 1851) still has a fallback, `src/Tokens.tsx` (line 22) names one in a comment, `src/MarkdownEditor.tsx` and `src/ui.tsx` showed none on 4 Dec; the step-4.7 developer checks all five again.

**Status:** approved by the owner, 3 Dec 2026 ("Yes"), after its review. Written by the Architect, 3 Dec 2026, as 0.19.9's batch 15; made a
version of its own (owner, 3 Dec 2026: "Yes") and revised from the review (`docs/superpowers/reviews/2026-12-03-0-19-10-clean-foundation.md`)
by Architect (5) in three review rounds (the second: rule 2 keeps what each token follows today; the third: no blockers or majors). No code here.

**Owner, 3 Dec 2026:** "The pms are creating fallback via aliases. Right now we are trying to build a solid foundation with clean code.
We have no live sites running on the cms"; "They are building fallbacks, instead we fix the sites. It may be done with a script but no
fall back in code eg aliases". The rule is `CLAUDE.md`, *No backwards compatibility, no fallback* (merged in #1473).

**Goal:** the code holds one way of doing each thing, so a person or an AI that reads it finds one name for each value and one form
for each kind of content, and a mistake fails a check instead of being hidden by a fallback.

**Where:** `feature/0.19.10`, run by PM 0.19.10. Today it holds only #1361 (version 0.19.10, `THEME_API` and `APP_API` 9) and is 147
commits behind `feature/0.19.9` (at fbc99ff), whose code this version cleans. 0.19.10 is a feature on the one before (owner, 3 Dec
2026: "Yes"; `CLAUDE.md`, *The flow*): the PM merges `feature/0.19.9` into `feature/0.19.10` before step 1 and again the day anything more
lands on 0.19.9, and 0.19.10's steps are reviewed on their branch Previews until 0.19.9 leaves the demo. Every step is one pull request (skill `pm`, *One step, one pull request*), squash-merged, with QA on its
Preview. No site runs the CMS, so nothing is migrated: the demo and the starter change in the same pull request as the code, and a site
that ran an older CMS (`morpheme-website`, staging, Sara's site) is fixed, by hand or with a one-off script that is not committed, when
it next updates (owner, 3 Dec 2026: "instead we fix the sites. It may be done with a script"). The owner's themes and apps (Venus, the
store apps in `morpheme-apps`, Sara's app *Sara*) take the changes in 0.19.13.

**What a step never does:** change how anything looks or behaves, apart from what it removes on purpose. Every step leaves the demo's
pages and the editor's screens as they were (Tests 1 to 3).

**Not in this version:** the 30 `--mo-comp-block-*` tokens (CS11) are a rename of about 800 uses, not an alias: they go in 0.19.11 with
the other token names. `scripts/m3-tokens.renames.mjs` stays; 0.19.11 deletes it in its batch 01.

## What is in the code (found on `feature/0.19.9` at 74a5896, checked by the review)

Each step confirms its list against the branch when it starts; anything more it finds goes in the same step and in its pull request's
description.

- **Content and settings migrations:** `lib/migrate-content.mjs` (`migrateMarkdown`), `lib/content-class-names.mjs`,
  `lib/migrate-hero.mjs`, `lib/migrate-carousel.mjs` (read at run time by `FORMER.cards`, `lib/blocks.mjs:7,167`),
  `lib/migrate-icons.mjs`; `FORMER`, `migratedBlock` (`lib/blocks.mjs:226`) and `NO_ELEVATED` (`lib/blocks.mjs:205-219`) in
  `lib/blocks.mjs`; `migrateScheduled` (`lib/versions.mjs:123`, called at `src/EntryForm.tsx:885` and `worker/publish.js:49`; related
  readers `lib/versions.mjs:68,135`, `src/entries.mjs:13-15`, `worker/publish.js:3-4,43-46`); the old-form readers
  `lib/remark-checklist.mjs`, `lib/remark-list-head.mjs`, `lib/remark-block-label.mjs` (wired in `lib/markdown.ts:15-17`,
  `src/markdown.mjs:19-21`, `src/sections.mjs:20-21`), `src/standard/checklist/` (the former block), `FORMER_COLORS`
  (`lib/section-marker.mjs:13,83`), `LEGACY_NAMES` (`lib/colors.ts:42-86`), `src/density.ts:1`, `src/schema.ts:84`,
  `lib/changeTo.mjs:56,63`; moved addresses kept for old links (`src/movedRoutes.mjs:79`, `worker/movedAddresses.js:13`).
- **Code migration and rename maps:** `lib/migrate-code.mjs` and its test (run by the Worker's update on every update past 0.19.6,
  `worker/cms-update.js:22,193-200,257,273`, and by `scripts/migrate.mjs:12,33,52`; promised in `docs/app-contract.md:392`;
  `lib/tailwind-rules.mjs` is reached through it), `lib/migrate-code-maps.mjs`, `lib/rename-classes.mjs`,
  `scripts/migrate-code-maps.mjs`, `scripts/renamed-tokens.json`, `scripts/renamed-classes.json`, `scripts/rename-tokens.mjs`,
  `scripts/rename-m3-classes.mjs`; `check:token-names` (`package.json:56,79`, run in CI's `static` job through `check:source`); the
  old-name part of `check:mo-names` (`RENAMED`, `scripts/mo-names.mjs:62,254`, `mo-names.test.mjs:131`); the `renamed` bucket of
  `check:m3-names` (`scripts/check-m3-names.mjs:191`, `check-m3-names.test.mjs:23`), which reads `scripts/m3-names.json` (also
  `lib/content-class-names.test.mjs:66`).
- **The Worker's update and undo:** `planUpdate` (`worker/cms-update.js:252-274`), `undoCommit` with `revertClassNamesPath` and the
  `cms:names-backup` key (`:61`, `:455-465`), `UnsafeCode` (`:64`, `:415`), the `content-class-names` calls (`:21`, `:259`, `:266`, `:462`).
- **Checks that run the migrations:** `check:editor` (`migrateMarkdown` in `scripts/editor-roundtrip.mjs:50,175,235-238,291`, run by
  `bin/morpheme.mjs:18`, `scripts/check-demo.mjs:37`, `package.json:57,60`); `check:starter` (`migrate` and `migrate --check` on
  `scripts/fixtures/old-blocks.md`, `scripts/check-starter.mjs:68-88`, CI `check.yml:302,315`); `check:worker`
  (`scripts/check-cms-update.mjs:652-754,996`, `scripts/check-worker.mjs:482-492`); `scripts/check-fast-plan.mjs:24` and its test
  (`:38,48`); `scripts/screens/support/areas.mjs:110-114`.
- **Aliases and old ids:** `@theme/ui/TopAppBar` and `@theme/ui/ExposedDropdownMenu` (the code is in `theme/ui/TopAppBar.tsx` and
  `theme/ui/ExposedDropdownMenu.tsx`; the new ids re-export it, `theme/ui/AppBar.tsx:13`, `theme/ui/TextFieldMenu.tsx:10`; exports
  `topAppBarClass`, `exposedDropdownMenuClass`; users `theme/components/Header.astro:17`, `theme/blocks/carousel/View.tsx:20`,
  `site/themeParts.mjs:21,45`, `site/themeParts.test.mjs:71`, `src/NavigationParts.tsx:138,260`; a theme's override is found by file
  name, `site/theme.mjs:452-477`), with `SiteTopAppBar` and `SiteExposedDropdownMenu` (`src/themeUi.ts`); `plainListClass`
  (`src/ui.tsx:2826-2827`); `DEPRECATED_SHOT_WORDS` (`lib/appShots.mjs`, `scripts/app-screenshots.mjs:62-63`, `src/store.ts:113`,
  `docs/app-contract.md:76`) and the old image file names in `src/site.ts`; `LEGACY_CATEGORIES` (`lib/storeCategories.mjs`,
  `src/apps.ts`); `LEGACY_HARMONIES` (`lib/dynamic-colors.ts:71,280`; `src/Parts.tsx:158` uses `harmony: 'triadic'` today); the older
  `accessibility.json` form (`isLegacy`, `lib/accessibility.mjs`); the old preview address (`OLD_PREVIEW`, `renamedPreview`,
  `oldPreviewWarnings`, `lib/previewAddress.mjs:6`; `site/content.ts:7,65`, `scripts/check-content.mjs:48`); a chosen icon pack
  `phosphor` or `lucide` drawing Material Symbols (`site/iconPacks.mjs:30-32,57-59`, `site/theme.mjs:19,241-251,374`,
  `docs/icon-pack-contract.md:21`) and `iconOf` taking Phosphor names (`src/apps.ts:238-247`). Not this: `lib/materialIconMap.mjs`,
  which turns the brand logos' and the store's names into Material names at run time (`src/apps.ts:56,247`, `lib/brandLogos.mjs:5`) and
  stays unless step 3 finds it only serves Phosphor names.
- **CSS fallbacks:** 1785 `var(--mo-…, <fallback>)` outside tests (928 names): `theme/styles/ui/` 1326, `theme/styles/tokens/` 248, the
  rest of `theme/styles/` 209, `theme/ui/` 1, `src/` 66 (CSS and `src/Library.tsx`, `src/MarkdownEditor.tsx`, `src/Tokens.tsx`,
  `src/ui.tsx`), `lib/` 2; none in `pages/`, `defaults/`, `starter/` or `demo/`. Some tokens are declared nowhere and live only as a
  fallback (`--mo-comp-toolbar-vibrant-surface` and `-text`, read in `:where(.mo-toolbar).mo-is-vibrant`; the FAB's label type at
  each size, `theme/styles/ui/fab.css:237-243`). `--mo-comp-slider-track-thickness` reads five size tokens
  (`theme/styles/tokens/ui/comp/slider.css:5,15,24,34,44`).

## The token rule (replaces `docs/theme-token-files.md`, *Adding a token*, step 5, in this plan's docs pull request)

A custom property that holds a `var()` is resolved where it is declared, not where it is read. So where a token is declared decides what
it follows:

1. **A literal default** (a length, a number, a time, a colour that is no role) is declared on `:root` in
   `tokens/ui/comp/<component>.css` (a `--mo-sys-*` or `--mo-ref-*` one is registered, as today).
2. **A default that points at a role** (`var(--mo-sys-color-…)`) is declared on `:root` and on the section-colour swap selectors (as
   `tokens/material/comp/button.css:3-6` does). Each token keeps exactly what it follows today, no more: it is declared again on a
   selector that redeclares the role for what is on it (the cards on a colour, `.mo-block-cards__<color> .mo-block-cards__card`,
   `tokens/blocks/sys.css:196-223`; the inverse surfaces: snackbar, plain tooltip, slider value indicator) only where today the token is
   declared nowhere and its fallback resolves inside that selector, so it follows the role there today. A token that is declared today
   (as Material's button label colours, `tokens/material/comp/button.css:59-122`, which resolve at `:root` and do not follow the cards'
   remap) is not declared again. A selector that sets component tokens directly (the vibrant toolbar, `:where(.mo-toolbar).mo-is-vibrant`,
   `tokens/ui/comp/button.css:167-176`, `icon-button.css:143`; the vibrant menu, `:where(.mo-menu).mo-is-vibrant`,
   `tokens/ui/comp/menu.css:6`) keeps them. Each step lists its selectors in its pull request, and `docs/theme-token-files.md` lists
   every local selector a token is declared on: a theme that sets such a token in `:root` sets it on those selectors too (the
   `theme` skill gets the same line in this plan's docs pull request). Where M3 names no component token for the value, the rule reads the role
   directly and the component token goes.
3. **A token a theme sets** (in `:root`, `theme/styles/ui.css`: "A theme changes it with the variables below, in :root") is never
   declared on the component's own selector, because an element's own declaration beats the inherited value whatever the layer. A
   working variable that only the component's rules compute (as `--mo-comp-button-box` from the size tokens on `.mo-button`) stays on the
   component's selector.
4. The standard theme declares a token again in `tokens/material/comp/<component>.css` only where its value differs, on the same
   selectors. A rule reads every `--mo-` token with no fallback.

## Steps

1. **The update and the content migrations.** Delete the content and settings migrations and the old-form readers listed above, with
   their tests; delete `morpheme migrate` (`scripts/migrate.mjs`, its entry in `bin/morpheme.mjs`). Rewrite the Worker's update: what
   remains is the npm version bump (`filesFor`, `worker/cms-update.js:253`) and its undo; `planUpdate` and `undoCommit` lose the class
   names, the code migration (`lib/migrate-code.mjs` and its test go here, with its `codeChanges`/`crossesCode` steps), `UnsafeCode`, the
   `cms:names-backup` key and `migrateScheduled`. In the same pull request: `check:editor` compares the stored text directly and fails on
   an old form (today it prints "!" and exits 0, `scripts/editor-roundtrip.mjs:291-294`); `check:starter` drops the old-blocks fixture
   and its `migrate` runs (`check.yml:302,315`); `check:worker` drops the migration and undo cases and keeps the version bump's; the
   docs that promise a migration change: `docs/app-contract.md:392`, `.claude/skills/checks/SKILL.md:106` ("the migrate checks"). The
   demo's and the starter's content are already in today's form (the review ran the migrations over the 94 files: no change).
2. **Rename maps.** Delete `lib/migrate-code-maps.mjs`, `lib/rename-classes.mjs`, `scripts/migrate-code-maps.mjs`,
   `scripts/renamed-tokens.json`, `scripts/renamed-classes.json`, `scripts/rename-tokens.mjs`, `scripts/rename-m3-classes.mjs`, with
   their tests; retire `check:token-names` (`package.json:56,79`; `check.yml` needs no edit); `check:mo-names` drops `RENAMED`;
   `check:m3-names` drops its `renamed` bucket and `scripts/m3-names.json` goes with it (as 0.19.11's plan, batch 01, already says);
   `scripts/check-fast-plan.mjs:24` and its test, `scripts/screens/support/areas.mjs:110-114`, `.claude/skills/checks/SKILL.md:167,182`;
   `docs/theme-token-files.md`, *Renamed tokens*, goes. The stale comments that name a deleted file go (`scripts/mo-names.mjs:28,343`,
   `src/icon.tsx:4-5`, `src/standard/carousel/*:5-6`, `theme/layouts/PageLayout.astro:68`, `src/standard/{cards,list,expand,testimonials}`).
3. **Aliases and old ids.** Remove each one listed above. The app bar and the text field menu: their code moves into
   `theme/ui/AppBar.tsx` and `theme/ui/TextFieldMenu.tsx`, the exports take the new names, every user above changes, and a theme's
   override is `ui/AppBar.tsx` or `ui/TextFieldMenu.tsx` (`docs/app-contract.md`, *The theme's UI components by name*, *Removed prop*;
   `.claude/skills/developer/SKILL.md:191,208`). `THEME_API` is already 9 in this version (#1361), so it is not raised again.
   `LEGACY_HARMONIES` goes with `src/Parts.tsx:158` moved to today's name. If `morpheme-apps` or the store's catalog
   (`morpheme-appstore`) still sends an old form (a shot keyword, a category id), the pull request names it and the item changes in
   0.19.13; the CMS's reader still goes.
4. **CSS fallbacks, one pull request per component**, in this order, each by the token rule above, with the component's stylesheet in
   `theme/styles/ui/`, its token files and every other reader of its tokens:
   1. buttons, icon buttons, FAB, FAB menu, split button, button groups (the fallbacks to `--mo-comp-block-accent`,
      `theme/styles/ui/buttons.css:188,235`, are never used, since the button tokens are declared: the rule reads the M3 token alone);
   2. text field, search (with the 24 search bar and search view tokens read with a fallback and declared nowhere, part of them found in 0.19.9's step 2.10), menus
      (with the vibrant menu), chips, scroll field;
   3. navigation bar, navigation rail, navigation drawer, top app bar, toolbar, tabs;
   4. dialog, side sheet, bottom sheet, snackbar, tooltip;
   5. list, card, carousel, avatar, badge, divider, Lightbox;
   6. slider, switch, checkbox, radio button, progress indicators, loading indicator, pickers;
   7. ripple and target size; `theme/styles/tokens/` not yet covered; the blocks and the rest of `theme/styles/` (one pull request per
      block, then prose, then layout); the editor's CSS (`src/*.css`) and the five scripts that read a token with a fallback
      (`src/Library.tsx`, `src/MarkdownEditor.tsx`, `src/Tokens.tsx`, `src/ui.tsx`, `theme/ui/modalSheetSize.ts`); `lib/`.

   Each is proven unchanged by `compare-styles` (`.claude/skills/checks/SKILL.md`, *Proving that a class rename did not change the
   look*): the site built before and after, `node scripts/compare-styles.mjs <before> <after>`, and the editor's snapshots for a
   component the editor draws; `check:screens` and `check:m3-render` green; `check:m3-tokens` green with each newly declared token mapped
   to its M3 name or listed in `scripts/m3-tokens.ours.mjs`.
5. **The guard.** A check, part of `npm run check` with no allowlist, fails on a `var(--mo-…, …)` in a tracked stylesheet or script of
   `theme/`, `src/`, `pages/`, `lib/`, `defaults/`, `starter/` and `demo/` (test files, `*.test.*`, left out), and on a `var(--mo-…)`
   that nothing declares: a token file, the registry, `colorsCss`, or a run-time writer in the source (`setProperty('--mo-…')` and
   style objects: `src/InlineCarousel.tsx`, `theme/blocks/carousel/View.tsx`, `theme/ui/Button.tsx`, `bottomSheetControl.ts`,
   `carouselLayout.ts`, `lightboxControl.ts`, `ripple.script.ts`, `search.script.ts`, `sliderUpdate.ts`, `tooltip.script.ts`). It
   covers the package only; a site's own theme and apps are theirs. Its row goes in skill `checks`; `docs/theme-token-files.md` names it.

## Docs, in this plan's docs pull request (with the plan and the review report)

- `docs/theme-token-files.md`, *Adding a token*, step 5: the token rule above replaces the text #1473 wrote; *Renamed tokens* goes
  in step 2's pull request, not here.
- `theme/styles/ui.css`, its header: "Each variable is read where the component is, with the blocks' variable as its fallback, so a
  surface can set them for what is on it" becomes "Each variable is read with no fallback; a surface that sets a role for what is on it
  declares the variables that point at that role again (`docs/theme-token-files.md`, *Adding a token*, step 5)". A comment in a
  stylesheet is code: the PM has the developer of step 4.1 make this change.
- `.claude/skills/theme/SKILL.md`, the rule *A shared value is a `--mo-…` token* (line 71): a token that `docs/theme-token-files.md` lists with local
  selectors is set on those selectors too, not only in `:root`.
- `docs/material-deviations.md`, CS11: its `--mo-sys-block-*` names are stale; it names the 30 `--mo-comp-block-*` tokens of
  `theme/styles/tokens/blocks/sys.css` and says they are renamed in 0.19.11.
- 0.19.11's plan (`plans/2026-11-30-0-19-10-token-and-class-names.md`; the file keeps its name, which the roadmap and 0.19.9's plan
  cite): titled 0.19.11; its *Drop Legacy Rename Maps & AST Scripts* and batch 01 lose what 0.19.10's step 2 deletes; it still deletes
  `scripts/m3-tokens.renames.mjs` in batch 01 (its line 74); it takes the CS11 rename.

## Tests

QA runs these on each step's Preview against the Preview of `feature/0.19.10` before the step (named by the PM in the QA brief). Steps
1 and 3 run Tests 1 and 3 to 6; step 4 runs Tests 1 to 3 at its component's parts, and Test 7 for a component in it; step 5 runs Test 3.
The Worker's update cannot be tried on a Preview (no sign-in or saving): for step 1, `check:worker` and `check:starter` green in CI are
the proof, and the PM names them in the QA brief.

1. **The site looks the same.**
   Where: the Preview's home page, `/blocks/` and each `/blocks/<name>/` page, at 390 and 1280 px, light and dark.
   Do: take a screenshot of each on the Preview and on the Preview before the step.
   Expect: no visible difference; the step's `compare-styles` run is green (named in its pull request).
   Source: this plan, *What a step never does*.
2. **Section colours still swap.**
   Where: a page with sections on Primary, Secondary and Tertiary (`/blocks/` lists them).
   Do: look at the buttons, chips, slider, toolbar and text in each such section, light and dark.
   Expect: each is painted with its section's container colours, as before the step (`CLAUDE.md`, *Colours in editor-drawn block parts*).
   Source: this plan, *The token rule*, 2.
3. **The editor works and looks the same.**
   Where: the Preview's `/editor/` at 390 and 1280 px.
   Do: open the start screen, Pages, one page, its text bar and block menu, Settings, the theme page and the parts gallery; change a
   word in the page, save, reload.
   Expect: each screen looks as before the step; the change is still there after the reload (the demo editor keeps it in the browser);
   no page error in the console.
   Source: `CLAUDE.md`, *One theme for the site and the editor*.
4. **Content still opens.**
   Where: the Preview's site and editor.
   Do: open every page and post in the editor's Pages and Posts lists, and the same pages on the site.
   Expect: each opens and shows its blocks; none shows an unknown block or a raw block marker.
   Source: this plan, step 1.
5. **Icons and the store.**
   Where: the Preview's editor, the app store screen and the icon settings.
   Do: open the store's list of apps and themes; open the icon settings.
   Expect: the apps and themes show with their categories and images; `check:screens` reports no MISSING icon (named in the pull request).
   Source: `CLAUDE.md`, *Icons are Material Symbols*; this plan, step 3.
6. **The app bar and the text field menu.**
   Where: the Preview's site header at 390 px, and the editor's parts gallery, the part *Exposed dropdown menu*
   (`src/NavigationParts.tsx:260`).
   Do: open the header's menu; open the first text field menu in the part.
   Expect: both draw and open as before the step.
   Source: `docs/app-contract.md`, *The theme's UI components by name*.
7. **Cards on a colour and the vibrant toolbar.**
   Where: `/blocks/cards/` (the filled Cards on Primary, Secondary and Tertiary: the second, fifth and sixth Cards blocks) and the
   editor's parts gallery, the parts *Toolbar* (`src/NavigationRestParts.tsx:254`) and *Menu* (`src/NavigationParts.tsx:210`), the vibrant toolbar and the
   two vibrant menus (actions and groups).
   Do: look at each card's text and icons, at the vibrant toolbar's surface and icons and at both vibrant menus, light and dark.
   Expect: the same colours as before the step.
   Source: this plan, *The token rule*, 2.
