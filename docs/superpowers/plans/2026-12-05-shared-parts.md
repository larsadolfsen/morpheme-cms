# Shared parts, layout read from the content, one place per value (plan)

**Status**: Approved by the owner, 5 Dec 2026 ("Yes", in the Architect's session), after its review in four rounds. Written 5 Dec
2026 by the session *List items structure* on the owner's word ("No I want you to create a plan to correct this all over", "Not just
icons", "Yed"); reviewed the same day (`reviews/2026-12-05-shared-parts.md`: round 1 no blockers, 9 majors, all adopted or put to the owner; round 2 no blockers, 3 majors, adopted; round 3 no blockers, 1 major, adopted; round 4 no blockers, no majors);
revised by the Architect (18). **Placed in 0.19.11 *Token and class names*** (Architect (18), 5 Dec 2026), the version that renames every
class, so each class is renamed once, to its final name. Path when merged: `docs/superpowers/plans/2026-12-05-shared-parts.md`.

**The owner's decisions on it (5 Dec 2026, in the Architect's session):**
1. **The token pattern** (asked: may a component also set the size and colour of a shared part inside it, from its own Material 3
   values?): "Yes". Section *The pattern's new rule* below; it is built from 0.19.10's step 7.
2. **0.19.11's scope** (asked: should 0.19.11 also do this work, beyond the renames?): "Yes". This replaces, for this plan's work only,
   the 0.19.11 plan's decided item 4 (owner, 1 Dec 2026: "I don't want any coding in 0.19.10, only conversion").
3. **Class names** (asked: a part M3 names in several components gets one shared name, a part found in one component keeps its
   component name; confirm?): "Yes". This changes the 0.19.11 plan's decided item 5 (owner, 2 Dec 2026: "6 yes") for shared parts only.

**Why** (owner, 5 Dec 2026): "We're not really supporting lines. We are supporting a subhead, a headline, and a supporting text ... We're supporting the anatomy."; "can we have a base class that's called leading icon that is modified based on where it's placed rather than having a leading icon for every place?"; "Not just icons". The first case, list items whose height comes from their anatomy (no `lines`, no line classes), is already 0.19.10 step 7.L (Architect, 5 Dec 2026). This plan does the same everywhere else.

