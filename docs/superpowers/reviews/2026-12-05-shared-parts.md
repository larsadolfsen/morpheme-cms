# Review: shared parts (plans/2026-12-05-shared-parts.md)

**Adopted by the Architect (18), 5 Dec 2026.** Round 1: majors 3, 4, 6, 7, 8 and 9 adopted as proposed (the shared state layer dropped;
section *Order*; the table limited to parts M3 names for the same kind of part; the check is an extension of `check:mo-names` for this
plan's classes only; the tooling named in every step; `mo-icon` written by `Drawn` and the bundled icons); majors 1, 2 and 5 put to the
owner, who answered "Yes" to all three (5 Dec 2026, in the Architect's session), and then adopted (0.19.11 does this work; the pattern's
new rule 9, after its rules 7 and 8; section *Edits to the 0.19.11 plan*); every nit adopted. Round 2: all three majors and every nit
adopted ("Yed" is verbatim). Round 3: the major and both nits adopted. Round 4: both nits adopted in revision 5 (the example selector
`:where(.mo-list__item-leading) > .mo-leading-icon`, the class on the icon itself, and the wording of `unset`). Nothing was left
unadopted.

Reviewed 5 Dec 2026 for Architect (18) by a review session, in four rounds: the draft, then changes only in revisions 2, 3 and 4.
Read first: `CLAUDE.md`, the skills `material-3` and `theme`, `plans/2026-12-04-token-pattern.md` and
`plans/2026-11-30-0-19-10-token-and-class-names.md` (0.19.11). Code checked on `feature/0.19.10` at 313855f (rounds 1 and 2) and
157e630 (rounds 3 and 4); the draft's *Today* was counted on `main` at d300d2b, 122 commits earlier.

**Method.** The review was to run EGM (`google/elephant-goldfish-model`, egm-review, stages 5 to 9). The session's permission system
refused the plugin install, so the stages were done by hand: claims taken from the plan, each checked against the files and M3,
conflicts with the plans and the owner's decisions, severity, one report. The session committed, pushed and commented nothing.

**M3 spot-check** (Playwright, the Specs tab's text, 5 Dec 2026): lists, menus, text-fields, chips (assist, filter and input),
search, dialogs, cards, buttons, navigation-drawer, tabs, snackbar, navigation-rail; and `styles/icons/applying-icons`.

## Round 1: the draft (15739 bytes, sha256 cf1b58ed…adc3e)

No blockers. Nine majors; three needed the owner.

### Majors

1. **0.19.11 is "conversion only".** Its decided item 4 (owner, 1 Dec 2026: "I don't want any coding in 0.19.10, only conversion";
   0.19.10 there means 0.19.11) allows no new check, script, token or document. The draft added a check (open question 4), shared
   tokens (rule 1), new markup (step 3: lists, menus, dialogs and tabs drawing the theme's Divider and Badge), a state-layer refactor
   (step 4) and `:has()` logic in place of classes (step 5). Put to the owner.
2. **Rule 1's sketch broke the token pattern.**
   - (a) It used `.mo-dialog { … }` instead of `:where()` in `@layer components` (rule 4).
   - (b) A context set a current value on itself (rule 6).
   - (c) Values leaked through inheritance into nested components, or were shadowed by the part's own declaration. Today the icon
     button sizes its own glyph (`theme/styles/ui/buttons.css:333-337`).
   - (d) `font: var(…)` fed with `--mo-sys-typescale-body-medium-font`, a font family only (`theme/styles/tokens/ui/ref.css:186`), is
     an invalid shorthand.
   - (e) `--mo-supporting-text-*` was neither an M3 name nor `--mo-comp-*` (rule 3).

   Proposed a shared-part rule for the pattern; put to the owner.
3. **The draft's step 4, a shared state layer,** conflicted with 0.19.10 step 6.3 as merged (#1551, 4cb081b). That step paints the
   state layer as a current-value mix in `background` (`tokens/ui/comp/icon-button.css:259-275`, `ui/buttons.css:329`), and step 7
   does the same for every component. The focus ring is already one rule (`theme/styles/base.css:103-110`). Proposed dropping the step.
4. **Order.** 0.19.10 step 7 would build one paint rule per component for these parts, and the plan would then rebuild them.
   "These steps become its batches" was ambiguous against 0.19.11's batches 02 to 06, which go by component group.
5. **The 0.19.11 plan names the replaced parts in more places than section 1.1, rule 3:** 2.1, 3.1 to 3.4 and decided item 5 (owner,
   2 Dec 2026, "6 yes"). Put to the owner.
6. **Rule 1 was applied to parts M3 does not name.**
   - Cards' Specs anatomy prints only "Container".
   - The vertical menu prints "Menu item text" apart from "Label text (optional)".
   - Dialogs' "Button label text" is the button's own label.
   - Search's "Supporting text" is the bar's placeholder.
   - Step 2 still replaced the supporting text of the card, checkbox, radio button, setting row and sheet
     (`theme/ui/BottomSheet.tsx:153`).
7. **The check covered every `mo-has-*`,** but `feature/0.19.10` has 17 distinct ones and the draft named 7. Among the others:
   - `mo-has-accent-color`: written into content by `lib/text-colors.mjs`;
   - `mo-has-text-align-*`: `lib/text-align.mjs:11`;
   - `mo-has-image`: `lib/text-sections.mjs`.

   `mo-has-<word>` is a documented shape (`docs/class-names.md:21`, `scripts/mo-names.mjs:167`).
8. **Tooling the draft did not name:**
   - `scripts/check-m3-names.mjs:72-75` would read `.mo-leading-icon` as a component;
   - `scripts/mo-names.mjs:167`;
   - `site/themeParts.mjs` (a theme's coverage by component prefix).
9. **Not every icon goes through `Svg`.** Some draw without it: `MoreVertIcon`, `CloseIcon`, `AaIcon`, `bodyA`, `AddBlockIcon` and
   `BlockSettingsIcon` in `src/icon.tsx`; an element that `Glyph` clones does too.

### Nits

- The chips rows missed the filter and input chips.
- The navigation drawer is "no longer recommended in the Material 3 Expressive update".
- Snackbar's "Icon (optional close affordance)" is the close button's icon.
- The text field's "Focused active Indicator" kept its own class against rule 1.
- Counts:
  - `size={…}`: 116 is right for literal numbers; 133 in all.
  - Classes: icons 39, label 20, headline 9.
  - "16 / 5 files" could not be reproduced.
- `mo-is-end` has two meanings: `Header.astro:91` (position) and `headerParts.ts:7` (a setting).
- 0.19.11's decided item 1 still raised the contracts in the rename version.
- Test 4 covered only the site, and test 1 cited page text for a value from `docs/m3-tokens`.
- The 0.19.11 plan's target branch is stale.
- Venus's use of `mo-has-children` was not checked (outside the session).

### Verified as stated

- The 12 supporting-text classes exist.
- `dialog.css:150-157` and `bottom-sheet.css:120-126` both write Body medium.
- The list's leading icon is drawn at `size={24}` (`theme/ui/List.tsx:146`) and shown at 1.25rem (`tokens/material/comp/list.css:33`);
  M3 Expressive prints 20 dp.
- Every restating class exists, and `src/*.css` adds none.
- These exist: `.mo-ripple`; the Divider, Badge and Avatar components; `compare-html`; the route `developer/parts/ui`.
- The M3 table matched the pages for lists, text fields, search, dialogs, buttons, navigation drawer, tabs, snackbar and menus
  (apart from major 6). The applying-icons quotes are all present.
- The icon packs do not conflict with *Icons are Material Symbols*: packs, a theme's own icons and brand logos all draw through `Drawn`.

### Questions for the owner (answered "Yes" to all three, 5 Dec 2026, in the Architect's session)

1. **Conversion only.** Should 0.19.11 also do this work, beyond the renames?
2. **Token pattern.** May a component set a shared part's values from its own M3 tokens?
3. **Naming scheme.** Does the scheme change for shared parts?

## Round 2: revision 2 (22090 bytes, sha256 1bfcf596…ad40b9)

Resolved: round-1 majors 1, 3, 5, 6, 7 and 8, major 9 in part, and every round-1 nit.

The new rule against the checks passes all of them:
- `check:css-tokens`: every name starts with `--mo-`, with no collision.
- `check:color-roles` (`mix`, `paint-mix`, `role-redeclare`, `section-roles`): each mapping is a single `var()`.
- `check:token-registry`: not affected.
- Specificity works: (0,0,0) for the part's default, (0,1,0) for a mapping.

No blockers. Three majors:

1. **Parts with no element today.**
   - The button's label is bare `{children}` and its leading icon is a Glyph with no class (`theme/ui/Button.tsx:90-91`).
   - The FAB's icon has no class (`theme/ui/Fab.tsx:57`, `:85`).
   - The split button has no part classes.

   So step 7 could not map them "as named today", and 0.19.11 could not "only rename" them.
2. **The defaults broke whatever was not mapped.**
   - A default from another component's tokens is undefined outside that component (pattern rule 4).
   - With `mo-icon` on every icon, a size default overrides the size attribute of every unmapped icon. Tested in Chromium on an svg
     with `width="24"`: a 20px default draws it at 20x20; `auto` keeps it at 24x24; `currentColor` keeps the inherited colour.
3. **`--mo-comp-icon-color` already exists:** the author's chosen icon colour.
   - It is set on `[data-icon-color]` (`theme/styles/tokens/blocks/comp/icon.css:4-16`).
   - It is read in `theme/styles/blocks/expand.css:19`, `src/editor.css:1221` and `src/ui.tsx:1788`.
   - It is listed in `scripts/m3-names.ours.mjs:1302`.
   - A mapping would tie with it at (0,1,0).

Nits:
- The example selector missed the basic dialog (supporting text is a child of the root, `theme/ui/Dialog.tsx:103`).
- States were not covered.
- The modal rail's scrim was not in the table (its Specs text prints no scrim).
- PM 0.19.10 would in effect hold all of step 7.
- The review file must be added in the docs pull request.
- "Yed" was to be confirmed as verbatim.
- The ours list needs exact names, not a `--mo-comp-icon-*` prefix.

## Round 3: revision 3 (24141 bytes, sha256 1d9ffed6…e5cc14)

Resolved: every round-2 major and nit; "Yed" is verbatim. Tested in Chromium: `auto` and `currentColor` work, and `inherit` works
only indirectly. The checks still pass; `check:css-values` flags only literal lengths.

No blockers. One major: an icon with both `.mo-icon` and `.mo-leading-icon` was painted by two rules at (0,1,0) in one layer, so the
later one won. Tested in Chromium:
- The author's colour (`.mo-icon[data-icon-color]`, red) lost to the list's leading-icon mapping (blue).
- Likewise, a later `.mo-icon` rule painted `auto` over the mapped leading size.

Fix proposed: `.mo-leading-icon` and `.mo-trailing-icon` paint nothing; `.mo-icon` is the one icon paint rule.

Nits:
- The example token was not M3's name: `md.comp.list.list-item.supporting-text.color` is
  `--mo-comp-list-list-item-supporting-text-color`.
- Use `unset`, or say why `inherit` works.

## Round 4: revision 4 (24695 bytes, sha256 ece00214…eef28b)

Resolved: the round-3 major (one icon paint rule on `.mo-icon`, reading `--mo-comp-part-icon-*`) and both nits.

**Verdict: no blockers, no majors.** Two nits for the step's developer:

- **Where a leading or trailing icon's class sits.** `.mo-leading-icon` and `.mo-trailing-icon` must be on the same element as
  `.mo-icon` (the svg), as test 1 already expects.
  - Its own `:where(.mo-icon)` declaration shadows any value inherited from a wrapper. Today the list's class is on the wrapper span
    (`theme/ui/List.tsx:143`), so a mapping there would never reach the icon.
  - The example `:where(.mo-list__item) > .mo-leading-icon` names an element that does not exist today. `feature/0.19.10` has no
    `.mo-list__item` class (the item is `.mo-list__item-container`, `theme/ui/List.tsx:94`), and the icon's parent is
    `.mo-list__item-leading`. Write the example as `:where(.mo-list__item-leading) > .mo-leading-icon`, or name the 0.19.11 element.
- **Wording.** `unset` on a custom property inherits the parent's value of that token, so "the token holds no value" holds only
  where no ancestor sets it. The result is the same either way (the property inherits), so this is wording only.
