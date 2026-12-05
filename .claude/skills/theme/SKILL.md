---
name: theme
description: Use when a session builds, changes or checks a theme for @morphemecms/cms - Material (`theme/`), Venus or another store theme (`morpheme-apps/themes/<id>/`), or a site's own theme (`src/themes/<id>/`) - "theme", "Venus", "Material", "look", "tokens", "--mo-", "accessibility.json", "check:themes", "theme page", or any change to a stylesheet or a token in `theme/` or `src/*.css`. Holds the theme contract (what a theme must, may and may not do), its tokens and class names, and how a theme is measured and classified for accessibility.
---

# Theme

Announce "Using theme". Owner, 25 Nov 2026: one skill for everything a theme maker needs, in English, in this repository; it replaces
the former Danish rules page in `morpheme-website/docs/rules.md` and the skill `site-editor-theme` there, which now point here. The rules are checked
by `themeProblems` in `site/theme.mjs` (`check:content`, so `check:themes`); when this skill and the code differ, the code is checked
and this skill is fixed in the same pull request.

**A theme's look is its maker's.** Venus looks like Venus (owner, 25 Nov 2026: "Venus must look like venus"). No check changes a
theme's design: only Material is held to Material 3's exact values, and no theme is failed for accessibility (section 5).

## 1. What a theme is

- **A look only, built on Material.** Every theme builds on the standard theme *Material* (id `saturn`, `theme/`). What a theme does not
  have (a file, a block's look) is Material's, drawn with the theme's CSS. Never copy Material or one of its files.
- **Where it lives.** Material in this repository (`theme/`); the owner's store themes in `morpheme-apps/themes/<id>/`, checked against
  the CMS from npm; a site's own theme in `src/themes/<id>/`; a theme installed from the store in `src/themes/theme_<16 hex>/`.
- **It owns no content.** It reads the site's (`src/data/`, `src/content/`, `@morphemecms/cms/site/`) and never writes it.
- **It knows no app** and imports nothing from an app or another theme than Material.

## 2. The contract

**It must have**

- `theme.json` with `name`, `version` (`X.Y.Z`), `author` and `icon`, and `license` (with `thirdParty` for fonts, code or images it
  brings). Optional: `description` and `highlights` by language (`{ "en-US": "…", "da-DK": "…" }`), `releaseNotes` by version and
  language, `"store": true` for a store theme.
- `styles/global.css`, whose first import is `@import '@morphemecms/cms/theme/styles/global.css';` (Material's own imports
  `./base.css`).
- The look of every standard block and of every UI part in every kind (`theme/ui/`, `ui.css`), by tokens or its own CSS.

**It may have**

- layouts (`layouts/PageLayout.astro`, `layouts/PostLayout.astro`), the post page's parts (`components/Post*`, `ShareRow.astro`,
  `RelatedPosts.astro`, `PostCard.tsx`) and the standard pages' templates (`templates/Home|Blog|Category|New|NotFound.astro`), each
  under the same name as Material's (`THEME_FILES` in `site/theme.mjs`);
- `editor/previews.tsx` and `editor/looks.mjs`;
- the look of a standard block: `blocks/<type>/View.tsx` and its parts, and `script.ts`, only for a type Material has; or, without a
  `View.tsx`, a file that replaces one of Material's parts by the same name (`expand/Accordion.tsx`);
- its own icons (`icons/<name>.svg`, one `<svg>` with a `viewBox`, by a name the site draws) and icon packs (`icon-packs/<pack>/`,
  keyed by Material Symbols names, never named like a system pack), and `"icons"` in `theme.json`: the pack it uses when the owner chose
  none;
- `"motion"` in `theme.json`: `expressive`, `standard` or `calm`, used while the owner chose none;
- `"templates"` in `theme.json`: the page templates it offers, from `single`, `full`, `sidebar-left`, `sidebar-right`, no repeats, the
  first the default (without it, `single`, `sidebar-right`, `sidebar-left`);
- `accessibility.json`, written by `morpheme accessibility` (section 5), never by hand.

**It must not**

- have blocks of its own, or a block's contract (`index.tsx`, `shared.ts`, `texts.ts`, `list.ts`, `fields.ts`, `view.ts`, `load.ts`):
  those are the editor's (`src/standard/<type>/`) or an app's;
