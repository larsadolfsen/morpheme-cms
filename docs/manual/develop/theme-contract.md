# Theme contract

What a theme must provide, what it may change and what it may not, as `themeProblems` checks it.

## Overview

A theme is a look only, built on the default theme *Material* (id `saturn`, `theme/`). A theme owns no content, knows no app and imports nothing from an app or from another theme than Material [skill `theme`, §1]. The contract is `THEME_API` 8 in `lib/contracts.mjs`; a change that breaks a theme written to the older contract raises it [`lib/contracts.mjs`, `src/store.ts`; skill `changesets`].

A theme lives in `theme/` (Material, in this package), `src/themes/<id>/` (a site's own), `src/themes/theme_<16 hex>/` (installed from the store) or `morpheme-apps/themes/<id>/` (the owner's store themes) [skill `theme`, §1]. The code checks the contract in `themeProblems` (`site/theme.mjs`), run by `npm run check:content` and `check:themes`. When this page and the code differ, the code is checked and this page is fixed [skill `theme`, intro].

A theme's look is its maker's. Only Material is held to Material 3's exact values; no theme is failed for accessibility [owner, 25 Nov 2026: "Venus must look like venus"; skill `theme`, §4 and §5].

## Specs

### What a theme must have

- `theme.json` with `name`, `version` (`X.Y.Z`), `author`, `icon`, and `license` (with `thirdParty` for fonts, code or images it brings) [`site/theme.mjs`, `themeProblems`].
- `styles/global.css`. Its first import is `@import '@morphemecms/cms/theme/styles/global.css';`. Material's own imports `./base.css` [`importProblem`].
- The look of every standard block and of every UI part in every kind, by tokens or by its own CSS. Material has a `blocks/<type>/View.tsx` for each standard block; another theme has the look of a block only where it draws it differently [`themeProblems`; skill `theme`, §2].

A theme never copies Material or one of its files. What a theme does not write, Material draws with the theme's tokens and CSS [skill `theme`, §1].

### What a theme may have

| Part | Rule | Source |
| :--- | :--- | :--- |
| Layouts and templates | `layouts/PageLayout.astro`, `layouts/PostLayout.astro`, `components/Post*`, `ShareRow.astro`, `RelatedPosts.astro`, `PostCard.tsx`, `templates/Home\|Blog\|Category\|New\|NotFound.astro`, each under Material's name. | `THEME_FILES` |
| Editor parts | `editor/previews.tsx`, `editor/looks.mjs`. | `THEME_FILES` |
| A block's look | `blocks/<type>/View.tsx` and its parts, and `script.ts`, only for a standard block type. Without a `View.tsx`, a file that replaces one of Material's parts by the same name (`expand/Accordion.tsx`). | `themeProblems` |
| Icons | `icons/<name>.svg`: one `<svg>` with a `viewBox`, by a Material Symbols name the site draws. | `iconProblems` |
| Icon packs | `icon-packs/<pack>/` with its `pack.json`, keyed by Material Symbols names, never named like a system pack. See [icon pack contract](icon-pack-contract.md). | `themeProblems` |
| `"icons"` in `theme.json` | The icon pack it uses while the owner chose none: a system pack or one of its own. | `themeProblems` |
| `"motion"` in `theme.json` | `expressive`, `standard` or `calm`, used while the owner chose none. | `themeProblems`, `lib/motion.ts` |
| `"templates"` in `theme.json` | The page templates it offers, from `single`, `full`, `sidebar-left`, `sidebar-right`, with no repeats; the first is the default. | `lib/page-template.mjs` |
| `description`, `highlights`, `releaseNotes` | Text by language, e.g. `{ "en-US": "…", "da-DK": "…" }`; `releaseNotes` by version and language. | `themeProblems` |
| `"store": true` | Only a theme in the store; never Material. | `themeProblems` |
| `accessibility.json` | Written by `morpheme accessibility`, never by hand. | skill `theme`, §5 |

