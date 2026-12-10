# App bars

An app bar sits at the top of a screen and shows where the person is, a leading navigation button and one or two essential actions. The CMS's part is `AppBar`, drawn as Material 3 Expressive prints it (search app bar, small, medium flexible, large flexible).

## Overview

- Use an app bar for content and actions of the current page: a headline, the leading button, an optional image or logo, and one or two essential actions. It may also hold global controls such as search or notifications [M3: app-bars/guidelines, Usage].
- It has four variants [M3: app-bars/overview; app-bars/guidelines, Usage]:

| Variant | Use it | Headline type |
| :--- | :--- | :--- |
| Search | on a home page where search is key to the product | body large |
| Small | in dense layouts, or when the page is scrolled | title large |
| Medium flexible | for a larger headline; it collapses into a small bar on scroll | headline medium |
| Large flexible | to emphasise the page's headline | display small |

- The baseline medium and large app bars are not drawn; use the flexible ones [M3: app-bars/specs, Baseline app bars; CLAUDE.md, *The order of priority*: Expressive first].
- The headline names the page, the section or the product. It aligns to the leading edge (default) or is centred (`align="center"`; M3 Expressive merges the centred bar into small) [M3: app-bars/specs, Configurations].
- A subtitle adds context, aligned like the headline: label medium (small), label large (medium flexible), title medium (large flexible) [M3: app-bars/guidelines, Subtitle].
- Actions that do not fit go in a toolbar, not in the app bar: [toolbars.md](toolbars.md). Tabs joined to an app bar: [tabs.md](tabs.md). The search bar inside a search app bar: [search.md](search.md).

## Specs

Tokens `md.comp.app-bar*` in `docs/m3-tokens/` [M3: app-bars/specs, Tokens & specs]:

| Part | Value |
| :--- | :--- |
| Container shape | none (0dp): straight corners; never a curved bar |
| Container colour | surface; on scroll surface container at elevation level 2 |
| Small height | 64dp; title large, subtitle label medium |
| Medium flexible height | 112dp, 136dp with a subtitle; headline medium, subtitle label large |
| Large flexible height | 120dp, 152dp with a subtitle; display small, subtitle title medium |
| Search container | height 56dp, shape full, surface container; on scroll surface container highest; label body large in on surface variant |
| Colours | title on surface, subtitle on surface variant, leading icon on surface, trailing icons on surface variant |
| Icon / avatar | 24dp / 32dp |
| Space | leading and trailing 4dp; between icon buttons 0dp; around the search container 8dp |

- The bar spans the full width of the window at its default height; never make it shorter [M3: app-bars/guidelines, Container].
- A search app bar's container fills the space between the leading and trailing elements until it is 312dp wide, then grows only to 50% of that space [M3: app-bars/guidelines, Adaptive design].
- Layout mirrors in right-to-left languages [M3: app-bars/guidelines, Presentation].
- Classes: `mo-top-app-bar` with `mo-top-app-bar__search`, `mo-is-small`, `mo-is-medium-flexible`, `mo-is-large-flexible`, `mo-top-app-bar__center`; parts `__leading`, `__headline-group`, `__headline`, `__subtitle`, `__search-bar`, `__trailing`; the scrolled state is `[data-stuck]` and a collapsed flexible bar `[data-collapsed]` (`docs/class-names.md`).
- Tokens: `--mo-comp-top-app-bar-*` (surface, line, stuck-surface, height, padding, gap, headline and subtitle type, avatar size), declared in `theme/styles/tokens/material/comp/top-app-bar.css`, read with no fallback [owner, 4 Dec 2026: "Everything must come from a token"].
- Props (`theme/ui/TopAppBar.tsx`, imported as `AppBar`): `kind`, `align`, `leading`, `headline`, `subtitle`, `headingLevel`, `trailing`, `search`, `collapsed`. Without a `kind` the bar is only the container and what is in it is the caller's.

## Guidelines

- **Actions.** One action, two if necessary. The primary action alters or exits the whole page (Send, Save, Edit). Avoid an overflow menu in the bar [M3: app-bars/guidelines, Usage; owner, 26 Nov 2026: "Everything in the editor should follow md3"].
- **Emphasis.** To raise one action, make its icon button filled or tonal, optionally wide. Use only one filled or tonal button per bar [M3: app-bars/guidelines, Usage and Trailing icon buttons]. Put the most-used action nearest the leading edge. Use filled icons where the icon has a filled form [M3: app-bars/guidelines, Trailing icon buttons].
- **Search app bar.** Up to two trailing icons and an avatar on a phone, up to four on larger screens; never three icons and an avatar. Trailing icons may sit inside or outside the search bar. The label contains the word *Search* (`Search`, `Search inbox`, `Search <product>`). Selecting the bar opens the search view. Do not turn another bar into a search app bar on scroll [M3: app-bars/guidelines, Search app bar and Behavior].
- **Leading element.** A menu button (opens the modal navigation) or a back arrow; in a search app bar it may be the product's logo, never one that opens an expanded rail [M3: app-bars/guidelines, Leading button and Search app bar].
- **Headline.** Do not truncate it. A long headline uses a flexible bar and wraps to two lines at most; a small bar never wraps [M3: app-bars/guidelines, Headline].
- **Scroll.** The bar starts in the background colour (surface) and fills with surface container on scroll. It may stay or hide on scroll down and return on scroll up. A flexible bar compresses into a small bar on scroll and stays small until the top [M3: app-bars/guidelines, Behavior]. Code that shows the scrolled state uses `container-type: scroll-state` on the sticky bar and `@container scroll-state(stuck: top)`, not a scroll listener [MWG: state-aware-sticky-headers].
- **Alternate colours.** On a dark background the search container may use surface bright; any other role needs 3:1 contrast between text and container [M3: app-bars/guidelines and accessibility, Color].
- **Parts.** An icon button in the bar is [icon-buttons.md](icon-buttons.md); an avatar is a 32dp round image; a filled button is allowed among trailing elements [M3: app-bars/specs, Anatomy].
- **Where it is used.** The editor's screens use `TopAppBar` from `src/ui.tsx`, which wraps `AppBar` and adds the phone inset and the scrolled state. The site's header is the theme's own (`Header.astro`) on the same class. A page that needs an app bar uses `AppBar` through `src/ui.tsx` or `src/themeUi.ts`; never write one's markup or CSS [skill `developer`, *The hard rule*].
- **A theme.** A theme sets the M3 tokens on `.mo-top-app-bar`, unlayered, never a current-value token; it may draw its own bar in `ui/TopAppBar.tsx` and keep the same props and classes [skill `theme`; token pattern rule 8].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/app-bars/overview, /specs, /guidelines, /accessibility · MWG: state-aware-sticky-headers · Every site: gets the same four kinds and tokens; a theme changes a bar by setting M3 tokens on `.mo-top-app-bar`, an app passes `kind`, `leading`, `headline`, `trailing` only.