- draw a block twice (`Site.astro`, `draw.tsx`): `View.tsx` draws it on the site and in the editor;
- write a colour value of its own: the colours are the site's (*Business > Colors*), used by their role tokens;
- write durations or easing of its own: motion comes from the scheme (`--mo-sys-motion-spring-*`, `motionSpring`/`motionTiming` in `lib/motion.ts`), except for a
  continuous indicator;
- use breakpoints of its own: Material 3's five (compact under 600, medium 600, expanded 840, large 1200, extra-large 1600;
  `--mo-ref-breakpoint-*`, `atLeast()` in `lib/breakpoints.mjs`);
- change `blocks.css` or `ui.css` for itself (its own rules on the CMS's classes go in its `global.css` or files it imports);
- load anything from another address. A store theme's CSS imports only from `@morphemecms/cms/…` and its own folder (`./`, `../`
  inside it; fonts in `fonts/`).

`THEME_API` in `src/store.ts` is the contract a theme is written to; a change that breaks a theme written to the old one raises it
(`CLAUDE.md`; skill `changesets`).

## 3. Tokens and class names

- **A shared value is a `--mo-…` token** (`docs/css-tokens.md`); the CMS owns the name. A role is set by its name
  (`--mo-sys-color-primary`, `--mo-sys-color-on-surface`; an elevation level has `-color` and `-shadow`).
