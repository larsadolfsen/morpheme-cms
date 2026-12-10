# Badges

A badge shows a notification, a count or another piece of information about the part it sits on. The CMS's part is `Badge`, drawn as Material 3 prints it (baseline; M3 prints no Expressive variant): a small dot and a large badge with a number.

## Overview

- A small badge is a plain circle for an unread notification. A large badge holds a number or a short status label for a count [M3: badges/guidelines, Usage].
- Badges sit on the trailing edge of an icon, inside other components: a navigation bar, a navigation rail, an app bar, tabs. In a navigation bar, hide the badge once its destination is selected [M3: badges/guidelines, Usage; badges/accessibility, Interaction & style].
- Use a large badge where nothing can collide with it, such as a navigation rail. Use a small badge where space is tight, such as an app bar, so it never runs into the screen's edge [M3: badges/guidelines, Placement].
- A badge is not an action. It is only seen: it takes no focus and no press.

## Specs

| Part | Value |
| :--- | :--- |
| Small badge | 6dp round (`md.comp.badge.size`; corner radius 3dp) |
| Large badge | 16dp high and 16dp wide for one digit, 16x34dp at the maximum count (`md.comp.badge.large.size`; corner radius 8dp) |
| Label | label small, `on-error` (`md.comp.badge.large.label-text.*`) |
| Container | `error` |
| Padding between badge and its text | 4dp |
| Position, small | the badge's leading bottom corner sits 6x6dp from the icon's top trailing corner |
| Position, large | 14x12dp from the icon's top trailing corner |

[M3: badges/specs, Color and Measurements; tokens `md.comp.badge.*` in `docs/m3-tokens/`.] The shape token is full at both sizes, which the corner radii above equal. A large badge grows in width as the count grows and keeps its place [M3: badges/guidelines, Container]. The maximum label is four characters, including a `+` for more (`999+`) [M3: badges/overview].

- Class names: `mo-badge` with `mo-is-small` or `mo-is-large`; `mo-badge__anchor` (the wrapper around what the badge sits on); `mo-badge__label` (the text for screen readers) (`docs/class-names.md`).
- Tokens: M3's names with the prefix, `--mo-comp-badge-color`, `--mo-comp-badge-shape`, `--mo-comp-badge-size`, `--mo-comp-badge-large-color`, `-large-size` and the `-large-label-text-*` family, declared on `:where(.mo-badge)` in `@layer components`. No `var()` fallback [owner, 4 Dec 2026: "Everything must come from a token"; token pattern rules 3 to 7].
- Props (`theme/ui/Badge.tsx`): `count` (a number makes it a large badge; without it, a small one), `max` (default 999; a larger count shows `999+`), `label` (what screen readers read, for example "3 new messages"), `children` (what it sits on). `badgeClass(large)` gives the classes to Astro markup.

## Guidelines

- Use `Badge` from `@theme/ui/Badge` on the site and `SiteBadge` from `src/themeUi.ts` in the editor. An icon button takes a badge through its own `badge` prop (a count, or `true` for a dot): [icon-buttons.md](icon-buttons.md). Never write a badge's markup or CSS yourself [skill `developer`, *The hard rule*].
- Use the default colours (`error` and `on-error`). Do not set another role; if a custom role is unavoidable, keep 3:1 contrast between container and label [M3: badges/guidelines, Container; badges/accessibility, Visual indicators].
- Keep the badge fixed at the icon's top trailing corner, never over the icon, and mirror it in a right-to-left language. When an icon with a badge is followed by text or another element, put a large badge at the trailing edge or use a small badge [M3: badges/guidelines, Container and Placement].
- Truncate a label to fit the container; never let the badge be cut off or collide with another element [M3: badges/guidelines, Label text].
- A screen reader reads the badge after its destination: a counting badge says its number; a dot says "New notification". Give `label` that text; on an icon button the button's own `label` should say it [M3: badges/accessibility, Labeling elements].
- A theme sets the badge's M3 tokens on `.mo-badge`, unlayered. An app draws badges with `@theme/ui/Badge` only [token pattern rule 8; `docs/app-contract.md`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/badges/overview, /specs, /guidelines, /accessibility · MWG: not retrieved (the command was refused) · Every site: gets the same two badges in the `error` role; a theme changes them by setting the M3 badge tokens on `.mo-badge`, and an app passes `count`, `label` and what the badge sits on.
