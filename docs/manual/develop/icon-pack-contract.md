# Icon pack contract

What an icon pack is, how it is stored, which pack a site draws with, and what a pack may and may not do.

## Overview

An icon pack is data: SVG files and text. It has no code, no dependencies, no `role`, no hooks and no settings [`docs/icon-pack-contract.md`]. The contract is `ICON_PACK_API` 1 in `lib/contracts.mjs`; the editor reads only packs written to a contract in `ICON_PACK_APIS` and ignores the rest [`lib/contracts.mjs`]. Code and content draw icons by their Material Symbols name (`location_on`; `<name>-fill` is the filled one) through the shared `Icon` [CLAUDE.md, *Icons are Material Symbols*].

## Specs

### Where a pack lives

| Pack | Folder | Id |
| :--- | :--- | :--- |
| The system's | `icons/material-symbols/` in the package | `material-symbols` |
| A theme's own | `src/themes/<theme>/icon-packs/<pack>/` | `<theme>/<pack>` |
| From the store | `src/icon-packs/<id>/` | `icons_` and 16 lowercase hex characters |

A theme's pack comes and goes with its theme. A theme's pack is never named like a system pack [`site/iconPacks.mjs`, `site/theme.mjs`; see [theme contract](theme-contract.md)].

### A pack's files

| File | Meaning |
| :--- | :--- |
| `pack.json` | `name`, `author` and `license` (SPDX id) are required. Optional: `api`, `version`, `url`, `description` (`{ "en-US": …, "da-DK": … }`), `style` (`outline`, `filled`, `duotone`, `mixed`) and `includes`: the sets it takes icons from, each with `name`, `author`, `license`, `licenseFile` and `icons`. |
| `LICENSE` | The pack's licence text, and one `LICENSE-<set>` for each entry of `includes`. |
| `<icon>.svg` | One file per icon the pack draws its own way, named by a Material Symbols name: lower case letters, digits and `_`, with `-fill` for the filled one. |
| `store.json` | Written by the install: `version`, `ref`, `files`. |

[`site/iconPacks.mjs`, `site/icons.mjs`: `packProblems`, `isIconName`]

### Rules

- An icon is one `<svg>` with a `viewBox`, with only what draws: no script, style, event handler (`on…`) or anything fetched from outside. `svgProblems` runs when a pack is released and again when it is installed [`site/icons.mjs`].
- A pack may lack icons. The store does not check coverage. An icon the pack lacks is drawn by Material Symbols; only a name Material Symbols lacks too is missing, and a missing icon is a notice, never a build failure [`docs/icon-pack-contract.md`].
- Uninstalling a pack is never refused. A site whose chosen store pack is not installed draws Material Symbols, with no warning [`site/iconPacks.mjs`, `packInUse`].
- The licence of each pack, and of each set in `includes`, is listed under *Settings › Licenses* [`site/theme.mjs`, `iconPackLicenses`].

### Which pack a site draws with

1. The pack chosen under *Settings › Appearance › Icon packs*, stored in `src/data/icons.json` as `{ "pack": "<id>" }`.
2. Else the pack named by `"icons"` in the theme's `theme.json`: a system pack, or one of its own by its folder.
3. Else Material Symbols, the standard theme's [`site/iconPacks.mjs`, `packInUse`].

A theme may also draw an icon its own way with `icons/<name>.svg`, which wins over every pack [`site/theme.mjs`, `iconFolders`].

### The store's catalog

An `icons` entry of `catalog.json` carries `id`, `handle`, `version`, `api`, `name`, `author`, `license`, `files` and `samples` (five inline SVGs), and optionally `style`, `description`, `releaseNotes` and `licenses`. A catalog without `icons` has no packs [`docs/icon-pack-contract.md`].

## Guidelines

- Raise `ICON_PACK_API` when a pack written to the one before no longer works, and update this page with it [`lib/contracts.mjs`].
- Name an icon as Material Symbols does; `isIconName` refuses any other name [`site/icons.mjs`].
- Check a pack with `npm run check:content`, which runs `iconPackProblems` on the installed packs [`site/theme.mjs`].

## Accessibility

No rule until the base theme [CLAUDE.md, *Accessibility*].

Checked: 10 Dec 2026 · M3: none · MWG: none · Every site: a pack is data in the site's `src/` or a theme, read the same way for every site, theme and app; no pack can run code.
