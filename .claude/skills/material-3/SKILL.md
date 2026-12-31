---
name: material-3
description: Use before a change or a morpheme.dev page that touches anything a person sees - the site, a theme, the editor - or names a component, variant, CSS class or token. "M3", "MD3", "Material", "Expressive", "component", "variant", "token", "deviation". Says how to read the real m3.material.io pages and how Material 3 names and decides things here.
---

# Material 3

Material 3 is the foundation for every component and every screen: the site, the themes and the editor. Work from what m3.material.io prints, never from memory.

## Read the real page

m3.material.io renders with JavaScript, so a plain fetch returns only the page title. Read it in a browser and quote what you read. A cloud session has its browser at `/opt/pw-browsers/chromium`, which the repo's Playwright doesn't find without `executablePath`:

```js
const { existsSync } = require('node:fs');
const { chromium } = require('playwright');
(async () => {
  const cloud = '/opt/pw-browsers/chromium';
  const browser = await chromium.launch({ executablePath: existsSync(cloud) ? cloud : undefined });
  const page = await browser.newPage();
  await page.goto('https://m3.material.io/components/lists/specs', { waitUntil: 'networkidle' });
  console.log(await page.evaluate(() => document.querySelector('main').innerText));
  await browser.close();
})();
```

Every component has four tabs: `overview`, `specs`, `guidelines` and `accessibility` (`/components/<name>/<tab>`). Specs lists the variants, configurations, tokens, anatomy, color, states and measurements.

The links to every page are in [references.md](references.md).

## Decide

- **Expressive first:** when a component has a Material 3 Expressive version, use it.
- **Decide, don't ask:** a question about anything a person sees (levels, borders, shadows, placement, states, sizes) is settled by Material 3 and the docs. Read the live page in full, all its tabs, apply what it prints and report what you applied. Ask the owner only about a product choice or a deliberate deviation from Material 3.
- **Read before you ask:** before you suggest or ask the owner about anything a person sees, read the live Material 3 page for it. Never suggest a component, variant, or pattern that Material 3 Expressive and Material 3 don't have, or that they say is no longer recommended, like the bottom app bar or the baseline navigation bar. The page's text isn't all of it: numbers and rules often sit only in its diagrams, like the layout grid's 4, 8, and 12 columns. Take a screenshot of the page and look at its images too before you say Material 3 has no answer.
- **Names:** components and variants use Material 3's names: `segmented-button`, `list-item`, "Basic list". A CSS class is BEM, built from the component token name, as [.claude/decisions.md](../../decisions.md#names) and [Naming conventions](../../../docs/develop/naming.md) show: `md.comp.nav-rail` → `mo-nav-rail`, `md.comp.sheet.side` → `mo-sheet mo-sheet--side`, `md.comp.rich-tooltip.subhead` → `mo-rich-tooltip__subhead`. CSS custom properties are Material 3's token names with `md.` changed to `--mo-` and each dot changed to a hyphen: `--mo-sys-color-primary`, `--mo-sys-typescale-body-large`, `--mo-sys-shape-corner-medium`, `--mo-comp-elevated-card-container-color`.
- **Interface text** follows Material 3's content design (`/foundations/content-design/`).
- **Missing components:** a component Material 3 doesn't have is built from Material 3 parts and named after them. The owner approves the name, and it is added to `customComponents` in `scripts/allowed.mjs`, the list that `check:m3-names` reads, with its reason. The M3 lists in that file come from the M3 token files (`node scripts/gen-allowed.mjs`). A text style is a role of the type scale (`mo-typescale-*`, `--mo-sys-typescale-<role>-*`); `check:type-scale` fails on any other.
- **Save decisions:** anything that differs from what the page prints needs the owner's yes. Save it, with its reason, in the documentation, described as how Morpheme works:
  - **External documentation,** morpheme.dev: [llms.txt](../../../docs/llms.txt) lists every page. Component pages are in [docs/components](../../../docs/components), and block, data and theme pages in [docs/develop](../../../docs/develop).
  - **Internal documentation:** the editor's behavior is in the [`editor` skill](../editor/SKILL.md), and other internal decisions are in [.claude/decisions.md](../../decisions.md).

## Components Material 3 doesn't have

Each is built from Material 3 parts. Their pages are on morpheme.dev (`docs/develop/blocks.md`).

- **Table:** one row per item.
- **Steps:** numbered steps.
- **Expandable list:** items that open to show their text.
- **Footer:** the end of every page: a surface container, a list, a text button and a connected button group.
- **Banner:** a short notice at the top of the pages a person chooses: a surface in the secondary container color, an icon and body text.
- **Form:** fields a visitor fills in and sends: the text field, checkbox, radio button, switch, slider, date picker and time picker, with a button.
