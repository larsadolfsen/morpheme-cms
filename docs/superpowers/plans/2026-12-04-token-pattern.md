# The token pattern (plan, 0.19.10)

**Status:** approved by the owner, 4 Dec 2026 ("Yes yes"), after its review in two rounds (`docs/superpowers/reviews/2026-12-04-token-pattern.md`). The same answer kept #1497 in 0.19.9 (section *0.19.9*). Written by Architect 11.

**Owner, 4 Dec 2026:** "Everything must come from a token. If there is a calculation the calculation must be in a token."; "the
calculated value sits in the token declaration rather than the css"; "I want to implement this all over"; "The red faded icon needs
to be correct"; on where it goes: the pattern, the icon button and the clean-up in 0.19.10 ("Yes, write it"), no fallback (the CMS
declares every token with its M3 value), and a theme sets component tokens on the component and system tokens on `:root` ("Yes").

**Goal** (0.19.10's): the code holds one way of doing each thing. Here: one way to give a component a value, so a person or an AI
that reads a stylesheet finds every value as a named token, and a theme changes a component by setting its tokens.

**Where:** `feature/0.19.10`, run by PM 0.19.10, as step 6 (after step 4.5, before 4.6) and step 7 (after step 5). One step,
one pull request, squash-merged, QA on its Preview. This plan replaces *The token rule* of
`plans/2026-12-03-0-19-10-clean-foundation.md` (its docs pull request #1489 wrote that rule into `docs/theme-token-files.md`, *Adding a
token*, step 5, and step 6.1 below replaces it there). 0.19.9 gets no step of this plan; its one part is the forward merge of `main`
(*0.19.9* below).

## The pattern

1. **Every value is a token.** A stylesheet's property that paints or sizes (a colour, a length other than `0`, an opacity, a time, a
   shadow) reads one `var(--mo-…)`. A literal sits only in a token's declaration.
2. **A calculation sits in a token's declaration**, never in the property that paints: `color-mix()` and `calc()` that use a token are
   written as the value of a `--mo-…` token, and the property reads that token.
