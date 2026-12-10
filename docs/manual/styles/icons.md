# Icons

Every icon on a site and in the editor is a Material Symbol, drawn by its Material name.

## Overview

- Material Symbols is a variable icon font with four axes: weight, fill, optical size and grade, in outlined, rounded and sharp styles [M3: styles/icons/overview].
- The only icon sets that exist are Material Symbols, a theme's own pack and a store's pack. A site that names `phosphor` or `lucide` fails the check. Phosphor and Lucide are not in the package (owner, 14 and 22 Nov 2026; CLAUDE.md, *Icons are Material Symbols*).

## Specs

- **Name.** Code draws an icon by its Material name: `location_on`. The filled form is `<name>-fill`: `location_on-fill`.
- **Component.** Code draws through the shared `Icon` in `src/icon.tsx`. A name that has no icon is drawn as the notice `help` (`MISSING`), and `check:screens` fails on it.
- **Pack.** A theme or a store may bring a pack: `src/icon-packs/<id>/` holding `pack.json`, `LICENSE`, `store.json` and one `<icon>.svg` per icon, keyed by Material names. A pack holds only the icons it draws its own way; an icon it lacks is drawn in Material Symbols. A pack whose SVG is unsafe is refused (`svgProblems`, `site/icons.mjs`). The site's choice is `src/data/icons.json`, `{ "pack": "icons_<16 hex>" }`. The contract is `docs/icon-pack-contract.md`; `ICON_PACK_API` is raised only when an older pack stops working.
- **Brand logos** (`site/brand/`) are drawn the same whatever pack is picked.
- **Colour** of an icon is `currentColor` or a role token (see [Color](color.md)).

## Guidelines

1. **One name, one icon.** Pick the Material Symbols name the M3 component page prints; never an icon from another set [M3: styles/icons/applying-icons].
2. **Filled means selected or active.** Use `-fill` for a selected or active state, outlined otherwise, as the M3 component prints [M3: styles/icons/applying-icons].
3. **A theme draws only what it must.** A theme's pack holds the icons it draws differently, never a full second set.
4. **Markup.** A decorative SVG carries `aria-hidden="true"`; an icon-only control takes its name from `aria-label` [MWG: icons].

## Checks

`npm run check:phosphor` fails on any import of `@phosphor-icons/*` or Lucide, with no allowlist. `npm run check:screens` fails on a Phosphor glyph and on a MISSING icon.

## Accessibility

No rule until the base theme (CLAUDE.md).

Checked: 9 Dec 2026 · M3: styles/icons/overview, styles/icons/designing-icons, styles/icons/applying-icons · MWG: icons · Every site: every site draws Material Symbols; a theme or store may add a pack for the icons it draws its own way, and its icons are keyed by Material names.
