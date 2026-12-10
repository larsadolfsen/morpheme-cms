# Floating action button

A FAB runs the most important action on a screen with only an icon. The CMS's part is `Fab`, drawn as Material 3 Expressive prints it (three sizes, six colour styles). A FAB with a label is an [extended FAB](extended-fab.md); a FAB that opens several related actions is a [FAB menu](fab-menu.md).

## Overview

- Use a FAB for the most common or important action of a screen: a constructive, positive action such as Create, Favorite, Share or Start a process. It floats in front of the content and stays while the content scrolls [M3: floating-action-button/overview and guidelines, Usage and Actions].
- Never use a FAB for a minor, overflow, unclear or destructive action (archive, delete, an alert), or for a control that belongs in a toolbar. Show one FAB per screen. A card or another container never has its own FAB. A screen whose images are its main actions needs none [M3: floating-action-button/guidelines, Usage and Actions].
- Three sizes: FAB (56dp; the smallest, for compact windows where other actions are on screen), medium FAB (80dp; recommended for most cases, for compact and medium windows), large FAB (96dp; where the layout needs a clear, prominent action, best at expanded and larger windows). The small FAB is not drawn [M3: floating-action-button/guidelines, Usage; /overview, M3 Expressive update].
- Six colour styles: primary, secondary, tertiary (filled) and primary container, secondary container, tertiary container (tonal). Primary container is M3's default. Surface FABs are not drawn [M3: floating-action-button/specs, Color styles].
- The icon is clear and filled (`add`, `edit`, `chat`), never open-ended. The container is never covered by another element, a badge included, and a FAB holds no notification or action found elsewhere on the screen [M3: floating-action-button/guidelines, Anatomy].
- A FAB turns into an extended FAB where there is room or the label helps, and into a FAB menu when the action has several kinds [M3: floating-action-button/guidelines, Usage].

## Specs

Tokens `md.comp.fab*` in `docs/m3-tokens/` [M3: floating-action-button/specs, Tokens & specs]:

| Size | Container | Icon | Shape |
| :--- | :--- | :--- | :--- |
| FAB | 56 x 56dp | 24dp | large, 16dp |
| Medium | 80 x 80dp | 28dp | large increased, 20dp |
| Large | 96 x 96dp | 36dp | extra large, 28dp |

| Style | Container | Icon and state layer |
| :--- | :--- | :--- |
| Primary / secondary / tertiary | primary / secondary / tertiary | on primary / on secondary / on tertiary |
| Primary container / secondary container / tertiary container | the container role | the container's on-colour |

- Elevation: level 3 (6dp) at rest, focused and pressed; level 4 (8dp) hovered. State layers: hovered 8%, focused 10%, pressed 10%, in the icon colour. A lowered FAB (level 1 at rest, level 2 hovered) is printed in the tokens only [M3: floating-action-button/specs, States; `md.comp.fab.<colour>` tokens `lowered.*`].
- Classes: `mo-fab` with `mo-is-primary`, `-secondary`, `-tertiary`, `-primary-container`, `-secondary-container`, `-tertiary-container`; `mo-is-medium`, `mo-is-large` (none for the 56dp FAB) (`docs/class-names.md`).
- Tokens: M3's names with the prefix, for example `--mo-comp-fab-container-shape`, `--mo-comp-fab-medium-icon-size`, `--mo-comp-fab-shadow`, declared in `theme/styles/tokens/material/comp/fab.css`, read with no fallback [owner, 4 Dec 2026: "Everything must come from a token"].
- Props (`theme/ui/Fab.tsx`): `icon`, `label` (required: the accessible name), `kind`, `size`, `href` (makes it a link, else a `<button type="button">`); `fabClass()` gives the classes to Astro markup.

## Guidelines

- **Placement.** Fixed to the screen, at the bottom trailing corner, 16dp from the edges, 24dp in large and extra large windows; in a left-to-right and a right-to-left layout the corner is the trailing one. At expanded breakpoints it may stand at the top of the navigation rail, where it becomes an extended FAB when the rail opens [M3: floating-action-button/guidelines, Adaptive design; fab-menu/guidelines, Adaptive layout; extended-fab/guidelines, Responsive layout]. Navigation rail: [navigation-rail.md](navigation-rail.md).
- **Size follows the window.** A medium FAB on a phone, a large FAB on a tablet or desktop [M3: floating-action-button/guidelines, Adaptive design].
- **Never disabled.** If the action is unavailable, the FAB is not drawn. A FAB whose action is running shows the loading indicator in the icon's place and does nothing on press [M3: floating-action-button/accessibility, Interaction & style; loading-indicator].
- **Label and tooltip.** `label` names the action (`Compose a new message`), not the icon. On the web a FAB shows a tooltip with that label on hover and focus [M3: floating-action-button/guidelines, Icon; /accessibility, Labeling elements].
- **Do not cover.** A FAB may partly cover an actionable element, never hide it and its focus indicator completely [M3: floating-action-button/guidelines and accessibility, Layout & position].
- **Motion.** A FAB appears by expanding from its centre, stays still on scroll, disappears and reappears when the screen or the tab changes (it belongs to no tab), and reappears in the same place only if the new screen needs it. It expands into any surface with a container transform [M3: floating-action-button/guidelines, Behaviors]. A theme respects `prefers-reduced-motion` [MWG: natural-interactions].
- **Where it is used.** In the editor a screen's create action is `FabMenu` from `src/ui.tsx` (with `CreateFab` and `ListFab`): one action draws a `Fab`, several draw the [FAB menu](fab-menu.md), none draws nothing. On a site a theme uses `Fab` from `@theme/ui/Fab`. Never write a FAB's markup or CSS yourself [skill `developer`, *The hard rule*].
- **A theme.** A theme sets M3 tokens on `.mo-fab`, unlayered, and may draw its own `ui/Fab.tsx` with the same props and classes; an app uses `@theme/ui/Fab` only [skill `theme`; token pattern rule 8].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/floating-action-button/overview, /specs, /guidelines, /accessibility · MWG: natural-interactions · Every site: gets the same sizes and colour styles from the same tokens; a theme restyles a FAB by setting M3 tokens on `.mo-fab`, and an app passes `icon`, `label`, `kind` and `size` only.
