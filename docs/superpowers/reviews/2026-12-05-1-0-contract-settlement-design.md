# Consolidated review: 1.0 contract settlement (spec-1-0-settlement.md)

**Adopted by the Architect (5 Dec 2026), first review:** B1 (no `@material/…` alias: the CMS imports Material by the package path,
3.2); B2 (3.3 rewritten: Material's layers stay, a theme's CSS stays unlayered, the owner's Style choices come after it; finished by N1,
R1 and R2 below); B3 (one raise, as the last step: 1.4 and section 5); M1 to M4 and M6 to M12; the test findings (section 6 rewritten:
no QA test edits files or runs checks, and the steps nobody sees are proved by unit tests in their pull requests); the conflicts with
the first 0.19.13 spec and the roadmap items (1.3: a later Cloudflare binding is optional; 4.4: the public list is 0.21.1's import map);
the nits. **Not adopted by the Architect:** M5, which would change the owner's decision of 4 Dec 2026, so it went to the owner. The
owner questions: 1 (Material after the base theme) and 2 (per-size type) are answered in 3.6 and 2.5 from the roadmap and the owner's
rule of 23 Nov 2026; 4 (Material's import address) by the owner's "Fix naming" and "Yes" (3.2); 3 (release notes for a site's own
items) the Architect decided by the order of priority, required only for store items (4.5), which the owner may change.

**Changes review:** N1, N2, N3 and its nits adopted. **Changes review 2:** R1 and its nits adopted (1.4 says step 1; the id `material`
is reserved). **Check 3:** R2 and its nits adopted. **Check 4:** its nit adopted (3.3: the theme's id as its author writes it), and the
note outside its scope (the skill `theme`'s line on `THEME_API`) added to step 8.

**Owner (5 Dec 2026):** M5 / question 1: "keep aa block", confirmed the same day: Price cards and Testimonials stay standard blocks
(spec 2.3; its step that made them apps is removed). The spec approved: "Approved contract".

From the review session "Review (1.0 contract settlement spec)", 5 Dec 2026. Reviewed: `spec-1-0-settlement.md` and `sweep-1-0-contracts.md` (artifact 3L6xvMYkbHpjnhRwo7ArAN), against feature/0.19.10 (e0cbe02), `CLAUDE.md`, `docs/app-contract.md`, the roadmap (`plans/2026-11-14-roadmap-0-18-to-0-24.md`), the approved `specs/2026-12-04-0-19-13-contracts-design.md` and the skills theme, developer, checks, qa and material-3. Nothing was committed, pushed or commented.

**Method.** The EGM plugin install (`claude plugin marketplace add google/elephant-goldfish-model`) was refused by the session's permission classifier, so this review was done by hand following EGM's stages 5 to 9 (uninterrupted): 5 claims extracted, 6 each checked against the files, 7 conflicts with the first spec and the roadmap, 8 buildability and tests, 9 consolidation. Owner decisions quoted in the spec are taken as fixed; where one conflicts, it is flagged, not overturned.

**Verdict.** Not ready to approve: 3 blockers, 12 majors. Most of the spec is sound and the rule in its preamble is right; the blockers are buildability faults in 3.2, 3.3 and the step order, all fixable in the text.

---

## Blockers

### B1. `@material/…` as Material's import address shadows a real npm scope (3.2)
- **Evidence.** `package.json:106,164` depends on `@material/material-color-utilities`, imported by `lib/dynamic-colors.ts:36`, `lib/ref-palette.ts:5` and their tests. The alias today is a Vite `resolve.alias` entry (`site/theme.mjs:436-441`, `'@saturn': fileURLToPath(new URL('theme', pkg))`). An alias key `@material` matches `@material/material-color-utilities` as a prefix and points it at `theme/material-color-utilities`, which does not exist: dynamic colours break on every site build.
- **Fix.** Name the address something no npm scope uses, e.g. `@morpheme-material/…` or a role name `@parent/…` (which also fits 3.1). A regex alias anchored to `^@material/(?!material-color-utilities)` would work but is a fallback-shaped special case; avoid it. The owner's "Fix naming" decided the id `material`; the import address is a separate name (owner question 4).

### B2. The cascade layers in 3.3 cannot be built as written
- **Evidence.**
  1. A top-level layer `base` already exists: `theme/styles/base.css:1-4` declares `@layer mo-app, base, components, prose, utilities, fallback;`. The spec's `@layer base, theme, custom;` reuses the name `base` for a different, outer layer.
  2. "Every theme's CSS in `theme`, by itself, with no change to a theme's files" is false: a theme's `styles/global.css` must first `@import '@morphemecms/cms/theme/styles/global.css'` (`site/theme.mjs:98-104` importProblem; skill theme, *It must have*). Wrapping the theme's file in `theme` puts Material's rules in `theme.*` too, so `base` stays empty and the order means nothing.
  3. App CSS: `lib/appCss.mjs:8,22` emits `@layer mo-app { … }` at the top level. Once `base, theme, custom` is declared first, a new top-level `mo-app` is appended after `custom` and becomes the strongest layer, the opposite of today (`base.css` comment: app CSS is "the first layer").
  4. Unlayered CSS beats every layer: `theme/layouts/Base.astro:148-149` inlines `<style data-page-colors>` and `<style data-motion-springs>` unlayered, and Material's comp token files are imported unlayered by `theme/styles/global.css`. They would beat `theme` and `custom`, so a theme or the owner's Style choices could not override them.
  5. `base.css`'s own comment: "a theme's own unlayered rules beat [Material's]" (the `fallback` layer). Today's theme look depends on being unlayered; moving it into a layer changes which rule wins wherever a theme and Material set the same property at different specificity.
- **Fix.** Write 3.3 as: the CMS (not the theme) loads the parent's CSS in `base` and the theme's own CSS in `theme`; drop `FALLBACK_IMPORT` and importProblem's rule, so every theme's first line changes (say so: "no change to a theme's files" goes); rename Material's inner `base` (e.g. `reset`) and nest `mo-app` as `base.mo-app`; put the comp tokens in `base`, page colours and motion springs in `custom` (or a named layer after `theme`); prove the look with `npm run compare:styles` (`scripts/compare-styles.mjs`), not `compare-html`. Critical-CSS inlining must keep the layer statement first, and 0.20.0's site-only stylesheet must join the same layers.

### B3. The contract numbers rise before the settlement's breaking steps land (section 5 vs the first spec)
- **Evidence.** The first spec's step 9 raises `THEME_API`, `APP_API` and `ICON_PACK_API` "once, in the last step" (`lib/contracts.mjs`: `APP_API = 9`, `THEME_API = 9`, `ICON_PACK_API = 1`). Section 5 runs "after the first spec's steps", so the id rename (3.2), required `parent` (3.1), required `releaseNotes` (4.5), removed inline imports (4.2) and moved `design` (2.2) all land after the raise: an item checked against the raised number would still break, and a second raise would be needed (1.1 says a rename or removal raises it).
- **Fix.** One raise, as the last step of the combined list: move the first spec's step 9 after this spec's step 6, and say so in both specs.

---

## Majors

### M1. `releaseNotes` has two shapes, packs have no version, and site-own items cannot meet it (4.5)
- **Evidence.** `app.json` maps version→string (`docs/app-contract.md:37`, `lib/appManifest.mjs:139`); `theme.json` maps language→version→string (`site/theme.mjs:333-348`, `{ "da-DK": { "1.1.0": "…" } }`; skill theme "by version and language"); `pack.json` has no `version` key at all (`site/icons.mjs:89`: only name, author, license), so its notes have nothing to key on. "English required" contradicts `docs/app-contract.md:59` (a site's own app may have no en-US). A site's own theme, its own apps and a theme's bundled packs (`src/themes/<t>/icon-packs/`) never auto-update. None of the four demo apps (`demo/src/apps/event-notes`, `inline-example`, `kind-dialog`, `kind-sheet`) has `releaseNotes` today.
- **Fix.** One shape for all three files (language→version→text, as themes have); `version` added to `pack.json` in the same step; required only for store items, optional elsewhere; the demo apps get notes in the same PR. Owner question 3.

### M2. "Unknown keys are ignored" must cover nested objects and needs a minimum-CMS key now (1.1, 1.2)
- **Evidence.** Only `app.json` refuses unknown keys today (`lib/appManifest.mjs:126`); `theme.json` and `pack.json` have no unknown-key check (`site/theme.mjs:333-348`, `site/icons.mjs:80-125`), so 1.1's "Today unknown keys fail" is true for one file. Nested objects fail too: `mcp` (`lib/appManifest.mjs:83`) and media providers (`lib/mediaProviders.mjs:63,98`), so D23's "a provider's auth field" is not additive under 1.1 as written. Read scopes are a closed list (`READ_SCOPES`, `lib/appManifest.mjs:23`; unknown fails at :165), so a new scope in 1.x fails on an older CMS. Once unknown keys are ignored, an item that needs a 1.x key silently half-works on a 0.20 site.
- **Fix.** 1.1 says "at every depth, in every object the CMS reads from these files", and that an unknown read scope or hook name is ignored too. Add one optional key now, e.g. `"cms": ">=1.3.0"` (minimum CMS version), checked at install and in `check:content`, so "ignore" never means "silently broken". Update `lib/appManifest.test.mjs:23` (it asserts the opposite).

### M3. FAQPage data lives in a file a theme replaces (2.1)
- **Evidence.** The questions are gathered in `theme/layouts/PageLayout.astro:67-71` (`b.type === 'expand' &amp;&amp; b.props.faq === true`), a file a theme may replace (`THEME_FILES`, `site/theme.mjs:56-67`; skill theme, *It may have*). A theme with its own PageLayout drops the FAQPage data, and posts give none today. Four demo pages use `faq: true` (`home.md`, `contact.md`, `app-store.md`, `blocks-lists.md`).
- **Fix.** `Base.astro` already writes the structured data (:21, :65, :101) but takes `questions` from the layout; have the CMS gather them from the page's or post's `faq` blocks itself, so every layout and posts get it; name the look folder `theme/blocks/faq/`; the four demo pages move to `faq` blocks in the same PR.

### M4. `styles`/`style` misses the Expandable list and the shared-item spec's text (2.2, 2.6)
- **Evidence.** `src/standard/expand/index.tsx:57` has `designField`; `src/standard/rows/listParts.ts:90-91` says "The same for List and Expandable list". 2.2 lists Cards, List and Carousel only. The shared-item spec (`specs/2026-12-03-shared-item-design.md`, around :473-475) says Cards' and List's `design` "stay their own fields here; moving them to `styles` is left for the base theme (0.27.3)"; 2.6 removes only its sections 6 and 7.
- **Fix.** Add the Expandable list to 2.2 and step 5; add to 2.6 that the shared-item spec's 12.4 text changes to "moved to `styles` in 0.19.13 (settlement spec 2.2)".

### M5. Price cards and Testimonials as app blocks is far larger than step 6 says (2.3)
- **Evidence.** Testimonials is a content type, not just a block: `site/testimonials.ts` reads `src/data/testimonials/`; `site/defineSite.mjs:52,75,131,162` has `testimonialsPath` and `lists.testimonials`; `site/home.ts:18` has `testimonials: {heading, show}`; `defaults/standard.ts:26` and `defaults/collections.ts` define it; the editor has its own screens (`src/InlineTestimonials.tsx` and others); `load.ts` reads `@site/standard`'s `standard.testimonials`; `lib/public-imports.mjs:39,40,45,46` and `docs/app-contract.md:170,176` list their `load` as public imports. A theme may only style a standard block (`site/theme.mjs:313`), so `theme/blocks/testimonials/` (List, Slider, Testimonial, View, script.ts) and Venus's look become illegal the day they are app blocks. Step 6 names no file and Test 9 checks only that nothing changed.
- **Fix.** Write 2.3 out: where testimonials' data lives after; what happens to `testimonialsPath`, `lists.testimonials`, home.json's `testimonials`, the editor screens and the public imports; whether a theme may style an app's block (a new rule at `theme.mjs:313` and in the theme skill, or the app carries the looks); the read scope the app needs. Until then step 6 is not buildable. Test 9 gains the block menu and a save.

### M6. The widget card is not "already the editor's shape" (4.3, section 5)
- **Evidence.** `src/widgets/status.tsx:17` draws its own `<SiteCard kind="outlined">`, and `src/DashboardGrid.tsx` wraps each widget in an EditableCard: a card inside a card today. Roadmap 1.9.0 plans exactly this fix. `docs/app-contract.md:412-431` shows the widget drawing its own markup.
- **Fix.** Build it in 0.19.13: the editor draws the card, handle and menu; the built-in widgets and the demo app's widget drop their own card; `docs/app-contract.md` says a widget returns only the card's content. Drop section 5's closing line; add a step and a test (Where `/editor/`, 1280: each widget shows one card outline).

### M7. Removing the inline imports breaks our own demo app and `check:screens` (4.2)
- **Evidence.** `demo/src/apps/inline-example/blocks/tickets/Inline.tsx` imports `@morphemecms/cms/src/inline`; `docs/app-contract.md:446-457` documents it with this app; `check:screens` covers `inlineBlocks`, which this app feeds. "No app of ours uses them" is false.
- **Fix.** Say what happens to `inline-example` in step 1 (removed, or moved off the public path with its screens entry), and that 0.23.2 adding them back is additive.

### M8. App code limits must cover app blocks' code, not only `editor.ts` and page scripts (4.4)
- **Evidence.** An app block's `View.tsx`, `load.ts`, `viewOf.ts` and `Inline.tsx` run `full` at build (`docs/app-contract.md:81`) or in the editor; 4.4 lists only `editor.ts` and page scripts. A later sandbox (1.6, 2.1) would break block code that uses anything else.
- **Fix.** 4.4 lists every app file kind and what each may import (the public list, `lib/public-imports.mjs`) and touch (its own block's element, the props it is given).

### M9. Material's own CSS is physical; the check in 3.4 only covers themes
- **Evidence.** `theme/styles`, `theme/blocks` and `theme/ui` hold about 94 physical left/right declarations. A child theme setting `margin-inline-start` while Material sets `margin-left` gets both; converting Material later (for 4.1) changes what children override, a break after 0.20.
- **Fix.** Step 3 converts Material's CSS too and the check runs on `theme/` as well; `compare:styles` proves no look changed.

### M10. 0.27.0's checks would newly fail themes that pass at 0.20 (3.5)
- **Evidence.** Roadmap 0.27.0 adds checks on raw values and physical directions. A theme that passes `check:themes` at 0.20 and fails at 0.27 is broken by an update, which the freeze forbids, whether or not the rule was "already written".
- **Fix.** Enforce the token rule for themes in `check:themes` from 0.19.13 (preferred), or state that 0.27.0's checks warn for existing themes and fail only for Material and new store submissions.

### M11. `parent` touches more than `THEME_FILES` (3.1, 3.6)
- **Evidence.** The `@theme` fallback in the theme plugin, importProblem (`site/theme.mjs:98-104`), the block-look globs in `src/standard/siteLooks.ts:11` and `src/standard/themeBlocks.ts:11`, the rule at `site/theme.mjs:313`, and the theme skill ("imports nothing from … another theme than Material"; the look of every standard block is required) all assume the fixed `STANDARD_THEME`. Material itself has no parent and would fail "a theme without `parent` fails". Roadmap 0.27.3 says "Material becomes a theme like Venus", in tension with 3.6.
- **Fix.** 3.1: Material (and later the base theme) are the only themes without `parent`; list the files above; the theme skill's *It must have* becomes "the look of every standard block, by tokens, its own CSS or its parent". Owner question 1.

### M12. The id rename's reach is wider than listed (3.2)
- **Evidence.** Missed: `src/themes.ts:50-64`, `src/standard/siteLooks.ts:11`, `src/standard/themeBlocks.ts:11`, `starter/src/data/theme.json`, `starter/tsconfig.json:14` (`"@saturn/*"`), the editor route `appearance/themes/saturn` (`scripts/announce.test.mjs:89`), `scripts/app-screenshots.mjs:114`, `scripts/theme-screenshots.mjs`, `scripts/accessibility.mjs`, `scripts/check-contrast.mjs`, `.claude/skills/theme/SKILL.md:18`, `README.md:8`. Outside this repository: the store's record in `morpheme-appstore` and `morpheme-website`'s `src/data/theme.json`.
- **Fix.** Replace the list with "every `saturn` id and `@saturn` path (`git grep -n saturn -- ':!demo/src/content' ':!demo/public'`)" and name the two other repositories and who changes them, same day.

---

## Tests (section 6): fix before the PM gets the spec
- **T1, T2, T4, T6 ask QA to edit files and run checks**; the qa skill forbids it (rule 1 "Never code. No edits"; :37 a change nobody sees has no test). Make them `node --test` cases in the step's PR (`lib/appManifest.test.mjs`, a theme fixture under `scripts/fixtures/`), and give those steps "How to test: nothing visible".
- **Commands that do not exist**: no root `npm run check:content` or `npm run check:themes`; they run as `node ../../../bin/morpheme.mjs check:themes` in `.morpheme/demo/site/` or as the starter's scripts (skill checks).
- **T3** `git grep -w saturn` matches the demo's planet image (`saturn.webp`, `demo/README.md:22`, the blog post, `blocks-carousel.md`, `demo/src/data/files/sa7n0001.json`); use the path-limited grep in M12, as a developer check, not a QA step.
- **T5** `npx morpheme compare-html` compares markup, not the look; use `npm run compare:styles`. "Read the page's CSS" is no pass/fail Expect; say "the first rule of the first stylesheet is `@layer base, theme, custom;`".
- **T7, T8**: on the Preview saves stay in the browser, so "the saved Markdown has `style`" cannot be read there; move that half to a unit test. T7's FAQPage check needs the published `/blocks/faq/`, not the page QA just edited.
- **T9** adds the block menu and a save (M5).
- **Missing tests**: the widget card (M6), Material's logical properties (M9), `parent` on Material itself.

## Conflicts with the approved first 0.19.13 spec
1. Raise order (B3).
2. The first spec moves `colors.json`, `motion.json` and `icons.json` into `style.json`; 3.3 puts Style choices in `custom`. Consistent, but say once that the CMS emits the Style choices' CSS into `custom`.
3. The first spec styles part blocks like standard blocks; with 2.3 the list of standard blocks a theme must style shrinks in 0.19.16. One line.
4. No other overlap (`data-motion-effect`, `settings`, `designedFor` do not touch this spec's items).

## Roadmap items after 0.20 the spec does not settle
- **0.23.1 per-size type** (owner, 23 Nov 2026: "every part that can change type does so per size") vs 2.5 "a block keeps the one type it saves". Owner question 2.
- **0.27.3** "Material becomes a theme like Venus" vs 3.6 (M11; owner question 1).
- **1.1.0 Forms** adds Worker storage: a site's bindings (`starter/wrangler.jsonc`) are a site file an update must change. Say how (1.3 auto-update or a manual step), or make the binding optional.
- **0.21.1 pre-built editor and import map**: the frozen public list becomes the map's entries; one line in 4.4.
- **1.11 Google Fonts** and **3.1 customizer**: additive once B2 is fixed.

## Nits
- `docs/app-contract.md:3` says `APP_API` is 7; `lib/contracts.mjs` says 9.
- `docs/app-contract.md`'s widget example draws a Phosphor `CalendarCheck`; Phosphor is not in the package.
- 1.1 "Today unknown keys fail" is true for `app.json` only (M2).
- 3.4 "The CMS sets `lang` and `dir`": `theme/layouts/Base.astro:116` sets `lang` only; say where `dir` comes from (`ltr` until 4.1).
- Sweep items are cited by the sweep's old version names in places (1.1 sandbox, 0.28 forms, 0.31, 0.32); use the roadmap's current numbers.
- 2.8: say `style.json`'s colour keys only grow, so the owner's B7 answer holds after 0.20.
- 4.1's citation (`docs/app-contract.md:15,17,81,112-117,251-254`) checks out: wording only, as stated.
- Section 7 "Open for the owner: None" no longer holds (questions below).

## Questions for the owner
1. **Material after the base theme.** Roadmap 0.27.3 says "Material becomes a theme like Venus"; spec 3.6 says Material stays in the package as a parent. Which one holds?
2. **Per-size type.** Your 23 Nov rule says every part that can change type does so per size (0.23.1); spec 2.5 says a block keeps the one type it saves. Does a block's saved type stay one, with per-size looks only?
3. **Release notes for site-own items.** Required for store items only, or also for a site's own themes, apps and a theme's bundled icon packs?
4. **Material's import address.** `@material/…` collides with the npm package `@material/material-color-utilities` (B1). Use `@morpheme-material/…`, or another name?

The full report is also saved in this review session's scratchpad as consolidated_review_report.md. I'll wait for changes and do a changes-only review when you send them.

---

# Changes-only review: 1.0 contract settlement, version 1796430253-d1ca

Review session, 5 Dec 2026. By hand, following EGM stages 5 to 9 as before; checked against feature/0.19.10 (e0cbe02). Nothing committed, pushed or commented.

**Verdict.** Close. Of the first review's 3 blockers and 12 majors, 14 are fixed as written and M5 is correctly put to the owner. The new 3.3 adds one blocker: today's order alone does not make the owner's choices win, and the customizer would need a breaking change later. Two smaller majors and a few nits remain.

## Fixed (verified against the files)

B1 (the alias goes; `@morphemecms/cms/…` already works inside the package, e.g. `site/icons.mjs:10`), B3 (1.4 and step 8), M1, M2, M3 (`Base.astro` is not in `THEME_FILES`, `site/theme.mjs:56-67`, so a theme cannot drop the FAQPage data), M4, M6, M7, M8, M9, M10, M11, M12, 2.5 (now matches the owner's 23 Nov rule), the `dir`, numbering, 2.8 and Forms-binding nits, and the move of the invisible steps to unit tests.

## Blocker

### N1. Leaving themes unlayered does not make the owner's choices win, and the customizer stops being additive (3.3)
- **Evidence.**
  1. Two unlayered rules are decided by specificity first and order second. A theme that sets a token on a more specific selector (`.mo-card { --mo-comp-… }`, `[data-theme="dark"] { --mo-sys-… }`, a section's `.mo-is-primary`) beats a choice the CMS writes on `:root` or `:where(…)`, whatever the order. So "written unlayered after the theme's, so they win" holds only when the theme uses the same selectors. Nothing in the contract or in `check:themes` requires that today.
  2. Component tokens are declared on the component (`CLAUDE.md`, *Every value is a token*: `:where(.mo-icon-button)`, in `@layer components`; 0.19.10 moves every component to it). A value declared on the element beats one inherited from `:root`, whatever the layers. The customizer sets component tokens (owner, 27 Nov 2026: "Increase elevation of an element"), so it must write them on the component's own selector. There, a theme's unlayered `.mo-card` rule (0,1,0) beats the customizer's `:where(.mo-card)` (0,0,0). The customizer notes' example (`specs/2026-11-21-customizer-notes.md:65,93-115`) writes `:root` in three `@layer`s, which the new 3.3 drops. So "the customizer (3.1) only adds" is not true. To make it win later, the CMS would have to restrict a theme's selectors or wrap its CSS in a layer. Either one breaks themes after 0.20.
  3. Where the choices are written today: the site's colours are the inline `<style data-page-colors>` in `theme/layouts/Base.astro` (around :148). Astro adds the bundled stylesheet `<link>`s (`inlineStylesheets: 'never'`, `astro.mjs:115`) at the end of `<head>`, so the colours come before the theme's CSS, not after it. This is plausible, not confirmed: there is no build in this container. Colours are safe only because themes may not set them (first spec). Shape, elevation, spacing and type (first spec, section 4) have no stated place to be written.
  4. "Material's CSS sits in its layers" is only half true. `theme/styles/global.css:3-35` imports `ref.css`, `registry.css` and 27 comp-token files with no `@layer`; only the rules and `sys.css` are layered.
- **Fix (keeps "no change to a theme's files").** Add to 3.3 and to `check:themes` from 0.19.13: a theme declares a `--mo-` token only on the selector Material declares it on (`:root`, `:where(.mo-<part>)`, and the CMS's mode and section selectors). The CMS writes the owner's choices on those same selectors in a stylesheet bundled after the theme's `global.css`, not as an inline `<style>` in `Base.astro`'s head. A unit test on the built CSS proves the order. Then the first spec's test 6 and the customizer both hold, and the customizer only adds. Correct the description of Material's layers (point 4). Step 9 also rewrites the customizer notes' example to the new order, with component tokens written on the component's own selector.

## Majors

### N2. Which themes may be a parent is no longer said (3.1)
- **Evidence.** The first version said "In 0.19.13 the only parent is Material". The new 3.1 drops that. It says a theme's `global.css` "imports its parent's `global.css`", but only Material's has an import address. A store theme lives in `src/themes/theme_<16 hex>/` and a site's theme in `src/themes/<id>/`, with no package path. If Venus can be a parent, the address, the order of the `THEME_FILES` fallback through two levels, and the block-look globs are all undefined.
- **Fix.** "A parent is a theme in the package: Material, and the base theme from 0.27.3." Allowing other parents later only adds.

### N3. Test 2 cannot be run as written
- **Evidence.** "No visible difference" by comparing with the demo is a check by eye, which the qa skill forbids (rule 4, "never by eye"). "The first rule of the first stylesheet is `@layer mo-app, base, …`" is likely false in the built page: the inline `data-page-colors` and `data-motion-springs` styles come first in `<head>` (N1, point 3), and the bundled file starts with whatever Vite puts first.
- **Fix.** The look stays the developer's `npm run compare:styles` output in the PR, and the PM reads it. QA measures two things in the browser: `document.documentElement.dir === 'ltr'`, and one value per page (for example a card's `margin-inline-start` and `border-radius` by `getComputedStyle`) against the same page on the demo. The layer statement goes to the unit test of N1.

## Nits
- **The grep in 3.2** still matches `demo/README.md:22` (`saturn.webp`) and old plans in `docs/superpowers/plans/` (38 files in all). Add `':!demo/README.md' ':!docs/superpowers'`, or grep for the id's uses (`'saturn'`, `"saturn"`, `@saturn`, `themes/saturn`).
- **3.4** "`check:themes` fails on … `theme/`": `check:themes` checks a site's themes, not the package. Material's own check is a repo script (in `check:color-roles`, or a new one) run in CI.
- **3.4** Logical properties cover CSS only. Inline `style` in `View.tsx` and the UI parts (`left:`, `right:` in JS) are outside the check. Say so, or include them.
- **Step 9 timing.** The first spec's step 9 is moved in the last docs pull request. The PM could run that step before this spec's step 9 lands. Make the one-line change when the owner approves, or in step 1.
- **Venus and the store apps fail** `check:themes` and `check:content` against the CMS from npm from 0.19.13 until 0.19.16 (`parent`, the token check, logical properties). That is expected under *No backwards compatibility*. One line in the preamble saves the PM a surprise.
- **Release notes for a site's own items** (4.5, store items only). This was the first review's owner question 3, and the spec now decides it without the owner. `CLAUDE.md` gives the owner "what the product does". It is fine as the Architect's reading of the order of priority, but the spec should say whose decision it is, as 2.3 does.

## Questions for the owner
1. **Price cards and Testimonials** (spec 2.3, its one open question): keep them standard blocks, or make them apps before 0.20 now that the size of the move is known (a content type, its settings, editor screens, public imports, and how a theme styles an app's block)?
2. **Release notes for a site's own items** (spec 4.5): required only for store items, as the spec now says? The Architect decided it; it reads as a product choice.

Saved in this session's scratchpad as changes_review_report.md. I'll wait for further changes.

---

# Changes-only review 2: 1.0 contract settlement, version 1796430502-1038

Review session, 5 Dec 2026. Done by hand, following EGM stages 5 to 9; checked against feature/0.19.10 (e0cbe02). Nothing committed, pushed or commented.

**Verdict.** No blockers. N1, N2 and N3 are fixed, and so are the nits on the step 9 hold, the preamble line, 4.5's attribution and the `.tsx` inline styles. The new selector rule in 3.3 needs one exception, for a theme's own tokens (one major). Four nits are left. Once the major is fixed, the spec is ready to go to the owner with its one open question.

## Fixed
- **N1.** 3.3 now has Base, Theme and Custom. Material's unlayered token files are described correctly. The owner's choices are written on the same selectors, in a stylesheet bundled after the theme's, with a unit test on the built CSS. The customizer's example is rewritten in step 9.
- **N2.** A parent is a theme in the package.
- **N3.** Test 2 now measures values with `getComputedStyle`, which works because computed `margin-inline-start` equals `margin-left` in left-to-right pages. `/blocks/cards/` and `/blocks/lists/` exist (`demo/src/content/pages/blocks-cards.md`, `blocks-lists.md`).
- **The nits.** The step 9 hold is in step 1; the preamble line on Venus and the apps; 4.5 says whose decision it is.

## Major

### R1. The selector rule refuses a theme's own tokens (3.3, with 3.5)
- **Evidence.** 3.3 says "a theme declares a `--mo-` token only on the selector the CMS declares it on". 3.5 says every value a theme's own CSS sets is a token, and the token pattern (`CLAUDE.md`, *Every value is a token*) puts a component's tokens on that component. A theme with a part Material does not have (Venus's own hero, a site theme's own section) must declare its own `--mo-…` tokens on `:where(.its-part)`. The CMS declares no token on that selector, so `check:themes` would fail every such theme. The same goes for a `calc()` or `color-mix()` token a theme adds.
- **Fix.** The rule covers only tokens the CMS declares. A token the CMS declares is set only on the CMS's selectors for it; a token the CMS does not declare is the theme's own, set on its own part's `:where(…)`, and the owner's choices never reach it. Say where a theme's own token names sit, for example `--mo-<theme id>-…`, so they never collide with a token the CMS adds later. Without that, a CMS token added in 1.x could share a name with a theme's token, and an addition would break a theme.

## Nits
- **The grep in 3.2** now looks only for quoted and `@` forms. It misses the uses the spec itself names in backticks: the skill `theme` (`.claude/skills/theme/SKILL.md:18`, "id `saturn`"), `README.md:8`, and the comments in `scripts/accessibility.mjs:2`, `scripts/check-contrast.mjs:43` and `scripts/theme-screenshots.mjs:7`. Add the backticked form and `saturn,`, or keep the `-w` grep with its exclusions plus `':!demo/README.md'`.
- **The list of the CMS's selectors in 3.3** is not complete. Material also declares tokens on the editor's selectors, for example `.mo-editor-text .ProseMirror > :is([data-section-color='primary'], …)` in `theme/styles/tokens/material/comp/button.css:6`. The check should read the selector set from Material's (or the parent's) token files, not from a list in the spec.
- **1.4 still says** the first spec's step 9 moves "in this spec's docs pull request", but step 1 now does it. Change 1.4 to "in step 1".
- **The id `material`** becomes reserved. `themeProblems` should refuse a site's own theme in `src/themes/material/`. A comment in `scripts/theme-screenshots.mjs:7` ("… saturn material") shows a theme by that folder name has been used before.

## Questions for the owner
1. **Price cards and Testimonials** (spec 2.3, the spec's one open question): keep them standard blocks, or make them apps before 0.20 now that the size of the move is known?

Saved in this session's scratchpad as changes_review_report_2.md. I'll wait for further changes.

---

# Changes-only check 3: 1.0 contract settlement, revision 3

Review session, 5 Dec 2026. By hand, against feature/0.19.10 (e0cbe02), checking only the six listed changes. Nothing committed, pushed or commented. **I could not read `morpheme-apps`.** This session can reach only `morpheme-cms`, so I have not checked the cited source (its `CLAUDE.md` and `scripts/variable-names.test.mjs`).

**Verdict.** No blockers, one major (the new token naming against this repository's own rules); changes 2 to 6 are fine.

## Major

### R2. A theme's own `--<theme id>-…` tokens conflict with the token rule and `check:css-tokens` as they are written in this repository (3.3, with 3.5)
- **Evidence.**
  1. The token pattern, which 3.5 applies to themes, says a property that paints or sizes "reads one `var(--mo-…)`". This is in `CLAUDE.md`, *Every value is a token*, and in skill `theme` :70-76 ("for the CMS's stylesheets and every theme"). A Venus rule that reads `var(--venus-surface)` breaks that rule as written.
  2. Skill `theme` :70: "A shared value is a `--mo-…` token; the CMS owns the name."
  3. `scripts/check-css-tokens.mjs:1-11` (in `npm run check`; skill `checks` :167, :180) fails on a custom property that a theme under `src/themes/*` declares on `:root`, `html` or `body` without the `--mo-` prefix. The spec puts a theme's own tokens on its own `:where(…)`, so that is consistent. But a theme-wide value such as `--venus-surface` naturally sits on `:root`, and there it fails.
- **Fix.**
  - In 3.3 or 3.5, say that a theme's property reads one token: a `--mo-…` token, or the theme's own `--<theme id>-…` token.
  - Say whether a theme's own token may sit on `:root`. If it may, `check-css-tokens.mjs` rule 2 changes to allow `--<theme id>-` there. If it may not, the example should be a part token, not `--venus-surface`.
  - Step 9 changes `CLAUDE.md`'s *Every value is a token* line, the skill `theme`'s lines 70 and 74-75, and the check in the same docs pull request. This is not a change to the owner's rule: his words, "Everything must come from a token", do not require `--mo-`.
  - Confirm that the `morpheme-apps` rule says the same, since I could not read it.

## Nits
- None. Checked:
  - **Change 2.** The `-w` grep with its exclusions now returns only the id and alias uses. Its one hit that looks like an image, `src/themes.ts:64`, is the `@saturn/screenshots` alias.
  - **Changes 1.4, 3, 5 and 6** read correctly.
  - **Step 9** lists the skill `theme`.

---

# Changes-only check 4: 1.0 contract settlement, revision 4

Review session, 5 Dec 2026. By hand, against feature/0.19.10 (e0cbe02), checking only the three passages. Nothing committed, pushed or commented.

**Verdict.** No blockers, no majors. R2 is fixed.

**Verified.**
- `scripts/check-css-tokens.mjs:10-11` is the rule cited: a theme's or app's property that collides with a CMS name, or sits on `:root`, `html` or `body` without the prefix, fails. The part-scoped `--<theme id>-<part>-…` tokens on `:where(…)` pass it unchanged.
- Skill `theme` section 3 (`## 3. Tokens and class names`, :69): its first bullet (:70, "A shared value is a `--mo-…` token") and the pattern's point 1 (:74-75) are the right lines for step 9.
- `CLAUDE.md:266` is the *Every value is a token* first bullet that step 9 rewrites.
- 3.5 now matches 3.3.

**One nit.**
- *"theme id" is ambiguous for a store theme.* A theme installed from the store lives in `src/themes/theme_<16 hex>/` (skill `theme` :21), so its folder id is not `venus`. Say that the prefix is the theme's own short name as its author writes it (`venus`), not the install folder.

**Outside the scope of this change, for your notes only.** Skill `theme` :67 says `THEME_API` is in `src/store.ts`; it is in `lib/contracts.mjs`.
