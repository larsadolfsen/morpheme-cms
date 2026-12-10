# Tabs

Tabs group related content or views on one level, so a person moves between them without leaving the screen. The CMS's part is `Tabs` with `Tab` (the theme's, `@theme/ui/Tabs`), used in the editor through `TabRow` and `TabPanel` in `src/ui.tsx` and the `tabs` prop of `Screen`.

## Overview

- Use tabs for related content that people view one part at a time, not for a sequence of steps [M3: tabs/guidelines].
- M3 has two variants and both are on web: primary tabs sit at the top of the content pane under an app bar and show the main destinations; secondary tabs sit within a content area, below primary tabs, and separate related content further [M3: tabs/overview; tabs/guidelines]. M3 prints no Expressive variant of tabs, so baseline M3 applies.
- With fewer than three destinations, or on a window too wide for a navigation bar, M3 says to use tabs instead of a bar [M3: navigation-bar/guidelines]. For the main places of a product see [navigation-bar.md](navigation-bar.md) and [navigation-rail.md](navigation-rail.md).
- A tab is a link to a page (`href`; the open one has `aria-current`) or a tab of a tab list (a `<button role="tab">` that shows its panel; the open one has `aria-selected`).

## Specs

| Part | Primary | Secondary | Source |
| :--- | :--- | :--- | :--- |
| Container colour | `surface` | `surface` | M3: tabs/specs, Color |
| Active label, icon | `primary` | label `on-surface` | M3: tabs/specs, Color |
| Active indicator | `primary`, 3dp high, corners 3,3,0,0 | `primary`, 2dp high | M3: tabs/specs |
| Inactive label, icon | `on-surface-variant` | `on-surface-variant` | M3: tabs/specs, Color |
| Divider | 1dp, `outline-variant` | 1dp, `outline-variant` | M3: tabs/specs |
| Height | 48dp (label only), 64dp (icon and label) | 48dp | M3: tabs/specs |

- Icon 24dp. Padding between an inline icon and its text is 8dp, between text and badge 4dp; a badge on a stacked icon overlaps it by 6dp. A primary indicator is at least 24dp long and inset 2dp at each side, fully rounded [M3: tabs/specs].
- Classes: `mo-tabs` (a `<ul>`) with `mo-is-primary` or `mo-is-secondary`, `mo-is-fixed`, `mo-is-inline`; `mo-tabs__tab`, `mo-tabs__tab-content`, `mo-tabs__tab-icon`, `mo-tabs__tab-label`, `mo-tabs__tab-badge` (`docs/class-names.md`).
- Tokens: `--mo-comp-tabs-height`, `-stacked-height`, `-padding`, `-gap`, `-icon-size`, `-min-width`, `-text`, `-selected-text`, `-secondary-selected-text`, `-indicator`, `-primary-indicator-height`, `-primary-indicator-radius`, `-secondary-indicator-height`, `-hover-surface`, `-pressed-surface`, `-disabled-opacity`, declared in `theme/styles/tokens/ui/comp/tabs.css`, in `@layer components` [owner, 4 Dec 2026: "Everything must come from a token"; token pattern rules 1 to 5]. M3 names these `md.comp.primary-navigation-tab.*` and `md.comp.secondary-navigation-tab.*` (`docs/m3-tokens/`); the CMS's one `--mo-comp-tabs-*` family serves both variants, and `scripts/m3-tokens.ours.mjs` holds its reasons.
- Props (`theme/ui/Tabs.tsx`): `Tabs` takes `kind` (`primary` or `secondary`), `scrollable` (default true: swiped sideways when the tabs do not fit; false: the tabs share the width), `inline` (a primary tab's icon beside its label), `label` (makes it a `role="tablist"`) and `className`. `Tab` takes `href` or `controls` (the panel's id), `selected`, `icon`, `badge` (`true` for a dot, a number for a count) and the label as children. `tabsClasses(kind, scrollable, inline)`, `tabsClass` and `tabClass` give the classes to Astro markup.
- A fixed row's tabs are as wide as the widest tab and never wider, in equal sections; under 600dp they divide the whole row, and the divider always runs the container's full width [M3: tabs/guidelines, Responsive layout; tabs/specs].
- On the site `theme/ui/tabs.script.ts` shows a tab's panel and hides the others (`hidden`), keeps the open tab the row's one Tab stop, and moves with the arrow keys, Home and End (mirrored in right-to-left text), scrolling the row but never the page.
- M3's text omits the state-layer opacities and the focus indicator; they are M3's token values as declared in `docs/m3-tokens/md.comp.primary-navigation-tab.json` and `md.comp.secondary-navigation-tab.json`.

## Guidelines

- On the site use `Tabs` and `Tab`. In the editor use `TabRow` with `TabPanel` (the same `id` ties them: the panel is `role="tabpanel"` and named by the open tab) or, on a screen, the `tabs` prop of `Screen`, which puts the row in the top app bar. Never write a tab row or its CSS yourself [skill `developer`, *The hard rule*]. A theme sets the M3 tokens on `.mo-tabs` and may replace the part with its own `ui/Tabs.tsx`; it never sets a current-value token [token pattern rules 6 and 8; skill `theme`].
- Use fixed tabs for up to four tabs, and scrollable tabs when more do not fit; the first visible scrollable tab is offset 52dp from the leading edge [M3: tabs/guidelines]. Give all tabs an icon or none. Keep a badge to four characters [M3: tabs/guidelines].
- Do not put swipeable content inside tab content that is itself navigated by swipe. Keep tabs fixed or let them scroll off and return; never scroll them behind an app bar [M3: tabs/guidelines].
- `TabRow` draws primary tabs, each with its icon over its name, sharing the width; `kind="secondary"` shows the name only. Arrow keys, Home and End move to a tab and open it [M3: tabs/accessibility].
- Published and Draft are secondary tabs (name only) in the top app bar, under the title row, with the tabs' own divider; no primary row sits above them. This keeps the deviation from M3's rule that secondary tabs sit below primary tabs [owner, 25 Nov 2026: "the published/draft should be tabs and a part of the app bar"; `docs/material-deviations.md` TB7].
- Do not apply density to tabs: the targets stay 48 by 48. Do not loop a scrollable set infinitely [M3: tabs/accessibility].
- Keyboard: the arrow keys or Tab move between tabs; Space or Enter activates the focused one, and are for activating only. When a tab shows only an icon, its accessible name is more descriptive than the icon [M3: tabs/accessibility].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

Checked: 9 Dec 2026 · M3: https://m3.material.io/components/tabs/overview, /specs, /guidelines, /accessibility; https://m3.material.io/components/navigation-bar/guidelines · MWG: none read · Every site: gets the same tabs and tokens; a theme changes them by setting its M3 tokens on `.mo-tabs`, and an app draws them with `@theme/ui/Tabs`.
