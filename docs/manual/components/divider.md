# Divider

A divider is a thin line that groups content in a list or another container. The CMS's part is `Divider`, an `<hr>`, in M3's three widths and a vertical form.

## Overview

- Dividers are one way to group components and show hierarchy; they can imply nested parent and child relationships [M3: divider/guidelines, Usage].
- Use a divider only if items cannot be grouped with open space, to group things and not to separate single items, and make it visible but not bold [M3: divider/overview].
- Full-width: separates larger sections of unrelated content, directly on a surface or inside a card or list, and separates interactive from non-interactive areas of a container. Use it sparingly: too many lines clutter the interface [M3: divider/guidelines, Full-width dividers].
- Inset: separates related content inside a section, such as emails in a list; used with anchoring elements such as icons or avatars, and aligned to the leading edge. It can also stand in the middle of a layout, for example between body text and selection chips [M3: divider/guidelines, Inset dividers].
- Vertical: arranges content on a larger screen, for example paragraph text beside video or imagery [M3: divider/guidelines, Vertical divider].
- A list of similar rows may need no divider: the space between the items is enough [M3: divider/guidelines, Inset dividers].

## Specs

| Attribute | Value |
| :--- | :--- |
| Thickness | 1dp |
| Colour | outline variant |
| Full-width | 100% |
| Inset margin | 16dp at the leading side, 0dp at the trailing side |
| Middle-inset margin | 16dp at both sides |
| Space between divider and supporting text | 4dp |
| Right margin (vertical) | 8dp |
| Bottom margin | 8dp |

[M3: divider/specs, Color and Measurements; tokens `md.comp.divider.*` in `docs/m3-tokens/`.]

- Class names: `mo-divider` with `mo-is-inset`, `mo-is-middle-inset` (none for full-width) and `mo-is-vertical` (`docs/class-names.md`).
- Tokens: `--mo-comp-divider-thickness`, `--mo-comp-divider-color`, `--mo-comp-divider-inset`, `--mo-comp-divider-margin-bottom`, `--mo-comp-divider-margin-right`, declared in `theme/styles/tokens/material/comp/divider.css` and read with no fallback [owner, 4 Dec 2026: "Everything must come from a token"; token pattern rules 3 to 7]. Every line the product draws reads the colour and thickness tokens: the part, a Markdown rule, the lines between items, in menus, in sheets and in the footer [code: the comment in `theme/styles/tokens/material/comp/divider.css`].
- Props (`theme/ui/Divider.tsx`): `kind` (`full-width` default, `inset`, `middle-inset`), `vertical`; other attributes go on the `<hr>`. A vertical divider sets `aria-orientation="vertical"`. `dividerClass(kind, vertical)` gives the classes to Astro markup.

## Guidelines

- Use `Divider` from `@theme/ui/Divider` on the site and `SiteDivider` from `src/themeUi.ts` in the editor. Never draw a line with your own markup or CSS [skill `developer`, *The hard rule*].
- Parts that carry a divider take it as a prop and draw it themselves: a card's `divider` (a full-width line above its actions), a dialog's `divider` (under the header and over the actions), a menu's `MenuDivider`, the navigation drawer's section line, and the lines of a sheet in the editor [code: `theme/ui/Card.tsx`, `Dialog.tsx`, `Menu.tsx`, `NavigationDrawer.tsx`, `src/ui.tsx`; M3: divider/guidelines "Use full-width divider lines to separate interactive and non-interactive areas of a container such as a card"]. Do not add a second line beside them.
- A list draws its own dividers through its `dividers` setting: [lists.md](lists.md).
- Combine inset and full-width lines to show hierarchy: full-width between kinds of content, inset between nested items [M3: divider/guidelines, Using dividers both ways].
- A docked toolbar has no line over it: the toolbar sets the divider colour to transparent [M3: toolbars/specs prints no divider; code: `theme/styles/tokens/material/comp/toolbar.css`].
- A theme sets the five tokens above on `:root`; it never styles a line by another selector. An app draws a line with `@theme/ui/Divider` only [token pattern rule 8; `docs/app-contract.md`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/divider/overview, /specs, /guidelines, /accessibility · MWG: none (a search for divider finds no guide of its own) · Every site: gets the same three widths and the vertical form from the same five tokens; a theme changes the colour and thickness on `:root`, and an app places `Divider` with a `kind`.