### What a theme must not do

- Have a block of its own, or a block's contract (`index.tsx`, `shared.ts`, `texts.ts`, `list.ts`, `fields.ts`, `view.ts`, `load.ts`). A block and its contract belong to the editor (`src/standard/<type>/`) or to an app [`themeProblems`].
- Draw a block twice (`Site.astro`, `draw.tsx`). `View.tsx` draws it on the site and in the editor [`themeProblems`].
- Write a colour value of its own. The colours are the site's (*Business › Colors*), used through their role tokens [skill `theme`, §2].
- Write durations or easing of its own, except for a continuous indicator. Motion comes from the scheme (`--mo-sys-motion-spring-*`) [skill `theme`, §2].
- Use breakpoints of its own. The five are Material 3's: compact under 600, medium 600, expanded 840, large 1200, extra-large 1600 (`--mo-ref-breakpoint-*`, `atLeast()` in `lib/breakpoints.mjs`) [skill `theme`, §2].
- Change `blocks.css` or `ui.css` for itself. Its rules on the CMS's classes go in its `global.css` or in files it imports [skill `theme`, §2].
- Load anything from another address. A store theme's CSS imports only from `@morphemecms/cms/…` and its own folder; its fonts are in `fonts/` [`storeImportProblems`; CLAUDE.md, *Fonts are self-hosted*].

### Tokens, classes and fonts

- A shared value is a `--mo-…` token. The CMS owns the name, the theme sets its value once on `:root`, and a block or a section may override it on its own root [`docs/css-tokens.md`; skill `developer`, §4].
- A theme never makes a second name for a value that has a `--mo-` name. Its private value is `--mo-theme-*`, declared and read only in its own folder, and only when no `--mo-` token exists [skill `theme`, §3].
- Every class starts with `mo-` (`mo-<component>`, `mo-<component>__<part>`, `mo-is-<state>`, `mo-has-<what>`, `mo-block-<type>`). No Tailwind [`docs/class-names.md`; `check:mo-names`, `check:tailwind`].
- A theme sets its fonts only through `--mo-ref-typeface-brand` (display, headline and title large) and `--mo-ref-typeface-plain` (the other eight styles). It never sets a `--mo-sys-typescale-*-font` token or a text `font-family` [skill `theme`, §3; `docs/theme-token-files.md`].
- Material's tokens are in `theme/styles/tokens/`, one declaration of each. Its Material 3 values are Material's only [`docs/theme-token-files.md`; skill `theme`, §3].

### Material is different

Material follows Material 3 exactly, including where Material 3 falls short of WCAG; the checks that compare a value with Material 3 run only when the theme in use is Material (`isMaterialTheme()` in `scripts/theme-statement.mjs`). A theme is never changed to pass a Material-only check; if one fails on another theme, the check is the bug [skill `theme`, §4].

### A store theme

Its folder is copied into a site as it is: everything it needs is in it or in `@morphemecms/cms`. A change gets the next version and a release note in `releaseNotes`, in both languages; a released version never changes. No content of any customer is in a public theme [skill `theme`, §7].

## Guidelines

- Check a theme with `npm run check:content` (the contract), `check:themes` (screens and contrast with each installed theme) and, in `morpheme-apps`, `npm test` and `npm run check` [skill `theme`, §6].
- Look at a theme as a person does: build it and open the home page, `/blocks/`, a post and the editor, on a phone and a computer, in light and dark [skill `theme`, §6].
- A theme's own decision about its design is not a check's: never add a check that changes a theme's look.

## Accessibility

No rule until the base theme. A theme's `accessibility.json` and its statement on the theme page keep working; no theme is asked to fill it in [CLAUDE.md, *Accessibility*; skill `theme`, §5].

Checked: 10 Dec 2026 · M3: none (breakpoints quoted from skill `theme`) · MWG: none · Every site: the contract is the same for Material, a store theme and a site's own theme; a theme meets it through `themeProblems` whichever site installs it.
