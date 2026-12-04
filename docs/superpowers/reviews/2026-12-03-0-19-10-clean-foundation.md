# Review: 2026-12-03-0-19-10-clean-foundation.md

Reviewer: session_01GGzusQQWGzUWgRW5Hci1yr, 3 Dec 2026, three rounds. EGM could not be installed (the session's permission classifier
refused it), so the review is manual. The first round reviewed the plan when it was 0.19.9's batch 15, at 74a5896 on `feature/0.19.9`;
the second and third reviewed only the changes, at fbc99ff.

## The Architect's decisions on the findings

- **First round, adopted:** B1 to B6, M1 to M7, every inventory correction and nits 2 to 6. Nit 1 (the place in batch 2) fell away
  when the plan became a version of its own. B6 was taken up in a new section, *The token rule*, which the second round revised.
- **First round, owner questions answered from the owner's decisions, not the owner:** 1 sites are fixed, not migrated (owner, 3 Dec
  2026: "instead we fix the sites. It may be done with a script"); 2 `THEME_API` is already 9 in 0.19.10 (#1361), so step 3 does not
  raise it; 3 the 30 `--mo-comp-block-*` tokens are a rename and go to 0.19.11 with the other token names; 4 one pull request per
  component (skill `pm`, *One step, one pull request*).
- **Second round, adopted:** M-A with the reviewer's fix (a): rule 2 keeps exactly what each token follows today, so no look changes;
  M-B with the reviewer's second option: `docs/theme-token-files.md` lists every local selector a token is declared on, and a theme
  sets such a token on those selectors too (the `theme` skill says so); nits 1 to 4. The owner question (buttons in coloured cards)
  falls away with (a): this version changes no look. Whether M3 wants a button in a coloured card to take the card's on-container
  colour goes to the gap register, not 0.19.10.
- **Third round, adopted:** nits 1 to 3 (the 24 search tokens, `button.css:3-6`, both vibrant menus in Test 7).
- **Not adopted:** none.

## First round (full review, at 74a5896), 21:10

Reviewed at 74a5896 (`feature/0.19.9`). Read only; nothing committed, pushed or commented.
**Method note:** installing EGM (`claude plugin marketplace add` / `plugin install`) was denied by this session's permission classifier, so stages 5 to 9 were run by hand against the code, not by `egm-review`.

**Verdict:** not ready. 6 blockers, 7 majors. The goal and the owner's decisions are sound; the inventory is incomplete and steps 1 and 2 break the Worker's update, `morpheme` commands and kept checks. Step 4's token rule rests on a doc that says the opposite, and its proof (`compare-html`) cannot detect a CSS change.

### Blockers

**B1. Step 2 deletes the maps that the Worker's update and `morpheme migrate` run (`lib/migrate-code.mjs`), which the plan never names.**
`lib/migrate-code.mjs:11-13` imports `migrate-code-maps.mjs`, `rename-classes.mjs`, `migrate-icons.mjs`; `worker/cms-update.js:22,193-200,257,273` runs `migrateCode` on every update crossing 0.19.6 (`CODE_NAMES_SINCE`, `lib/migrate-code.mjs:17,25`); `scripts/migrate.mjs:12,33,52`. `docs/app-contract.md:392` promises it; `lib/tailwind-rules.mjs:1` is reached through it.
Fix: add `lib/migrate-code.mjs`, its test, its `codeChanges`/`crossesCode` steps in `worker/cms-update.js` and `scripts/migrate.mjs` to step 1 (or 2) explicitly, with `docs/app-contract.md:392`.

**B2. Step 2 deletes `scripts/m3-names.json`, which a kept check reads.**
`scripts/check-m3-names.mjs:191` and `check-m3-names.test.mjs:23`; `check:m3-names` runs in `check:source` (`package.json:56`). Also `lib/content-class-names.test.mjs:66`. "Where only these read it" is false.
Fix: step 2 rewrites `check-m3-names.mjs` and its test to drop the `renamed` bucket (as 0.19.10 batch 01 already says, `docs/superpowers/plans/2026-11-30-0-19-10-token-and-class-names.md:304`), or keeps the file.

**B3. Step 1 breaks three `morpheme` checks and CI jobs it does not name.**
`check:editor` imports `migrateMarkdown` (`scripts/editor-roundtrip.mjs:50,175,235-238,291`), run by `bin/morpheme.mjs:18`, `scripts/check-demo.mjs:37`, `package.json:57,60`. `check:starter` runs `migrate` / `migrate --check` on `scripts/fixtures/old-blocks.md` (`scripts/check-starter.mjs:68-88`; CI `.github/workflows/check.yml:302,315`). `check:worker` → `scripts/check-cms-update.mjs:652-754,996` (content migration and undo), `scripts/check-worker.mjs:482-492` (scheduled).
Fix: list each and what replaces it (roundtrip compares stored text directly; check-starter drops the old-blocks fixture; cms-update cases go; `.claude/skills/checks/SKILL.md:106` "the migrate checks" changes).

**B4. Removing the migrations means rewriting the Worker's update and undo, not deleting "steps".**
`worker/cms-update.js:252-274` (`planUpdate`), `:455-465` (`undoCommit` uses `revertClassNamesPath` and the `cms:names-backup` key, `:61`), `UnsafeCode` `:64,:415`, `content-class-names` at `:21,:259,:266,:462`.
Fix: step 1 names `planUpdate` and `undoCommit` and states the update's remaining job (the npm version bump, `filesFor` `:253`), with the `check:worker` cases rewritten in the same PR.

**B5. Step 4 cites `docs/theme-token-files.md`, *Adding a token*, step 5 for the opposite of what it says.**
`docs/theme-token-files.md:59`: "A `--mo-comp-*` token that only points at one sys token is read with that token as its fallback, `var(--mo-comp-x, var(--mo-sys-y))`." Also `:84-87` (*Renamed tokens*, `check:token-names`) and `theme/styles/ui.css:15-17` ("Each variable is read where the component is, with the blocks' variable as its fallback, so a surface can set them for what is on it").
Fix: this plan's docs PR rewrites step 5, *Renamed tokens* and the `ui.css` header first; the plan cites the new text.

**B6. Step 4's token mechanism changes the look where a surface remaps a role locally.**
A custom property holding `var()` resolves where it is declared. Material's comp tokens sit on `:root` plus the section-swap selectors (`theme/styles/tokens/material/comp/button.css:3-5`), so they follow section colours (Test 2 holds for those). But today's undeclared tokens, read with a fallback, resolve at the component and so also follow local remaps that are not sections: cards on a colour set `--mo-sys-color-primary` on `.mo-block-cards__card` (`theme/styles/tokens/blocks/sys.css:196-223`); `--mo-comp-toolbar-vibrant-surface` is read inside `:where(.mo-toolbar).mo-is-vibrant` (`theme/styles/tokens/ui/comp/button.css:167-176`, `theme/styles/ui/toolbar.css:119`). A default on `:root` (or "the folder's `sys.css`") freezes the root value there. For tokens "declared nowhere" there is no standard-theme declaration whose selectors can be copied, so the rule is undefined exactly where the plan applies it.
Conversely, a default on the component's own selector (as `tokens/ui/comp/*` do, e.g. `button.css:4` `.mo-button`) overrides a theme's `:root { --mo-comp-…: x }` (an element's own declaration beats an inherited value, whatever the layer), breaking `theme/styles/ui.css:13-14` ("A theme changes it with the variables below, in :root").
Fix: state the rule per case: (a) a literal default → `:root` in `tokens/ui/`; (b) a default pointing at a role → on `:root`, the section-swap selectors and every local-remap selector that reads it (list per area: cards on colour, vibrant toolbar, inverse surfaces such as snackbar/tooltip), or the rule reads the sys token directly where M3 names no comp token; (c) never on the component's own selector unless the theme contract changes with it. Add a Test for cards on Primary/Secondary/Tertiary and the vibrant toolbar.

### Majors

**M1. `compare-html` cannot prove step 4 changed nothing.** It compares built HTML (`scripts/compare-html.mjs:1-12`); step 4 only changes CSS, so it always passes. Fix: `node scripts/compare-styles.mjs <before> <after>` (`.claude/skills/checks/SKILL.md:205-218`; 375/700/900/1300 px, light and dark), named in Test 1.

**M2. `check:m3-tokens` cannot stay "unchanged".** It reads tokens on `:root` (`.claude/skills/checks/SKILL.md:184`); a newly declared `--mo-comp-*` that maps to no M3 name must go in `scripts/m3-tokens.ours.mjs` or the check fails (e.g. `--mo-comp-toolbar-vibrant-surface`). Fix: "green, each newly declared token mapped or listed in `m3-tokens.ours.mjs`". Also 0.19.10's plan deletes `scripts/m3-tokens.renames.mjs` (`2026-11-30-0-19-10-….md:74`), which this plan keeps; align them in the same docs PR.

**M3. The fallback count and places are wrong.** `git grep -hoE 'var\(--mo-[A-Za-z0-9_-]+ *,'` at 74a5896: theme 1784, src 66, lib 2, pages 0; defaults, starter, demo **0** (the plan says "more" there). 1785 excluding tests (1780 in CSS; 928 distinct names; the plan's 937 is probably distinct names). By folder: `theme/styles/ui` 1326, `tokens/` 248, other `theme/styles` 209, `theme/ui` 1. Script uses: `src/Library.tsx`, `src/MarkdownEditor.tsx`, `src/Tokens.tsx`, `src/ui.tsx`, `theme/ui/modalSheetSize.ts`. Fix: correct the figures; drop 4.7's `pages/`, `defaults/`, `starter/`, `demo/` or say they hold none.

**M4. Step 5's guard fails on today's code as written.** (a) Run-time writers are not only `colorsCss`: `setProperty('--mo-…')` in `src/InlineCarousel.tsx`, `theme/blocks/carousel/View.tsx`, `theme/ui/Button.tsx`, `bottomSheetControl.ts`, `carouselLayout.ts`, `lightboxControl.ts`, `ripple.script.ts`, `search.script.ts`, `sliderUpdate.ts`, `tooltip.script.ts`. (b) Tests hold fallbacks on purpose (`theme/styles/elevation.test.mjs` 57, `layout.test.mjs`, `list-divider.test.mjs`, `lib/appCss.test.mjs`). (c) A site's own theme and apps may declare tokens; the guard covers the package only. Fix: declarations come from token files, registry and the `setProperty`/style writers in the source; `*.test.*` excluded; "no allowlist" stays.

**M5. Steps 1 and 3 conflict with standing rules that must change in the same PRs** (flagged per the owner's fixed decision, not overturned): `CLAUDE.md:209-210` (hero and checklist migrations stay), `CLAUDE.md:260-262` (the update rewrites stored icon names, `lib/migrate-icons.mjs`), `.claude/skills/developer/SKILL.md:147` (*Removing a block or a stored form keeps its migration*), `docs/app-contract.md:386-388,398-399` (aliases kept "until a later THEME_API"; `THEME_API` is 8, `lib/contracts.mjs:32`). Fix: the *No backwards compatibility, no fallback* PR removes these lines; step 3 says whether `THEME_API` is bumped.

**M6. Step 3's framing of the app bar and text field menu ids is backwards.** The code lives in `theme/ui/TopAppBar.tsx` and `theme/ui/ExposedDropdownMenu.tsx`; the new ids re-export the old (`theme/ui/AppBar.tsx:13`, `theme/ui/TextFieldMenu.tsx:10`). Removing the old ids means moving the code and renaming its exports (`topAppBarClass`, `exposedDropdownMenuClass`). Other users: `theme/components/Header.astro:17`, `theme/blocks/carousel/View.tsx:20`, `site/themeParts.mjs:21,45` and `site/themeParts.test.mjs:71`, `src/NavigationParts.tsx:138,260`, `.claude/skills/developer/SKILL.md:191,208`. `src/ui.tsx:3905`'s editor `TopAppBar` is a different component. `site/theme.mjs:452-477` resolves a theme's override by file name, so after the move an override must be `ui/AppBar.tsx`.

**M7. "One pull request per area" breaks *One step, one pull request*** (`.claude/skills/pm/SKILL.md:94-98`: one component per step). Step 4's areas hold 4 to 10 components (4.7: blocks, prose, layout, editor CSS, four folders). Fix: one PR per `comp/<component>.css`, or the owner's exception in the plan.

### Inventory corrections (each belongs in its step's list)
- `migrateScheduled` is in `lib/versions.mjs:123`, not `src/EntryForm.tsx` (called at `src/EntryForm.tsx:885`, `worker/publish.js:49`); related readers `lib/versions.mjs:68,135`, `src/entries.mjs:13-15`, `worker/publish.js:3-4,43-46`.
- `lib/migrate-carousel.mjs` is read at run time by `FORMER.cards` (`lib/blocks.mjs:7,167`); goes only with `FORMER`. `migratedBlock` (`lib/blocks.mjs:226`) only for migrate-content; `NO_ELEVATED` (`lib/blocks.mjs:205-219`) is an unlisted old-form reader.
- `lib/migrate-icons.mjs` is migration only; the run-time Phosphor→Material map is `lib/materialIconMap.mjs` (`src/apps.ts:56,247`, `lib/brandLogos.mjs:5`), which stays.
- Unlisted old-form readers: `lib/remark-checklist.mjs:2`, `lib/remark-list-head.mjs:3`, `lib/remark-block-label.mjs:2` (wired in `lib/markdown.ts:15-17`, `src/markdown.mjs:19-21`, `src/sections.mjs:20-21`); `src/standard/checklist/index.tsx:11`; `lib/section-marker.mjs:13,83` (`FORMER_COLORS`); `lib/colors.ts:42-86` (`LEGACY_NAMES`); `src/apps.ts:238-247` (`iconOf` takes Phosphor names); `src/density.ts:1`; `src/schema.ts:84`; `lib/changeTo.mjs:56,63`; `src/movedRoutes.mjs:79`; `worker/movedAddresses.js:13`.
- CS11 is stale: no `--mo-sys-block-*` is declared (`docs/material-deviations.md:32`); they are 30 `--mo-comp-block-*` in `theme/styles/tokens/blocks/sys.css` (~:60, redeclared ~:170), 752 uses in 65 `theme/styles` files and 41 in `src/`. `scripts/check-colors.allow.mjs` has **no** CS11 entries. Removing them is a ~800-use rename, not an alias removal.
- `LEGACY_HARMONIES` (`lib/dynamic-colors.ts:71,280`): `src/Parts.tsx:158` uses `harmony: 'triadic'` live; tests `lib/colors.test.mjs:122`, `lib/custom-colors.test.mjs:124,133,156`.
- `LEGACY_CATEGORIES`: tests `lib/storeCategories.test.mjs`, `src/sectionChoice.test.mjs:10`, `lib/appTypes.test.mjs:12-16`.
- `DEPRECATED_SHOT_WORDS`: also `scripts/app-screenshots.mjs:62-63`, `src/store.ts:113`, `docs/app-contract.md:76`, `lib/appShots.test.mjs:16`.
- Preview address: only `OLD_PREVIEW`/`renamedPreview`/`oldPreviewWarnings` are the alias (`lib/previewAddress.mjs:6`; users `site/content.ts:7,65`, `scripts/check-content.mjs:48`).
- Phosphor/Lucide drawing: `site/iconPacks.mjs:30-32,57-59`, `site/theme.mjs:19,241-251,374`, `docs/icon-pack-contract.md:21`.
- `standardListClass`'s former name is `plainListClass` (`src/ui.tsx:2826-2827`), no code users.
- Step 2 also edits: `scripts/check-fast-plan.mjs:24` + test `:38,48`, `scripts/screens/support/areas.mjs:110-114`, `.claude/skills/checks/SKILL.md:167,182`, `scripts/mo-names.mjs:62,254` (`RENAMED`) + `mo-names.test.mjs:131`, `lib/migrate-code.test.mjs:7-8`. `check:token-names` has no CI job of its own (`package.json:56,79`, job `static` `check.yml:156`), so `check.yml` needs no edit.
- Stale comments to deleted files: `scripts/rename-m3-classes.mjs:32-34`, `scripts/mo-names.mjs:28,343`, `src/icon.tsx:4-5`, `src/standard/carousel/*:5-6`, `theme/layouts/PageLayout.astro:68`, `src/standard/{cards,list,expand,testimonials}`.

### Nits
1. "before step 2.10": batch 2 ends at 2.9 (`2026-12-02-0-19-9.md:86-87`); say "before batch 3".
2. Demo/starter content verified in today's form (class/icon migrations in memory over 94 files: no change; no former blocks or props), but `check:editor` only prints "!" for old content and exits 0 (`scripts/editor-roundtrip.mjs:291-294`); after step 1 an old form should fail.
3. `--mo-comp-slider-track-thickness` reads five size tokens (`theme/styles/tokens/ui/comp/slider.css:5,15,24,34,44`), not one.
4. FAB label fallbacks are at several sizes (`theme/styles/ui/fab.css:237-243`).
5. Steps 1 and 3 skip Test 1; step 3 moves the app bar's code, so run Test 1 too.
6. Test 5's "no question mark icon" is already `check:screens`; name it.

### Stage 9: can each Test run as written?
Tests 1–6 are runnable on a Preview. Test 1 needs `compare-styles` to be repeatable (M1). Test 2 misses local remaps (B6). Test 3's save/reload is the demo editor's browser storage, not real saving. Test 6 should name the select field. No Test covers the Worker's update or `morpheme migrate` after step 1 (login/save don't work on a Preview): name `check:worker` and `check:starter` green as the proof.

### Questions for the owner
1. **Sites below 0.19.6.** Removing `lib/migrate-code.mjs` and the content migrations means a site that ran an older CMS cannot update. `CLAUDE.md` says `morpheme-website` installs `@morphemecms/cms` from npm and releases go to "the sites". Is `morpheme-website` (and staging, Sara's site) fixed by hand or a script when it next updates?
2. **Theme contract.** Removing `@theme/ui/TopAppBar` and `@theme/ui/ExposedDropdownMenu` breaks themes that override them. Bump `THEME_API` to 9 in step 3?
3. **CS11 block variables.** Renaming 30 `--mo-comp-block-*` tokens (~800 uses) in batch 15 step 3, or in 0.19.10 with the other token names?
4. **Pull request size.** Step 4 one PR per area, or one per component as *One step, one pull request* says?

## Second round (changes only, at fbc99ff), 23:10

Verdict: the fixes for B1-B4 and M1-M7 hold. The new section *The token rule* still has two majors. There are no blockers.

### Majors

**M-A. Rule 2 changes how buttons in cards on a colour look. This breaks *What a step never does*.**
- Evidence: Material declares the button label tokens on `:root` and the section swap, pointing at a role: `theme/styles/tokens/material/comp/button.css:66` (`--mo-comp-button-elevated-label-text-color: var(--mo-sys-color-primary)`), `:77` (text), `:59-60` (tonal), `:68,70` (outlined), `:107,114,122` (selected and unselected). These resolve at `:root`. The card remap at `theme/styles/tokens/blocks/sys.css:196-223` redeclares `--mo-sys-color-primary` etc. on `.mo-block-cards__<color> .mo-block-cards__card`, but the button tokens do not follow it. Because the token is declared, the fallback in `theme/styles/ui/buttons.css:188,235` (`--mo-comp-block-accent`) is never used either. So today a text or elevated button in a filled card on Primary is painted with the page's `primary`. Rule 2 would redeclare these tokens on the card selector, and the button would then take `on-primary-container`. That is a visible change. (The comment at `sys.css:196-223` says "a text button … follows it", but the code does not do that today.)
- Test 7 cannot catch it. None of the coloured cards on `/blocks/cards/` has buttons: the blocks at `demo/src/content/pages/blocks-cards.md:23` (primary), `:35` (secondary) and `:39` (tertiary) have none. The only card with buttons is `:31`, which is elevated and has no colour. So the "look at each card's … buttons" step in Test 7 checks nothing, and `compare-styles` on the demo has no case of it.
- Fix, one of these two: (a) Step 4.1 does not redeclare the button tokens on the card selectors, and the token rule says rule 2 applies only where a role-pointing token already follows the remap today; or (b) treat it as a deliberate fix, approved by the owner and recorded in its pull request, and add a coloured card with a filled and a text button to `blocks-cards.md` so Test 7 and `compare-styles` can see it. I recommend (a), because the plan says no step changes the look.

**M-B. Rule 2 contradicts rule 3 for tokens a theme sets.**
- Evidence: a theme sets tokens in `:root` (`theme/styles/ui.css:13-17`). Rule 2 redeclares a role-pointing default on local selectors (cards on a colour, inverse surfaces). Inside those elements, that declaration beats the theme's `:root` value in the same way rule 3 describes, so a theme's button colour would stop applying inside coloured cards, snackbars and tooltips.
- Fix: rule 2 applies only to tokens no theme sets. Otherwise, the rule must say that a theme setting such a token must also set it on those selectors, and `docs/theme-token-files.md` and the `theme` skill must say the same.

### Nits

1. The stale figures in *Where*: feature/0.19.10 is 147 commits behind feature/0.19.9, not 143. 0.19.9's head is fbc99ff (#1469), not d622934.
2. The vibrant toolbar does not redeclare a role. It redeclares the button and icon-button comp tokens directly (`theme/styles/tokens/ui/comp/button.css:167-176`, `icon-button.css:143`). Rule 2's "selector that redeclares that role" does not describe it. Say that a local selector that sets comp tokens directly keeps them.
3. The vibrant menu `:where(.mo-menu).mo-is-vibrant` (`theme/styles/tokens/ui/comp/menu.css:6`, `theme/styles/ui/menus.css:227`) is a local remap missing from rule 2's list. Step 4.2 (menus) should name it, and Test 7 or Test 2 should look at it.
4. The `--mo-comp-block-accent` fallbacks (`buttons.css:188,235`) read a CS11 token, which is deferred to 0.19.11. Step 4.1 should say what the rule reads once the fallback goes: the M3 token alone, per rule 4.
5. Two plan references check out: `src/NavigationRestParts.tsx:254` is the part *Toolbar*, and `src/NavigationParts.tsx:260` is *ExposedDropdownMenu*. `THEME_API` is 9 at 0.19.10 (`lib/contracts.mjs:32`), as the plan says.

### Owner questions

1. **Buttons in coloured cards.** Should a button in a filled card on Primary, Secondary or Tertiary keep the page's primary colour (today), or take the card's on-container colour (what rule 2 would give)?

## Third round (changes only, at fbc99ff), 23:11

No blockers and no majors. Changes 1, 2, 3 and 5 hold. Change 4 has one wrong count.

### Nits

1. Step 4.2, "the four search tokens read with a fallback and declared nowhere": at fbc99ff it is 24, not four: three search bar tokens (`--mo-comp-search-bar-font-size`, `-shadow`, `-text`) and twenty-one search view tokens (`--mo-comp-search-view-surface`, `-shadow`, `-max-width`, `-header-height`, `-divider-color`, `-docked-surface`, and others). Each one that points at a role goes through rule 2's condition; check whether the search view sits inside a local remap.
2. Rule 2 cites the swap selectors as `tokens/material/comp/button.css:3-5`; the list runs from 3 to 6 (line 6 is the editor's `.mo-editor-text .ProseMirror > …`). Cite `:3-6`.
3. Test 7, "their Vibrant rows": in both parts the vibrant entry is the second item of `colors.map`, not a labelled row. *Menu* has two vibrant menus (actions and groups); say "the vibrant menus" so QA looks at both.

No owner questions.