3. **M3's names and M3's pairs.** A token takes M3's name (`md.comp.icon-button.filled.disabled.container.color` is
   `--mo-comp-icon-button-filled-disabled-container-color`). Where M3 prints a colour and an opacity, both are tokens, and a third
   token holds their mix:
   `--mo-comp-icon-button-filled-disabled-container: color-mix(in srgb, var(…-color) calc(var(…-opacity) * 100%), transparent)`.
   A token with no M3 name (a current value, see 5; the mix of a pair; an editor part's own token) is listed in
   `scripts/m3-tokens.ours.mjs` with its reason.
4. **A component's tokens are declared on the component** (`.mo-icon-button`), in `@layer components`, with the base selector
   wrapped so its specificity stays low (`:where(.mo-icon-button)`). Material's own values for them (`tokens/material/comp/<component>.css`)
   are declared the same way, in the same layer, after the base declarations, so they win by order. A token declared on the component
   shadows one of the same name inherited from any ancestor, whatever the layer, so a component moves to this rule in one pull
   request together with Material's declarations and every context that sets its tokens (rule 6). A token declared there resolves on the component, so it follows
   the roles of what it sits in: a section on Primary, Secondary or Tertiary, the cards on a colour, an inverse surface and dark mode,
   with no extra selectors. System tokens (`--mo-sys-*`) and reference tokens (`--mo-ref-*`) stay on `:root` and the section swap
   selectors, as today.
5. **A state switches tokens; one rule paints.** A component has a few current-value tokens (for the icon button
   `--mo-comp-icon-button-container`, `-icon`, `-outline`, `-outline-width`, `-state-layer`). A kind (`.mo-is-filled`), a size or a
   state (`:hover`, `:focus-visible`, `:active`, `[aria-pressed='true']`, `:is(:disabled, [aria-disabled='true'])`) only sets
   current-value tokens to M3's tokens. Every hover, focus and pressed selector excludes `:is(:disabled, [aria-disabled='true'])`.
   One rule reads the current-value tokens and paints (`background`, `color`, `box-shadow`); no kind, state or context rule paints.
6. **A context sets M3's tokens on the component inside it**, never on itself and never a current-value token: the vibrant toolbar
   is `:where(.mo-toolbar).mo-is-vibrant .mo-icon-button { --mo-comp-icon-button-standard-icon-color: … }`, not
   `:where(.mo-toolbar).mo-is-vibrant { … }` (a token declared on the component shadows one inherited from the toolbar). Its
   specificity beats the component's `:where()` base, and the state rules read what it set.
7. **No fallback.** A rule reads `var(--mo-…)` with no second argument (`CLAUDE.md`, *No backwards compatibility, no fallback*): the
   CMS declares every token with its M3 value, so nothing is left to fall back to.
8. **A theme** sets a component's tokens on the component (`.mo-icon-button { --mo-comp-icon-button-filled-container-color: … }`) and
   the system tokens on `:root`. A theme writes these declarations unlayered, so they win over the CMS's declarations in
   `@layer components`, contexts included; a theme that wants a context to differ sets the token on that context's selector too
   (`docs/theme-token-files.md` lists them per component). A theme sets M3's tokens (the pairs), never a current-value token.
9. **A shared part takes its values from the component it sits in** (owner, 5 Dec 2026). A part M3 names in several components
   (`plans/2026-12-05-shared-parts.md`, rule 1) declares its current-value tokens, `--mo-comp-part-<part>-<property>` (for example
   `--mo-comp-part-supporting-text-color`, `-font-size`, `-line-height`, `-font-weight`, `-tracking`; the `part-` keeps them apart from a
   component's own `--mo-comp-<component>-*`, such as the author's icon colour `--mo-comp-icon-color`), on `:where(.mo-<part>)` in
   `@layer components`, and one rule paints it from them, with longhands, never the `font` shorthand. Each component that holds the part
   sets those tokens from its own M3 tokens with a selector aimed at its own part only, from the element that holds it with a child
   combinator, never a bare descendant (`:where(.mo-list__item-content) > .mo-supporting-text { --mo-comp-part-supporting-text-color:
   var(--mo-comp-list-list-item-supporting-text-color); … }`), so a part inside a nested component takes that component's values. A state
   (selected, disabled, error) switches the component's own current-value token (rule 5), and the mapping reads that token, so a state
   needs no mapping selector of its own. Icons have one paint rule, on `.mo-icon`, which reads `--mo-comp-part-icon-*`;
   `.mo-leading-icon` and `.mo-trailing-icon` paint nothing and are only where a component maps its values onto those same tokens
   (`:where(.mo-list__item-leading) > .mo-leading-icon { --mo-comp-part-icon-size: …; }`), so no two rules paint one icon. A leading
   or trailing icon's class sits on the icon itself (the `svg`, with `.mo-icon`), never on a wrapper, whose values `:where(.mo-icon)`
   would shadow (today the list puts it on the wrapper span, `theme/ui/List.tsx:143`; step 1 moves it). An author's setting beats a component's mapping: the author's icon colour stays
   `[data-icon-color]` on the icon and is read at higher specificity (`.mo-icon[data-icon-color]`, (0,2,0)). This is the one exception to
   rule 6: a component sets current-value tokens, only on its own shared parts.

   The part's own declaration on `:where(.mo-<part>)` gives each token a neutral value, never another component's token (which is undefined
   outside that component): `auto` for an icon's width and height, so an icon outside the table keeps its `size` attribute;
   `currentColor` for a colour; `unset` for a type property (a CSS-wide keyword: the token inherits its parent's value, and where no
   ancestor sets it the `var()` is invalid at computed time and the property falls back to `unset`; either way the property inherits,
   because every type property is inherited). So every token is declared (`docs/theme-token-files.md`, *Adding a token*)
   and read with no fallback, and a part where no component maps it looks as it does today. The token names that are not M3's go in
   `scripts/m3-names.ours.mjs` one by one, with the reason, never as a prefix (`--mo-comp-icon-*` would also take in `--mo-comp-icon-button-*`).

**The example** (the icon button; tonal, outlined, standard, hover, focus and pressed are built the same way):

```css
/* theme/styles/tokens/ui/comp/icon-button.css, in @layer components */
:where(.mo-icon-button) {
  --mo-comp-icon-button-filled-disabled-icon-color: var(--mo-sys-color-on-surface);
  --mo-comp-icon-button-filled-disabled-icon-opacity: 0.38;
  --mo-comp-icon-button-filled-disabled-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-icon-button-filled-disabled-container-opacity: 0.1;
  --mo-comp-icon-button-filled-disabled-icon: color-mix(in srgb, var(--mo-comp-icon-button-filled-disabled-icon-color)
    calc(var(--mo-comp-icon-button-filled-disabled-icon-opacity) * 100%), transparent);
  --mo-comp-icon-button-filled-disabled-container: color-mix(in srgb, var(--mo-comp-icon-button-filled-disabled-container-color)
    calc(var(--mo-comp-icon-button-filled-disabled-container-opacity) * 100%), transparent);
  /* … the same for standard, tonal and outlined (outlined: unselected outline, selected container) … */
  --mo-comp-icon-button-container: transparent;
  --mo-comp-icon-button-icon: var(--mo-comp-icon-button-standard-icon-color);
  --mo-comp-icon-button-outline: transparent;
  --mo-comp-icon-button-outline-width: 0;
}
:where(.mo-icon-button).mo-is-outlined {
  --mo-comp-icon-button-outline: var(--mo-comp-icon-button-outlined-outline-color);
  --mo-comp-icon-button-outline-width: var(--mo-comp-icon-button-small-outlined-outline-width); /* each size sets its own */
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
  box-shadow: inset 0 0 0 var(--mo-comp-icon-button-outline-width) var(--mo-comp-icon-button-outline);
}
```

On a section on Primary, the disabled icon is the section's on-colour (on-primary-container) at 38 %, because on-surface is remapped
there (`theme/styles/tokens/material/sys.css`); it is never the button's own colour faded, and the button itself is never dimmed with
`opacity`.

## Steps

### Step 6: the pattern, its check and the icon button (after step 4.5, before 4.6)

**6.1 Docs** (an Architect docs session; the PM gives the slot and merges once the Architect says the texts match):

- `CLAUDE.md`, *Rules for code*: a new section *Every value is a token* after *Colours in editor-drawn block parts*: the owner's words
  of 4 Dec 2026 above, the pattern's rules 1, 2, 4 and 5 in one sentence each, and "The pattern, its example and what a theme does:
  skill `theme`, *Tokens*." In *Colours in editor-drawn block parts*, "never a mix of a role (only M3's state layers and shadows may use
  `color-mix`)" becomes "a mix only in a token's declaration, as M3's pair of a colour and an opacity token (*Every value is a
  token*)", and "`npm run check:color-roles` on a mix of a role" becomes "`npm run check:color-roles` on a mix outside a token's
  declaration or not of an M3 pair".
- `.claude/skills/theme/SKILL.md`: section 3's first rule ("the theme sets its value once on `:root`; a block or a section may override
  it on its own root element") becomes the pattern above, rules 1 to 8, with the example. Its description adds "any change to a
  stylesheet or a token in `theme/` or `src/*.css`".
- `.claude/skills/developer/SKILL.md`: a row in its list of skills: load `theme` before any change to a stylesheet or a token.
- `docs/theme-token-files.md`, *Adding a token*, step 5: the rule #1489 wrote (`:root` and the section-colour swap selectors, *Local
  selectors*) becomes the pattern's rules 3, 4, 6 and 8; *Local selectors* becomes *Contexts*: per component, the context selectors
  that set its tokens (the vibrant toolbar, the vibrant menu, the cards on a colour).
