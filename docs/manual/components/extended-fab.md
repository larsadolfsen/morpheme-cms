# Extended FAB

An extended FAB runs the most important action of a screen with a label and an optional icon. The CMS's part is `ExtendedFab`, drawn as Material 3 Expressive prints it (three sizes, six colour styles). An action that needs only an icon is a [FAB](floating-action-button.md).

## Overview

- Use an extended FAB on a screen with a long, scrolling view that needs constant access to one action (a checkout), or where an icon alone is vague and the label helps. It gives the action more emphasis than a FAB [M3: extended-fab/guidelines, Usage].
- Show one extended FAB per screen. Never use it as one option in a set of actions; use a filled button there [M3: extended-fab/guidelines, Usage].
- The container hugs its icon and label and grows and shrinks with the text. The label is one or two words, never wrapped or truncated; allow for longer text in other languages. The icon is optional, but an icon never stands without the label, and it clearly represents the action [M3: extended-fab/guidelines, Anatomy].
- Three sizes: small (56dp, the replacement of the baseline extended FAB), medium (80dp), large (96dp). In a compact window with one prominent action the large one can fit; from medium use medium or large [M3: extended-fab/overview, M3 Expressive update; /guidelines, Choosing a size]. The baseline extended FAB and the surface colour style are not drawn.
- Six colour styles, as the FAB's: primary container (M3's default), secondary container, tertiary container, primary, secondary, tertiary [M3: extended-fab/specs, Color styles].
- An extended FAB turns into a FAB when space is short or the content scrolls, and a FAB turns into an extended FAB where there is room. It never opens a [FAB menu](fab-menu.md) [M3: extended-fab/guidelines, Responsive layout; fab-menu/guidelines, Usage].

## Specs

Tokens `md.comp.extended-fab.<size>*` in `docs/m3-tokens/` [M3: extended-fab/specs, Tokens & specs]:

| Size | Height | Label | Icon | Leading | Icon to label | Trailing | Shape |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Small | 56dp | title medium | 24dp | 16dp | 8dp | 16dp | large, 16dp |
| Medium | 80dp | title large | 28dp | 26dp | 12dp | 26dp | large increased, 20dp |
| Large | 96dp | headline small | 36dp | 28dp | 16dp | 28dp | extra large, 28dp |

- Colours, elevation and state layers are the FAB's: level 3 at rest, level 4 hovered, state layers hovered 8%, focused 10%, pressed 10% in the icon and label colour [M3: extended-fab/specs, States; floating-action-button.md].
- Classes: `mo-extended-fab` with `mo-is-primary`, `-secondary`, `-tertiary`, `-primary-container`, `-secondary-container`, `-tertiary-container` and `mo-is-medium`, `mo-is-large` (none for small); the label is `mo-extended-fab__label`; `[data-collapsed]` hides it (`docs/class-names.md`).
- Tokens: M3's names with the prefix, for example `--mo-comp-fab-medium-label-font-size` (the extended FAB's type, padding and gap are among the FAB's tokens), declared in `theme/styles/tokens/material/comp/fab.css`, read with no fallback [owner, 4 Dec 2026: "Everything must come from a token"].
- Props (`theme/ui/Fab.tsx`): `icon`, `label` (the visible text), `kind`, `size`, `collapsed` (only the icon shows), `href`. `extendedFabClass()` gives the classes to Astro markup.

## Guidelines

- **Placement.** Above the rest of the UI, not on an app bar, not on a toolbar, not on a card or another container, and not in the upper half of a phone screen. Do not show it with a floating toolbar (a FAB can be paired with one). Compact and medium windows: at the bottom of the screen, centred or at the trailing edge. Expanded and larger: at the bottom right edge in both left-to-right and right-to-left layouts, or at the top of the expanded navigation rail [M3: extended-fab/guidelines, Placement and Breakpoints]. Navigation rail: [navigation-rail.md](navigation-rail.md).
- **Right-to-left.** The icon stands left of the label in left-to-right languages and right of it in right-to-left languages [M3: extended-fab/guidelines, Right-to-left languages].
- **Scroll.** It collapses into a FAB while the page scrolls down and expands on scrolling up or at the end: the shape changes, the icon moves to the left and the label fades in [M3: extended-fab/guidelines, Scrolling]. It appears with the enter and exit transition and expands into any surface with a container transform [M3: extended-fab/guidelines, Behavior].
- **Label and focus.** The icon and label are one focusable element and need no tooltip. The accessible name starts with the visible label's first word (`Create`, accessible `Create a new invite`) [M3: extended-fab/accessibility, Initial focus and Labeling elements]. Keep it clear of other actionable elements [M3: extended-fab/accessibility, Interaction & style].
- **Where it is used.** A site's own call to action (for example a booking button) is `ExtendedFab` from `@theme/ui/Fab` or the classes from `extendedFabClass()`; the actions of a [FAB menu](fab-menu.md) are extended FABs in the menu's colour set. Never write one's markup or CSS yourself [skill `developer`, *The hard rule*].
- **A theme.** A theme sets M3 tokens on `.mo-extended-fab`, unlayered, and may draw its own `ui/Fab.tsx` with the same props and classes; an app uses `@theme/ui/Fab` only [skill `theme`; token pattern rule 8].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/extended-fab/overview, /specs, /guidelines, /accessibility · MWG: none · Every site: gets the same sizes, colour styles and tokens; a theme restyles an extended FAB by setting M3 tokens on `.mo-extended-fab`, and an app passes `icon`, `label`, `kind`, `size` and `collapsed` only.