**Related plans**: `plans/2026-11-30-0-19-10-token-and-class-names.md`, renumbered 0.19.11 (owner, 3 Dec 2026), renames every class to
`.mo-<component>__<part>` (its section 1.1, rule 3); this plan changes that scheme for shared parts (section *Edits to the 0.19.11
plan*). `plans/2026-12-04-token-pattern.md` (0.19.10 steps 6 and 7) gets one new rule (section *The pattern's new rule*). 0.19.10
*Clean foundation* renames none of these classes; its step 7.L removes only the list's line classes.

## M3, as read

Read with Playwright on 5 Dec 2026: the Specs tab of these 35 components at `https://m3.material.io/components/<slug>/specs`: app-bars, badges, buttons, button-groups, cards, carousel, checkbox, chips, date-pickers, dialogs, divider, extended-fab, fab-menu, floating-action-button, icon-buttons, lists, loading-indicator, menus, navigation-bar, navigation-drawer, navigation-rail, progress-indicators, radio-button, search, bottom-sheets, side-sheets, sliders, snackbar, split-button, switch, tabs, text-fields, time-pickers, toolbars, tooltips. Also `https://m3.material.io/styles/icons/applying-icons`. The review spot-checked 11 of them (lists, menus, text fields, chips, search, dialogs, cards, buttons, navigation drawer, tabs, snackbar). Only the pages' text was read, not their images. A step reads the images of the parts it changes (skill `material-3`).

The anatomy names M3 prints in more than one component, for the same kind of part:

| M3 part | Components whose anatomy names it (as printed) |
| :--- | :--- |
| Icon | Buttons "Icon (optional)", Extended FAB, FAB, Icon buttons, Split button, Navigation bar, Navigation rail, Navigation drawer, Tabs "Icon (optional)", Checkbox, Switch, Dialogs "Icon (optional)" |
| Leading icon | Lists, Menus "Leading icon (optional)", Text fields "Leading icon (optional)", Search, Chips (assist, filter and input) |
| Trailing icon | Lists, Menus "Trailing icon (optional)", Text fields "Trailing icon (optional)", Search "Trailing icon and avatar (optional)", Chips (filter and input) |
| Label text | Buttons, Extended FAB, Split button, Lists, Navigation bar, Navigation rail, Navigation drawer, Tabs "Label", Chips, Text fields |
| Supporting text | Lists, Menus "Supporting text (optional)", Text fields "Supporting text (optional)", Dialogs, Snackbar, Tooltips |
| Headline | App bars, Dialogs "Headline (optional)", Side sheets, Navigation drawer, Time pickers |
| Trailing text | Lists, Menus "Trailing text (optional)" |
| Divider | Lists, Menus "Divider (optional)", Dialogs "Divider (optional)", Side sheets, Tabs, Search ("a divider separates the search bar and results") |
| Badge | Menus "Badge (optional)", Navigation bar, Navigation rail, Navigation drawer "Badge label text", Tabs "Badge (optional)" |
| Active indicator | Navigation bar, Navigation rail, Navigation drawer, Tabs |
| Avatar | Lists "Leading avatar", Search "Trailing icon and avatar (optional)" |
| Scrim | Dialogs, Bottom sheets, Side sheets (modal), Navigation drawer |
| Container | every component |

Not in the table, because M3 names a different part there: the vertical menu's "Menu item text" (printed apart from "Label text (optional)"; it stays `.mo-menu__item-text`); Dialogs' "Button label text" (the button's own label); Search's "Supporting text" (the bar's placeholder); Snackbar's "Icon (optional close affordance)" (the icon of its close icon button, which sizes it); Cards (the Specs anatomy prints only "Container"); the filled text field's "Focused active Indicator" (a line, not a container like the navigation's indicator, so it keeps its own class). The navigation drawer is "no longer recommended in the Material 3 Expressive update"; its parts follow the table while it exists.

On icons, M3 asks for one design across the product: "Apply weights consistently", "Don't mix different weights" and one style (outlined, rounded or sharp). What changes with the place is size ("Optical sizes range from 20dp to 48dp"), colour (the component's tokens), fill ("Bottom navigation with filled symbols in selected and unselected states") and grade (-25 for a light icon on a dark background, positive for an active state).

## Today, as found

Counted on main at d300d2b; the review confirmed the class names on feature/0.19.10 at 313855f, where 56 files of `theme/ui` and
`theme/styles/ui` have changed since (0.19.10 steps 4.x and 6.3). Each step recounts on the newest line and gives its `git grep`.

- **One part per component, even where M3's part is the same.** Supporting text has 12 classes: `mo-list__item-supporting`, `mo-menu__item-supporting`, `mo-text-field__supporting`, `mo-dialog__supporting-text`, `mo-snackbar__supporting-text`, `mo-tooltip__supporting-text`, `mo-sheet__supporting-text`, `mo-card__supporting`, `mo-date-picker__supporting-text`, `mo-checkbox__supporting`, `mo-radio-button__supporting` and `mo-setting-row__supporting`. Each one restates its type role: `mo-dialog__supporting-text` (`dialog.css:150-157`) and `mo-sheet__supporting-text` (`bottom-sheet.css:120-126`) both write Body medium's size, line height and weight. Icons have 39 classes on feature/0.19.10 (`mo-list__item-leading-icon`, `mo-text-field__leading-icon`, `mo-menu__item-icon`, `mo-nav-bar__icon` …), each with its own width, height and colour. Label text has 20 and headline 9.
- **Classes that restate the content.** Found in `theme/ui/`, `theme/blocks/` and `theme/components/`:
  - list item: `mo-list__item-two-line`, `mo-list__item-three-line` (now 0.19.10 step 7.L) and `mo-list__item-with-control`;
  - text field: `mo-has-leading-icon`, `mo-is-multiline` and `mo-is-without-label` (still to check: a label read only by screen readers may still be in the HTML);
  - switch: `mo-switch__icons`;
  - chip: `mo-is-removable`;
  - dialog: `mo-has-icon`;
  - card: `mo-has-media` (still to check: a block can pass its own image without `.mo-card__media`);
  - carousel: `mo-has-header`, `mo-has-cards` and `mo-has-no-media`;
  - header: `mo-has-children` (Venus uses it; the step checks `morpheme-apps`) and the submenu's `mo-is-end` (`Header.astro:91`, its place among its siblings). The menu button's `mo-is-end` (`headerParts.ts:7`, the side the header's settings put it on) is an author's setting and stays;
  - popup: `mo-has-close-space`;
  - blog posts: `mo-is-empty`;
  - text section: `mo-text-after-heading`.

  The editor's own CSS (`src/*.css`) uses the theme's part classes and adds none of these. Other `mo-has-*` classes (17 distinct on feature/0.19.10) are the author's settings or are written into content (`mo-has-accent-color`, `mo-has-muted-color`, `mo-has-text-align-*`, `mo-has-image`, `mo-has-side`, `mo-has-columns`, `mo-has-badge`); this plan does not touch them.
- **Icon size set twice.** `size={…}` is passed to `Svg`, `Glyph` or `Icon` 133 times, 116 with a literal number (54 in `theme/ui/`, 42 in `src/`, 20 in `theme/blocks/` and `theme/components/`). Many CSS rules also set an icon's width. Where they disagree, the CSS wins silently: the list's leading icon is drawn with `size={24}` (`theme/ui/List.tsx:146`) and shown at 1.25rem (`tokens/material/comp/list.css:33`).
- **Already shared, and the model to follow.** The ripple (`theme/styles/ui/ripple.css`): one `.mo-ripple` for every part, tuned with `--mo-comp-ripple-*`. The focus ring is one rule (`theme/styles/base.css:103-110`). The theme's Divider, Badge and Avatar components exist, but the lists, menus, dialogs, navigation and tabs draw their own dividers and badges instead of using them.

## The rules

1. **One class for a part M3 names in more than one component, for the same kind of part** (owner, 5 Dec 2026, decision 3). M3's name,
   without the component: `.mo-icon`, `.mo-leading-icon`, `.mo-trailing-icon`, `.mo-label-text`, `.mo-supporting-text`, `.mo-headline`,
   `.mo-trailing-text`, `.mo-active-indicator` and `.mo-scrim`, used only in the components the table lists for it. Divider, badge and
   avatar use their own components (`.mo-divider`, `.mo-badge`, `.mo-avatar`). A part that exists in one component only, or that M3 names
   differently, keeps `.mo-<component>__<part>` (the cards', checkbox's, radio button's, setting row's and sheet's supporting text; the
   menu item text). The container is each component's root, not a shared part. M3 gives three names for a small line over or under a
   title: the list's *Overline*, the app bar's *Subtitle* and the rich tooltip's *Subhead*. They stay three parts, because M3 names them
   differently. A part that has no element of its own stays the root's own content: the label text of Buttons and the Split button is
   the button's text (`theme/ui/Button.tsx:90-91`), so it gets no `.mo-label-text` and no new element; the button's paint rule reads M3's
   label-text tokens. How a shared part takes its values is the pattern's new rule (below).
2. **What the content shows is read, not restated.** No class says that a part is there or missing, how many lines an item has, or where it stands among its siblings. CSS reads that itself, with `:has()`, sibling selectors (`~`, `+`), `:empty` or `:nth-*`. Classes stay for what the content cannot show: M3's variants, sizes, states and the author's settings (the 0.19.11 plan's `mo-is-*`).
3. **Every value is set in one place.** An icon's size and colour come from the CSS of the component it sits in, through rule 1 and the
   pattern's new rule. `Drawn` (`src/icon.tsx:177`), through which every pack, a theme's own icons and the brand logos draw, writes
   `mo-icon`, and so do the bundled icons that do not go through it (`MoreVertIcon` :231, `CloseIcon` :259, `AaIcon` :278, `bodyA` :299
   and what it draws, `AddBlockIcon` and `BlockSettingsIcon` :326-327) and an element `Glyph` clones (:222). The `size` prop goes
   wherever a component's CSS sets the size, and the step decides the attribute's fallback (an `<svg>` without width is 300 × 150 until
   the CSS loads).

Nothing looks or works differently after any step.

## The pattern's new rule

Owner, 5 Dec 2026 (decision 1). Added to `plans/2026-12-04-token-pattern.md`, *The pattern*, as rule 9 (after its rules 7, *No fallback*, and 8, *A theme*), and to the skill `theme`
(section 3) and `CLAUDE.md`'s *Every value is a token* (one bullet), in the docs pull request that commits this plan:

> **9. A shared part takes its values from the component it sits in** (owner, 5 Dec 2026). A part M3 names in several components
> (`plans/2026-12-05-shared-parts.md`, rule 1) declares its current-value tokens, `--mo-comp-part-<part>-<property>` (for example
> `--mo-comp-part-supporting-text-color`, `-font-size`, `-line-height`, `-font-weight`, `-tracking`; the `part-` keeps them apart from a
> component's own `--mo-comp-<component>-*`, such as the author's icon colour `--mo-comp-icon-color`), on `:where(.mo-<part>)` in
> `@layer components`, and one rule paints it from them, with longhands, never the `font` shorthand. Each component that holds the part
> sets those tokens from its own M3 tokens with a selector aimed at its own part only, from the element that holds it with a child
> combinator, never a bare descendant (`:where(.mo-list__item-content) > .mo-supporting-text { --mo-comp-part-supporting-text-color:
> var(--mo-comp-list-list-item-supporting-text-color); … }`), so a part inside a nested component takes that component's values. A state
> (selected, disabled, error) switches the component's own current-value token (rule 5), and the mapping reads that token, so a state
> needs no mapping selector of its own. Icons have one paint rule, on `.mo-icon`, which reads `--mo-comp-part-icon-*`;
> `.mo-leading-icon` and `.mo-trailing-icon` paint nothing and are only where a component maps its values onto those same tokens
> (`:where(.mo-list__item-leading) > .mo-leading-icon { --mo-comp-part-icon-size: …; }`), so no two rules paint one icon. A leading
> or trailing icon's class sits on the icon itself (the `svg`, with `.mo-icon`), never on a wrapper, whose values `:where(.mo-icon)`
> would shadow (today the list puts it on the wrapper span, `theme/ui/List.tsx:143`; step 1 moves it). An author's setting beats a component's mapping: the author's icon colour stays
> `[data-icon-color]` on the icon and is read at higher specificity (`.mo-icon[data-icon-color]`, (0,2,0)). This is the one exception to
> rule 6: a component sets current-value tokens, only on its own shared parts.

The part's own declaration on `:where(.mo-<part>)` gives each token a neutral value, never another component's token (which is undefined
outside that component): `auto` for an icon's width and height, so an icon outside the table keeps its `size` attribute;
`currentColor` for a colour; `unset` for a type property (a CSS-wide keyword: the token inherits its parent's value, and where no
ancestor sets it the `var()` is invalid at computed time and the property falls back to `unset`; either way the property inherits,
because every type property is inherited). So every token is declared (`docs/theme-token-files.md`, *Adding a token*)
and read with no fallback, and a part where no component maps it looks as it does today. The token names that are not M3's go in
`scripts/m3-names.ours.mjs` one by one, with the reason, never as a prefix (`--mo-comp-icon-*` would also take in `--mo-comp-icon-button-*`).

## Order

- **0.19.10, step 7** (one pull request per component): where a component has a part in the table, it maps that part's values by rule 9
  onto the part as it is today, and the part's one paint rule lists today's selectors (`:is(.mo-dialog__supporting-text,
  .mo-list__item-supporting, …)`). Each step-7 pull request lists, for each part of its component in the table, the element it has today.
  An icon with no class is selected by its place (`.mo-fab > svg`, `theme/ui/Fab.tsx:57` and `:85`; the button's leading icon,
  `theme/ui/Button.tsx:91`); a label with no element stays the root's text (rule 1). Nothing is built twice: 0.19.11 only renames, and
  writes `mo-icon` on those icons through `Drawn`. Since nearly every component has a part in the table, PM 0.19.10 holds step 7 as a
  whole until rule 9 is merged into the token-pattern plan; steps 4.7, 5 and 7.L are not held.
- **0.19.11**: the shared-part steps 1 to 3 run as one batch right after its batch 01 and before 02 to 06, so 02 to 06 rename the
  remaining parts around them. Step 4 runs with 02 to 06 (each group's restating classes go in the batch that renames that group). Step
  5 is the contract.

## Steps

Each step is one pull request. Every step:
- reads the M3 pages of the parts it changes (text and images) and names them;
- changes `theme/`, `src/`, `demo/` and the tooling that reads class names in place, with no aliases (0.19.11 plan, section 1.2):
  `scripts/check-m3-render.mjs`, `scripts/screens/*`, `scripts/m3-names.ours.mjs` (its `classes`, so `scripts/check-m3-names.mjs:72-75`
  does not read `.mo-leading-icon` as a component), `scripts/mo-names.mjs:167` (a shared part is not `mo-<component>`),
  `site/themeParts.mjs` (a theme's coverage counts a shared part), `docs/class-names.md` (the shape of a shared part) and the skill
  `theme`, section 3;
- lists what changes in Venus, the store apps and *Sara* (0.19.11 plan, decided item 1);
- runs `npx morpheme compare-html <before>` on the demo, `npm run compare:styles` on the editor's screens, `check:screens`,
  `check:themes` and `check:m3-render`, with no difference except what the step names;
- copies its tests into **How to test**.

1. **Icons.** `.mo-icon` from `Drawn` and the bundled icons (rule 3); an icon outside the table keeps its `size` attribute (rule 9's
   `auto`). `.mo-leading-icon` and `.mo-trailing-icon` for lists, menus, text fields, search and chips; `.mo-icon` for the bare *Icon* of buttons, the FABs, icon buttons, split button, navigation, tabs, checkbox, switch and dialogs. Size and colour by rule 9, and `size` goes where the CSS decides (rule 3). The component icon classes of those parts go.
2. **Text parts.** `.mo-label-text`, `.mo-supporting-text`, `.mo-headline` and `.mo-trailing-text` replace the component classes of the parts the table lists, and only those. The list's `headline` is M3's *Label text* and becomes `.mo-label-text`. The cards', checkbox's, radio button's, setting row's and sheet's supporting text and the menu item text keep their component classes.
3. **Divider, badge, avatar, scrim and active indicator.** Lists, menus, dialogs, side sheets, tabs, search and the navigation draw the theme's Divider and Badge. `mo-list__item-leading-avatar` and `mo-chip__avatar` use `.mo-avatar`. The scrims of the dialog, the sheets and the navigation drawer become `.mo-scrim` (the navigation rail's Specs print no scrim, so the
   modal rail's keeps its own class, or goes if M3's images show none). The navigation bar's, rail's, drawer's and tabs' indicators become `.mo-active-indicator`. The filled text field's line keeps its own class.
4. **Classes that restate the content** (rule 2), with 0.19.11's batches 02 to 06, each group in the batch that renames it:
   - text field, switch, chip, list control, dialog and card;
   - carousel, header (the submenu's `mo-is-end` only), popup, blog posts and text section;
   - the last batch sweeps `src/`, `theme/` and `demo/` for any left, and extends `check:mo-names` (open question 4).
5. **Contract.** `THEME_API` and `APP_API` go up once, with 0.19.13's contract change (1.0 settlement spec, 1.4). Venus, the store apps and *Sara* are updated, as the 0.19.11 plan does for its renames.

(The draft's step 4, one shared state layer, is dropped: 0.19.10 step 6.3 (#1551) paints each component's state layer as a current-value
mix in its one paint rule, step 7 does the same for every component, and the focus ring is already one rule.)

## Edits to the 0.19.11 plan

Made in the docs pull request that commits this plan and its review (`reviews/2026-12-05-shared-parts.md`, both rounds), in
`plans/2026-11-30-0-19-10-token-and-class-names.md`:

- **Decided item 1:** `THEME_API` and `APP_API` rise once in 0.19.13, not in the rename version (1.0 settlement spec, 1.4).
- **Decided item 4:** add "Except the shared-parts plan (`plans/2026-12-05-shared-parts.md`), which 0.19.11 also builds (owner, 5 Dec
  2026: "Yes")."
- **Decided item 5 and section 1.1, rule 3:** add "A part M3 names in several components, for the same kind of part, is
  `.mo-<part>` (shared-parts plan, rule 1; owner, 5 Dec 2026: "Yes")"; its example `.mo-list-item__headline` becomes
  `.mo-label-text`.
- **Sections 3.1 to 3.4:** `.mo-extended-fab__icon` and `__label` become `.mo-icon` and `.mo-label-text`; `.mo-list-item__headline`,
  `.mo-list-item__supporting-text` and `.mo-list-item__leading-avatar` become `.mo-label-text`, `.mo-supporting-text` and `.mo-avatar`;
  `.mo-menu-divider` becomes the theme's Divider; `.mo-navigation-bar__active-indicator` becomes `.mo-active-indicator`;
  `.mo-switch__icon` becomes `.mo-icon`. Section 2.1's card parts stay, because M3's card anatomy names only the container.
- **Batches:** the shared-parts batch goes after batch 01 (section *Order*).
- **Target branch:** `feature/0.19.10-m3-standardization` is stale; the plan's PM cuts `feature/0.19.11` when it starts.

## Tests

The steps change no look, so most tests compare before and after. QA reads computed values on the Preview, never by eye (skill `qa`).

```
1. Icons keep their sizes and colours
   Where: /editor/#developer/parts/ui, computer 1280, light and dark
   Do: in the live List, Text field, Menu, Chip, Navigation rail and Button samples, read getBoundingClientRect() and the colour of each icon
   Expect: the same width, height and colour as on the base branch's Preview, for every icon. Each has the class mo-icon, and a leading or trailing icon also has mo-leading-icon or mo-trailing-icon
   Source: this plan, rules 1 and 3; docs/m3-tokens/md.comp.list.json (md.comp.list.list-item.leading-icon.expressive.size, 20dp)

2. Supporting text keeps its type
   Where: /editor/#developer/parts/ui, computer 1280, light
   Do: read getComputedStyle() of the supporting text in the live List, Text field, Menu, Dialog, Snackbar and Tooltip samples
   Expect: font-size, line-height, letter-spacing, weight and colour the same as on the base branch's Preview; each element has the class mo-supporting-text
   Source: this plan, rule 1; the Specs tab of each of those components

3. A text field reads its own content
   Where: /editor/#developer/parts/ui, computer 1280, light
   Do: in the live Text field samples, find a field with a leading icon and a multi-line field
   Expect: neither has mo-has-leading-icon or mo-is-multiline; the label starts after the icon at the same x as on the base branch's Preview; the multi-line field's icons sit level with its first line
   Source: this plan, rule 2; https://m3.material.io/components/text-fields/specs ("Leading icon (optional)", "Multi-line text field")

4. The site and the editor look the same
   Where: /, /blocks/, every /blocks/<name>/, computer 1280 and phone 390, light; and the editor's screens that compare:styles covers
   Do: open each page; run npm run compare:styles against the base branch
   Expect: no page error, the same screenshot as on the base branch's Preview, and compare:styles green
   Source: this plan, "Nothing looks or works differently"
```

Each step's pull request lists only the tests for the parts it changes, plus test 4. A step with nothing to see beyond tests 1–4 says so.

## Open questions

1. **Order with the class renames.** Answered (Architect (18), 5 Dec 2026): the plan is placed in 0.19.11; section *Order*.
2. **The list's "headline".** Answered by M3: the list's anatomy names it *Label text*, so it is `.mo-label-text` (step 2).
3. **Icons as SVG files or the Material Symbols variable font** (owner, later). Not part of this plan, which keeps the SVG files and
   the icon packs (`CLAUDE.md`, *Icons are Material Symbols*). It is asked when a version takes it up.
4. **A check.** Decided (Architect (18), 5 Dec 2026): `check:mo-names` is extended in step 4's last batch. It fails on the classes this
   plan removes (rule 2's list above and the line classes) and on a component's own class for a part the table lists (a name list
   generated from the table). Other `mo-has-*` classes, the author's settings, stay allowed. No allowlist.
5. **Parts not found in M3's anatomy text:**
   - the button's trailing icon (`mo-button__trailing-icon`; Buttons anatomy: "Icon (optional)");
   - the navigation rail's trailing supporting text (`mo-nav-rail__trailing-supporting`).

   The step that touches each reads M3's images. If M3 doesn't show the part, it goes, or is recorded in `docs/material-deviations.md`.