- `plans/2026-12-03-0-19-10-clean-foundation.md`: *The token rule* becomes one line pointing here; steps 4.6, 4.7 and 5 say "by
  `plans/2026-12-04-token-pattern.md`"; steps 6 and 7 are added as one line each pointing here; the Tests' sources that cite *The
  token rule* cite this plan.
- `theme/styles/ui.css`, its header (a comment in a stylesheet is code: the developer of 6.3 changes it): "A theme changes it with the
  variables below, in :root" becomes "A theme sets a component's tokens on the component and the system tokens on :root
  (`docs/theme-token-files.md`, *Adding a token*)".

**6.2 The check** (`scripts/check-color-roles.mjs`, its test and `scripts/color-roles.allow.mjs`):

- The rule `mix` reads only declarations of a `--mo-…` token. There it passes a `color-mix()` whose percentage is
  `calc(var(--mo-…-opacity) * 100%)` (M3's pair) or a state-layer opacity, a shadow and the scrim, as today; anything else fails.
- A new rule `paint-mix` fails on a `color-mix()` in any property that is not a custom property, state layers and shadows included
  (`propertyAt`, `scripts/check-color-roles.mjs:168`, already gives the property; `compare()`'s messages and the rule names it parses
  learn `paint-mix`). Its allowlist starts at that day's counts, one entry per file, printed by `--list` and named in the pull
  request, and only shrinks.
- The test covers: a pair mix in a token passes; a state layer over a container in a token passes; a mix of two roles in a token
  whose percentage is not an opacity token fails; a mix in `background` fails under `paint-mix`, a state layer there included.
- `CLAUDE.md` and skill `checks` (the row of `check:color-roles`) name `paint-mix`.

**6.3 The icon button, the whole component** (one pull request, by rule 4: its tokens, Material's values, every context and every
rule that paints it):

- **Tokens.** `theme/styles/tokens/ui/comp/icon-button.css`: M3's tokens of `docs/m3-tokens/md.comp.icon-button.*.json` for every
  kind, size and state, the current-value tokens and the pair mixes, on `:where(.mo-icon-button)` in `@layer components`, never on
  `.mo-icon-button` (Material's values tie with them at (0,0,0) and win by import order); today's `.mo-icon-button { … }` (line 4) and
  `.mo-icon-button[aria-pressed='true']` (line 92) are wrapped in `:where()` too.
  `theme/styles/tokens/material/comp/icon-button.css`: its `:root` and section-swap declarations (lines 3 to 27) move onto
  `:where(.mo-icon-button)` in `@layer components`, still imported after the base (`theme/styles/global.css:16`).
- **Contexts.** Every selector that declares a `--mo-comp-icon-button-*` token on something other than the button is rewritten as
  `<context> .mo-icon-button { … }`, setting M3's tokens only (rule 6). Found on 4 Dec 2026, the pull request lists the full set by
  `git grep`: `tokens/material/comp/icon-button.css:28` (`:where(.mo-is-bottom) .mo-sheet__header`); `tokens/ui/comp/icon-button.css`:
  `.mo-text-field__trailing-action` (about 102), the wide bottom sheet's header (about 110), `.mo-snackbar` (about 117),
  `:where(.mo-toolbar).mo-is-vibrant` (about 125) and the cards on a colour (about 190 to 201); `src/editor.css:1867`
  (`.mo-editor-screen-bar, [data-search-controlled] .mo-search-view__header`). `docs/theme-token-files.md`, *Contexts*, lists them.
  The contexts' own names that M3 does not print (`--mo-comp-icon-button-filled-hover`, `-standard-selected-text`,
  `-standard-surface`, `-standard-line`, `tokens/ui/comp/icon-button.css` about 103 to 131 and 191 to 201) become their M3 names
  (`…-standard-selected-icon-color`, `…-filled-hovered-state-layer-color` and `-opacity`, and so on), or go where M3 prints no value.
  The cards on a colour: no standard block draws an icon button in a card (`theme/blocks/cards`, `theme/blocks/pricecards`,
  `src/standard/cards`), so the pull request checks with `git grep` that no part does, and then removes that context with its accent
  tokens (`CLAUDE.md`, *No backwards compatibility, no fallback*); if one does, Test 4 names it.
- **Paint.** One rule in `theme/styles/ui/buttons.css` paints (*The example*). Every other rule that paints an icon button sets
  current-value or M3 tokens instead: the kind, size, selected and pressed rules of `buttons.css` (pressed about 497 to 521), every icon-button
  rule of `theme/styles/material/icon-buttons.css` (the hover rules at about 20 to 39 and the snackbar's hover at about 49 to 58,
  whose colours become M3's `md.comp.icon-button.standard.hovered.state-layer.color` and `.opacity` set by the context
  `.mo-snackbar .mo-icon-button`), the vibrant toolbar's of `theme/styles/ui/toolbar.css:83-145` and the
  pressed rules of `theme/styles/ui/button-groups.css:117,122`. Every hover, focus and pressed selector excludes
  `:is(:disabled, [aria-disabled='true'])`.
- **Disabled** is `:is(:disabled, [aria-disabled='true'])` with M3's values: icon on-surface at 0.38 for every kind; container
  on-surface at 0.1 for filled, tonal and outlined selected; outline outline-variant for outlined unselected; no state layer;
  `cursor: default`. A busy button (`.mo-icon-button__busy`) keeps its colours. The svg is `fill: currentColor`. The `opacity` rule
  `.mo-icon-button:disabled` (`buttons.css`, about 340) and every `color-mix()` in a property of these files go, with their entries in
  `scripts/color-roles.allow.mjs`, and so does whatever the forward merge brought from #1497 (its mixes and its fallback
  `var(--mo-sys-state-disabled-state-layer-opacity, 0.38)`, which step 5's guard would fail on).
- **The editor's block row.** Its Move up and Move down buttons are the theme's standard icon button (`src/blockRow.ts:111`); the
  rules `.mo-editor-text .mo-site-block-row [data-row][aria-disabled]` and its `:hover` (`src/editor.css:903,908`) go, and with them
  whatever the merge of 0.19.9 brought from `main`'s #1497 there.
- **The drag handle** (`.mo-site-block-handle`, `src/MarkdownEditor.tsx:873`) is no icon button. Declared on it:
  `--mo-comp-editor-block-handle-disabled-icon-color` (on-surface) and `-disabled-icon-opacity` (0.38: M3's disabled content, States,
  the same 38 % as `md.comp.icon-button.standard.disabled.icon.opacity`), their mix, and a current-value token
  `--mo-comp-editor-block-handle-icon` that `[aria-disabled]` (`src/editor.css:923`) switches; one rule paints its colour. Only its
  disabled `opacity` goes; its show and hide `opacity` (about 913 to 916 and 928 to 931) stay.
- **The parts gallery.** The *IconButton* part, row *States* (`src/ComponentGallery.tsx:290-297`), adds outlined selected disabled
  and tonal selected disabled (`SiteIconButton` takes `kind`, `selected` and `disabled`; the developer checks), so every disabled form
  M3 prints is shown.
- **Names.** Every new M3 token maps by name in `check:m3-tokens`; the current-value tokens, the pair mixes and the handle's tokens
  are listed in `scripts/m3-tokens.ours.mjs`.
- **Changeset** (skill `changesets`); a release note only for what a site owner sees that differs from 0.19.8, where #1497 already
  gave the Move buttons M3's disabled icon colour (skill `release-notes`).

### Steps 4.6, 4.7 and 5

They run as written, by this pattern: a token a step declares goes on the component (rule 4), and a context sets it on the component
inside it (rule 6). A component whose tokens a step declares on the component moves whole, as 6.3 does.

### Step 7: every other component by the pattern (after step 5)

One pull request per component, in step 4's order (buttons, the icon button done in 6.3, FAB to pickers, then ripple and target size, the blocks one by one,
prose, layout, the editor's CSS), each doing for its component what 6.3 does for the icon button: its tokens, Material's values and
every context by rule 4 and 6 (what 4.1 to 4.5 declared on `:root` moves here); its colours and states with current-value tokens and
one paint rule; every `calc()` with a token, and every literal colour, length, opacity and time, moved into a token's declaration.
Nothing visible changes (the 0.19.10 plan's Tests 1 to 3 and 7 at the component; `compare-styles` green). A component with a part in the shared-parts plan's table maps that part by rule 9 onto the part as it is today, and each shared part has one paint rule over today's selectors (`plans/2026-12-05-shared-parts.md`, *Order*).

The first pull request adds three rules to the check, each with an allowlist at that day's counts that only shrinks: `paint-calc` (a
`calc()` in a property that is not a custom property), `paint-literal` (such a literal there) and `comp-on-root` (a `--mo-comp-*`
declared on `:root` or a section swap selector). Each pull request names its counts (`--list`). The last one removes the allowlists of
`paint-mix`, `paint-calc`, `paint-literal` and `comp-on-root`; the rules then have none. `docs/theme-token-files.md`, *Contexts*, is
complete at the end.

#### Step 7.L: a list item's layout from its anatomy, not from line classes

From Architect (18), decided 5 Dec 2026. It is its own pull request in 0.19.10, the step just before the List component's
step-7 pull request. It is a gap from Material 3 in a part 0.19.10 rebuilds. It changes what people see, so it cannot ride inside step 7,
where nothing visible changes. Running it first means the step-7 List pull request rebuilds on it.

Material 3 as printed (m3.material.io/components/lists, Overview, Specs and Guidelines, read with Playwright on 5 Dec 2026):

- Specs, Anatomy: "Container and label text are required. All other elements are optional: Container, Overline, Label text, Trailing text,
  Supporting text, Trailing icon, Divider, Leading avatar, Leading icon, Leading media - image or video".
- One-, two- and three-line items appear only under "List (baseline)". The baseline variant "is available and continues to work in
  existing products. However, the expressive list variant is recommended for new designs."
- Overview: "Height: The tallest element within a list item determines the list item's height - either 56dp, 72dp, or 88dp". Also: "In most
  cases, elements in a list item are middle-aligned. If a list is 88dp or larger, or contains three or more lines of text, elements are
  top-aligned".
- Specs: "Label alignment when height is 88dp or taller: Top".
- Guidelines: "If the text doesn't fit on one line, it can wrap or be truncated." "Both the label and supporting text can wrap or be
  truncated." "Limit supporting text to one to three lines". "Truncate supporting text, depending on screen size".

**What:**

- An item's height and alignment come only from which anatomy parts it has, read with `:has()` on `.mo-list__item-content`: label text
  alone: 56 dp, centred; label text with an overline or a supporting text: 72 dp, its first two lines centred; overline, label text and
  supporting text: 88 dp, everything at the top.
- Text that wraps makes the item grow. What leads and trails stays beside the first two lines, as today.
- Supporting text is cut after three lines, on `.mo-list__item-supporting` itself, with no class or prop (M3's "one to three lines").
- The token names `--mo-comp-list-item-two-line-box` and `--mo-comp-list-item-three-line-box` stay, because they are M3's tokens.

**Removed, with nothing left behind** (`CLAUDE.md`, *No backwards compatibility, no fallback*):

- the `lines` prop and `ListItemLines`;
- the line count in `ListItem` and the `lines` argument of `listItemClass` (`theme/ui/List.tsx`);
- the classes `mo-list__item-two-line` and `mo-list__item-three-line`;
- the two-line `:has()` fallback and the three-line clamp rules in `theme/styles/ui/list.css`. The anatomy rule replaces them.

Every `lines={3}` goes: `src/CmsPage.tsx:74`, `src/BlockSettings.tsx:460`, `src/Library.tsx:568`, `src/ThemeStore.tsx:310`,
`src/ComponentGallery.tsx:522` and `:542`, `src/AppList.tsx:860`, `theme/components/PostList.tsx:47`.

These follow the change: `scripts/screens/lists.mjs` `checkListItemLines` (about :1678 to :1705) and `theme/ui/listItemLines.test.mjs` check
the anatomy rule instead of the class.

No contract raise here: `THEME_API` and `APP_API` rise once, in 0.19.13 (the 1.0 settlement spec, 1.4).

**Three questions the owner's session left open, answered by Material 3:**

1. The posts list's equal 88 dp height goes: M3 sizes an item by "the tallest element within a list item" and prints no equal heights.
2. Cutting supporting text stays, at three lines, on the supporting text itself.
3. The status line and the block settings text become label-only items that wrap and are not cut. When they grow to 88 dp or more, they
   are top-aligned, as M3 prints.

**Release note:** a `paragraph` with mark `improvement`, in both languages (skill `release-notes`).

**Tests** (QA runs these on the step's Preview against the Preview of `feature/0.19.10` before the step, at 390 and 1280 px, light):

1. **Heights by anatomy.**
   Where: the editor's parts gallery, the List part.
   Do: read each item's container height and its first text line's position.
   Expect: a label-only item is 56 dp and centred; label with supporting text (one line) or with an overline is 72 dp; overline, label
   and supporting text together are 88 dp with the text at the top; no item has `mo-list__item-two-line` or `mo-list__item-three-line`.
   Source: M3 Lists, Overview and Specs.
2. **Wrapping.**
   Where: the same part, at 390 px.
   Do: find a label-only item whose label wraps.
   Expect: it grows with its text, and its leading and trailing parts sit beside its first two lines.
   Source: Guidelines, "it can wrap".
3. **Supporting text is cut at three lines.**
   Where: the same part, the long supporting text example (`src/ComponentGallery.tsx:542`, `lists.long`).
   Do: read the supporting text's rendered line count.
   Expect: at most three lines, the last one ending in an ellipsis, with or without an overline.
   Source: Guidelines, "Limit supporting text to one to three lines".
4. **The posts list.**
   Where: the site's posts list on the demo, e.g. `/blog/`.
   Do: compare a post with an excerpt and one without.
   Expect: each is as tall as its content needs (no forced 88 dp), and none is cut off.
   Source: Overview, "The tallest element ... determines the list item's height".
5. **Status line and block settings.**
   Where: the editor's start screen status line, and Block settings' about text for any block.
   Do: read the text at 390 px.
   Expect: the whole text shows, not cut; when the item is 88 dp or taller, its icon is at the top.
   Source: Overview, the alignment rule.
6. **Smoke.** The `qa` skill's smoke test.

## 0.19.9

`main`'s #1497 (05a2946) is live: it was released in 0.19.8 (`CHANGELOG.md:62` on `main`; `latest` is 0.19.8), so the Move buttons on
the live sites already use M3's disabled icon colour, with a `color-mix()` in the property that paints.

**Decided by the owner, 4 Dec 2026 ("Yes yes").** The merge of `main` into `feature/0.19.9` (session
session_01GGzusR9TwBPBZ4UjAkSfQw, 5151813, not pushed) takes `main`'s side of #1497 in `theme/styles/ui/buttons.css` and
`src/editor.css`, and adds to the `mix` entries of `scripts/color-roles.allow.mjs` what the check then finds (its container mixes;
its icon mix already passes as a state-layer opacity; `--list` gives the exact entries: a one-off growth of the list, the owner's to
allow), so `check` passes and 0.19.9 does not bring the dimmed buttons back. 0.19.10's step 6.3 removes those entries.
PM 0.19.9 (5) tells that session.

## Tests

QA runs these on step 6.3's Preview against the Preview of `feature/0.19.10` before the step, at 390 and 1280 px, light and dark.
Steps 6.1 and 6.2 change nothing visible: their proof is `check` green (6.2: the check's test). Step 7 runs the 0.19.10 plan's Tests
1 to 3 and 7 at its component.

1. **Disabled icon buttons.**
   Where: the editor's parts gallery, the part *IconButton*, the row *States*.
   Do: in the browser's tools read the computed `opacity`, `color`, `background-color` and `box-shadow` of each disabled button; hover
   each and read them again.
   Expect: `opacity` is 1 on every one; the icon is on-surface at 38 % in every kind; filled, tonal and outlined selected have an
   on-surface container at 10 %; outlined unselected has an outline-variant outline; on hover every value is unchanged.
   Source: M3 Icon buttons, Specs (`docs/m3-tokens/md.comp.icon-button.*.json`, `disabled`); this plan, *The pattern*.
2. **The block row's Move buttons.**
   Where: the Preview's editor, Pages, any page; its first block.
   Do: click the first block so its row shows; read Move up's computed `opacity` and `color`; hover it, then press it.
   Expect: Move up's icon is on-surface at 38 %, `opacity` 1, no hover or pressed layer, its reason shows as its title; Move down
   looks as before the step.
   Source: this plan, step 6.3; `theme/ui/ripple.script.ts:64` (no ripple on `[aria-disabled="true"]`).
3. **The drag handle on a coloured section.**
   Where: the Preview's editor, Pages, the page *Section colours* (`demo/src/content/pages/blocks-section-colours.md`, on the site
   `/blocks/section-colours/`), at 1280 px with a mouse.
   Do: point at a block in the section on Primary and click the round mark at its top left (a mouse sees it on the block pointed at;
   a click on it selects the block, `src/MarkdownEditor.tsx:615`); point at a second block there and click its mark;
   read the computed `color` and `opacity` of a handle in that section, then of a handle in the sections on Secondary, Tertiary,
   Surface and the image (every block of the page sits in a section).
   Expect: `opacity` 1 and the cursor the default on every handle; the icon is on-primary-container, on-secondary-container and
   on-tertiary-container at 38 % in those sections, inverse-on-surface at 38 % in the section with an image, and on-surface at 38 %
   in the section on Surface; never a faded copy of the enabled handle.
   Source: `CLAUDE.md`, *Colours in editor-drawn block parts*; this plan, *The example* and step 6.3.
4. **Contexts keep their colours.**
   Where: the parts gallery's *Toolbar* (`src/NavigationRestParts.tsx:254`, the vibrant toolbar), *Snackbar*, *TextField* (a trailing
   icon) and `BottomSheet` (`src/ContainmentParts.tsx:237`, its header) parts.
   Do: compare each icon button with the Preview before the step, light and dark.
   Expect: the same colours as before the step.
   Source: this plan, step 6.3, *Contexts*.
5. **Everything else looks the same.**
   Where: the parts gallery's *IconButton* part (every row), the text bar, the site's header and `/blocks/buttons/`.
   Do: compare each with the Preview before the step; hover, focus and press one of each kind.
   Expect: no difference apart from the disabled buttons; `compare-styles` green (named in the pull request).
   Source: the 0.19.10 plan, *What a step never does*.
