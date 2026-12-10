# Navigation bar

A navigation bar puts three to five main destinations side by side at the bottom of a compact or medium screen. The CMS's part is `NavigationBar` with `NavigationBarItem` (the theme's, `@theme/ui/NavigationBar`).

## Overview

- Use a navigation bar to move between a few top-level destinations on compact and medium windows [M3: navigation-bar/guidelines]. On a larger window use a navigation rail ([navigation-rail.md](navigation-rail.md)) or tabs ([tabs.md](tabs.md)); never show a rail and a bar at the same time [M3: navigation-bar/guidelines; navigation-rail/guidelines].
- M3 Expressive's flexible navigation bar replaces the baseline bar: it is shorter and has horizontal items in the medium window [M3: navigation-bar/overview]. The CMS draws the flexible bar (priority 1); the baseline bar is not drawn [CLAUDE.md, *The order of priority*].
- With fewer than three destinations use tabs; with more than five use tabs or a modal expanded rail [M3: navigation-bar/guidelines].
- The editor's main navigation is a rail and a drawer, not a bar ([navigation-rail.md](navigation-rail.md), [navigation-drawer.md](navigation-drawer.md)); no CMS screen draws a navigation bar itself. A theme or an app that needs one draws it with `NavigationBar`.

## Specs

| Part | Value | Source |
| :--- | :--- | :--- |
| Container | height 64dp, shape none, colour `surface-container` | M3: navigation-bar/specs; `docs/m3-tokens/md.comp.nav-bar.json` |
| Icon | 24dp; icon and label 4dp apart | M3: navigation-bar/specs |
| Active indicator | shape full; colour `secondary-container` | M3: navigation-bar/specs, Color |
| Vertical item | indicator 56dp wide and 32dp high; 6dp between items' parts | `docs/m3-tokens/md.comp.nav-bar.item.vertical.json` |
| Horizontal item | indicator 40dp high, 16dp leading and trailing space | `docs/m3-tokens/md.comp.nav-bar.item.horizontal.json` |
| Colour roles | active icon `on-secondary-container`; active label `secondary`; inactive icon and label `on-surface-variant` | M3: navigation-bar/specs, Color |
| States | hover 8%, focus 10%, pressed 10% state layer | M3: navigation-bar/specs |

- Classes: `mo-nav-bar` (a `<nav>`), `mo-nav-bar__start` and `mo-nav-bar__auto` (horizontal items), `mo-nav-bar__item` (the open one has `aria-current`), `mo-nav-bar__indicator`, `mo-nav-bar__icon`, `mo-nav-bar__badge`, `mo-nav-bar__label` (`docs/class-names.md`).
- Tokens: M3's names with the prefix (`--mo-comp-nav-bar-container-height`, `-container-color`, `-item-active-label-text-color`, `-item-inactive-label-text-color`, `-item-active-indicator-color`, `-item-active-indicator-shape`, `-item-vertical-active-indicator-width`, `--mo-comp-navigation-bar-horizontal-*`), declared in `theme/styles/tokens/ui/comp/navigation.css` (defaults) and `theme/styles/tokens/material/comp/navigation.css` (Material's values) [owner, 4 Dec 2026: "Everything must come from a token"; token pattern rules 1 to 5]. Tokens that are not M3's are in `scripts/m3-tokens.ours.mjs` with their reason.
- Props (`theme/ui/NavigationBar.tsx`): `NavigationBar` takes `label` (the `<nav>`'s name, required), `iconPosition` (`top`: icon over label, vertical items, the default; `start`: icon beside label, horizontal items; `auto`: `top` while the bar is narrower than 600dp, `start` from there) and `className`. `NavigationBarItem` takes `href`, `icon` (a Material Symbols name), `label`, `selected` and `badge` (`true` for a dot, a number for a count; the theme's `Badge`). `navigationBarClass`, `navigationBarClasses(iconPosition)` and `navigationBarItemClass` give the classes to Astro markup. Where the bar stands (fixed at the bottom of the screen) is the component's own; how it looks is the theme's.
- M3's text omits the values of the state-layer opacities and the focus indicator; they are M3's token values as declared in `docs/m3-tokens/md.comp.nav-bar*.json` and `md.comp.navigation-bar.json`.

## Guidelines

- Give a bar three to five destinations, each with an icon and a label of one or two words. Labels are always visible and never wrap, truncate or shrink [M3: navigation-bar/guidelines].
- Draw the active destination's icon filled and the others outlined (semibold weight where there is no filled icon); show one active indicator at a time [M3: navigation-bar/guidelines].
- Put a badge at the upper right of the icon [M3: navigation-bar/guidelines]. A floating action button sits right-aligned above the bar [M3: navigation-bar/guidelines].
- Keep the bar on the screen; it may be covered for a moment but never for good. It may hide on scroll, but never while a screen reader is active [M3: navigation-bar/guidelines].
- Selecting the open destination again scrolls it to the top. Do not swipe between destinations [M3: navigation-bar/guidelines].
- On a window of 600dp and wider use `iconPosition="auto"` or `start`, so the items go horizontal [M3: navigation-bar/overview].
- Use `NavigationBar` only; never write a bar's markup or CSS yourself [skill `developer`, *The hard rule*]. A theme sets the M3 tokens on `.mo-nav-bar` and may replace the part with its own `ui/NavigationBar.tsx`; it never sets a current-value token [token pattern rules 6 and 8; skill `theme`].
- Keyboard: Tab moves between items; Space or Enter selects; focus starts on the first item. The accessible name is the destination's name, made more descriptive where it is ambiguous. Text scaled up to 2x still shows the whole label [M3: navigation-bar/accessibility].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/navigation-bar/overview, /specs, /guidelines, /accessibility · MWG: none read · Every site: gets the same bar and tokens; a theme changes it by setting its M3 tokens on `.mo-nav-bar`, and an app draws it with `@theme/ui/NavigationBar`.