- **The token pattern** (owner, 4 Dec 2026; `CLAUDE.md`, *Every value is a token*; `docs/superpowers/plans/2026-12-04-token-pattern.md`),
  for the CMS's stylesheets and every theme:
  1. **Every value is a token.** A stylesheet's property that paints or sizes (a colour, a length other than `0`, an opacity, a time,
     a shadow) reads one `var(--mo-…)`. A literal sits only in a token's declaration.
  2. **A calculation sits in a token's declaration**, never in the property that paints: `color-mix()` and `calc()` that use a token
     are written as the value of a `--mo-…` token, and the property reads that token.
  3. **M3's names and M3's pairs.** A token takes M3's name (`md.comp.icon-button.filled.disabled.container.color` is
     `--mo-comp-icon-button-filled-disabled-container-color`). Where M3 prints a colour and an opacity, both are tokens, and a third
     token holds their mix. A token with no M3 name (a current value, see 5; the mix of a pair; an editor part's own token) is listed
     in `scripts/m3-tokens.ours.mjs` with its reason.
  4. **A component's tokens are declared on the component**, in `@layer components`, on `:where(.mo-<component>)` so the specificity
     stays low. Material's own values (`tokens/material/comp/<component>.css`) are declared the same way, in the same layer, after the
     base, so they win by order. A token declared on the component shadows one of the same name inherited from any ancestor, whatever
     the layer, so a component moves to this rule in one pull request with Material's declarations and every context that sets its
     tokens. Declared there, a token follows what the component sits in (a section on Primary, Secondary or Tertiary, an inverse
     surface, dark mode) with no extra selectors. System (`--mo-sys-*`) and reference (`--mo-ref-*`) tokens stay on `:root` and the
     section swap selectors.
  5. **A state switches tokens; one rule paints.** A component has a few current-value tokens (for the icon button
     `--mo-comp-icon-button-container`, `-icon`, `-outline`, `-outline-width`, `-state-layer`). A kind (`.mo-is-filled`), a size or a
     state (`:hover`, `:focus-visible`, `:active`, `[aria-pressed='true']`, `:is(:disabled, [aria-disabled='true'])`) only sets
     current-value tokens to M3's tokens. Every hover, focus and pressed selector excludes `:is(:disabled, [aria-disabled='true'])`.
     One rule reads the current-value tokens and paints; no kind, state or context rule paints.
  6. **A context sets M3's tokens on the component inside it**, never on itself and never a current-value token:
     `:where(.mo-toolbar).mo-is-vibrant .mo-icon-button { --mo-comp-icon-button-standard-icon-color: … }`. The contexts are listed per
     component in `docs/theme-token-files.md`, *Contexts*.
  7. **No fallback.** A rule reads `var(--mo-…)` with no second argument: the CMS declares every token with its M3 value.
  8. **A theme** sets a component's tokens on the component (`.mo-icon-button { --mo-comp-icon-button-filled-container-color: … }`),
     unlayered, so it wins over the CMS's declarations in `@layer components`, and the system tokens on `:root`. A theme that wants a
     context to differ sets the token on that context's selector too. A theme sets M3's tokens (the pairs), never a current-value
     token.
  9. **A shared part takes its values from the component it sits in** (owner, 5 Dec 2026). A part M3 names in several components
     (supporting text, label text, headline, the icons, active indicator, scrim; `docs/superpowers/plans/2026-12-05-shared-parts.md`)
     declares its current-value tokens `--mo-comp-part-<part>-<property>` on `:where(.mo-<part>)` with neutral values (`auto`,
     `currentColor`, `unset`), and one rule paints it. Each component sets them from its own M3 tokens on its own part only, with a child
     combinator (`:where(.mo-list__item-leading) > .mo-leading-icon { --mo-comp-part-icon-size: … }`); icons have one paint rule, on
     `.mo-icon`. The one exception to rule 6.

  The example, the icon button (tonal, outlined, standard, hover, focus and pressed are built the same way):

  ```css
  /* theme/styles/tokens/ui/comp/icon-button.css, in @layer components */
  :where(.mo-icon-button) {
    --mo-comp-icon-button-filled-disabled-container-color: var(--mo-sys-color-on-surface);
    --mo-comp-icon-button-filled-disabled-container-opacity: 0.1;
    --mo-comp-icon-button-filled-disabled-container: color-mix(in srgb, var(--mo-comp-icon-button-filled-disabled-container-color)
      calc(var(--mo-comp-icon-button-filled-disabled-container-opacity) * 100%), transparent);
    --mo-comp-icon-button-container: transparent;
    --mo-comp-icon-button-icon: var(--mo-comp-icon-button-standard-icon-color);
  }
  :where(.mo-icon-button).mo-is-filled {
    --mo-comp-icon-button-container: var(--mo-comp-icon-button-filled-container-color);
    --mo-comp-icon-button-icon: var(--mo-comp-icon-button-filled-icon-color);
  }
  :where(.mo-icon-button).mo-is-filled:is(:disabled, [aria-disabled='true']):not(.mo-icon-button__busy) {
    --mo-comp-icon-button-container: var(--mo-comp-icon-button-filled-disabled-container);
    --mo-comp-icon-button-icon: var(--mo-comp-icon-button-filled-disabled-icon);
  }
  /* theme/styles/ui/buttons.css: the one rule that paints */
  .mo-icon-button {
    background: var(--mo-comp-icon-button-container);
    color: var(--mo-comp-icon-button-icon);
  }
  ```
- **Never a second name for a value that has a `--mo-` name.** A theme's private value is `--mo-theme-*`, declared and read only in its
  own folder, and only when no `--mo-` token exists. A theme never redeclares a name the CMS declares for something else.
- **Every class starts with `mo-`** (`docs/class-names.md`: `mo-<component>`, `mo-<component>__<part>`, `mo-is-<state>`,
  `mo-has-<what>`, `mo-block-<type>`); no Tailwind (`check:tailwind`, `check:mo-names`).
- **Fonts.** A theme sets its fonts only through `--mo-ref-typeface-brand` (display, headline and title large, baseline and emphasized) and
  `--mo-ref-typeface-plain` (the other eight styles), the two typefaces of Material 3. It never sets a `--mo-sys-typescale-*-font` token or a
  `font-family` of its own for text (`docs/theme-token-files.md`, *Fonts*).
- **The browser first** (owner, 5 Dec 2026; `docs/superpowers/plans/2026-12-05-shared-parts.md`, Part 2, rule 7). Where the browser has a
  behaviour natively, the code uses it. A feature that is Baseline Widely available replaces the script that does it by hand. A feature
  that is only Newly available may be used with a script for the browsers without it; that script is removed once the feature is Widely
  available. This is browser support (Modern web, `CLAUDE.md`, *The order of priority*, 2), not an older form of our own code, so *No
  backwards compatibility, no fallback* does not cover it. A pull request that starts or stops using a Baseline feature names its status
  on that day (web-features on npm, the data web.dev and MDN show) and updates the table below. The Architect reads the table when it
  plans each line; a feature that has become Widely available gets a step in that line that removes its script.

  | Newly available feature | Used in | Script for the browsers without it | Widely available (expected) |
  | :--- | :--- | :--- | :--- |
  | Popover API | `theme/ui/Menu.tsx`, the editor's tooltip (`src/ui.tsx`) | `theme/ui/dropdownMenu.script.ts` | 2027-07-27 |
  | `<details name>` | `theme/ui/List.tsx` | `theme/blocks/expand/script.ts` | 2027-03-03 |
  | `field-sizing` | `theme/styles/ui/text-field.css`, `src/editor.css` | `theme/ui/textField.script.ts` (a growing field's height) | 2028-12-16 |
- Material's tokens are in `theme/styles/tokens/` (`docs/theme-token-files.md`); its exact Material 3 values are Material's only.

## 4. Material is different

Material follows Material 3 exactly (owner, 21 Nov 2026), including where M3 falls short of WCAG; skill `material-3` for every change to
it. The checks that compare a value with Material 3 (`isMaterialTheme()` in `scripts/theme-statement.mjs`: button sizes, leading space,
dialog corners, carousel gaps …) run only when the theme in use is Material. **A theme is never changed to pass a Material-only check:**
if one fails on another theme, the check is the bug; report it (the PM brings it to the Architect).

## 5. Accessibility: measured and classified, never failed

Owner, 25 Nov 2026: "We agreed upon not testing themes for wcag etc, but classify instead"; also for the page and post editor, "because
this may run on the site theme"; spec `docs/superpowers/specs/2026-11-25-themes-classified-design.md`. Owner, 26 Nov 2026: "Base theme adheres to
wcag. Not others.": only the base theme adheres to WCAG 2.2 AA; this is about theme values, and our code's behaviour stays a hard check on every theme
(`CLAUDE.md`, *Accessibility*).

- **A theme's values are classified.** The target size of each interactive part the theme styles (WCAG 2.5.8, 24 px: each button size, icon button, chip, switch, field,
  menu item, tab …, `PARTS` in `lib/accessibility.mjs`) is one check each, measured and written into the theme's `accessibility.json` by `morpheme accessibility [<theme>]`;
  the score is the share of parts that pass. Corners and spacing have no criterion and stay out; the focus ring's width and offset are a later part. No check fails on them,
  for any theme.
- **Colours are not a theme's.** Owner, 26 Nov 2026: "No, the colors are chosen by the user. Our color editor is responsible for contrast". A theme writes no
  colour, so contrast (1.4.3, 1.4.11 as colour, the focus ring's colour) is the colour editor's (`src/Colors.tsx`): no check fails on it and no theme shows it (not on its page, not in
  its output, not in its `accessibility.json` or score); only Material's demo colours are still printed, as before. The `check:screens` surface-roles unit runs on Material only.
- **Our code is a hard check on every theme.** Keyboard use, a focus ring on keyboard focus at all, names for screen readers, roles and
  states, focus order, status messages (WCAG 1.1.1, 1.3.1, 2.1.1, 2.1.2, 2.4.3, 2.4.6, 2.4.7, 2.4.11, 3.3.1, 3.3.2, 4.1.2, 4.1.3). A
  failure is a CMS bug whatever the theme; a theme does not work around it. A theme that removes the focus ring (`outline: none` with no
  ring) fails here.
- The split is `lib/accessibility.mjs`; a finding it does not place counts as our code.
- **The statement is measured, never written by hand.** Run `morpheme accessibility` after a change to the theme's look and commit the
  file; a person may add a reason after the measured sentence. `morpheme-apps`' release runs it before a theme is sent to the store. The
  editor shows it on the theme's page ("meets WCAG 2.2 AA" or "falls short", with the parts and "Measured with Morpheme <version>").
- **The base theme** (0.22.3, `docs/superpowers/specs/2026-11-21-base-theme-notes.md`) is the one exception: every finding is a hard
  check for it, theme values included.

## 6. Checking a theme

- `npm run check:content`: the contract (`themeProblems`), names, tokens.
- `check:themes` (skill `checks`): the screens and contrast checks with each installed theme; it prints the theme's classification.
- In `morpheme-apps`: `npm test` and `npm run check` (the CMS's checks on every theme in `themes/`).
- Look at it as a person does: build, and take screenshots of the home page, a page with every block (`/blocks/`), a post and the
  editor, on a phone and a computer, light and dark (skill `developer`, *Screenshots in the pull request*).

## 7. A store theme

- Its folder is copied into a site as it is: everything it needs is in it or in `@morphemecms/cms`.
- A change gets the next version (one step) and a release note in `theme.json`'s `releaseNotes`, in both languages; a released version
  never changes. Only the owner releases (`morpheme-apps`: `npm run release -- <id>`).
- Nothing of any customer's content (names, pages, images) in a public theme.
