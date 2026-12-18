---
name: material-3
description: Use before a change or a morpheme.dev page that touches anything a person sees - the site, a theme, the editor - or names a component, variant, CSS class or token. "M3", "MD3", "Material", "Expressive", "component", "variant", "token", "deviation". Says how to read the real m3.material.io pages and how Material 3 names and decides things here.
---

# Material 3

Material 3 is the foundation for every component and every screen: the site, the themes and the editor. Work from what m3.material.io prints, never from memory.

## Read the real page

m3.material.io renders with JavaScript, so a plain fetch returns only the page title. Read it in a browser and quote what you read:

```js
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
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
- **Names:** components and variants use Material 3's names: `segmented-button`, `list-item`, "Basic list". A CSS class is built from the component token name, as [.claude/decisions.md](../../decisions.md#names) shows: `md.comp.nav-rail` → `mo-nav-rail`, `md.comp.sheet.side` → `mo-sheet mo-is-side`, `md.comp.rich-tooltip.subhead` → `mo-rich-tooltip__subhead`. CSS custom properties are Material 3's token names with `md.` changed to `--mo-` and each dot changed to a hyphen: `--mo-sys-color-primary`, `--mo-sys-typescale-body-large`, `--mo-sys-shape-corner-medium`, `--mo-comp-elevated-card-container-color`.
- **Interface text** follows Material 3's content design (`/foundations/content-design/`).
- **Missing components:** a component Material 3 doesn't have is built from Material 3 parts and named after them. The owner approves the name, and it is added to the list below.
- **Deviations:** anything that differs from what the page prints needs the owner's yes. Record it, with its reason, in [deviations.md](deviations.md) in this folder. morpheme.dev never lists deviations: Morpheme builds on Material 3, but its design is its own.

## Components Material 3 doesn't have

Each is built from Material 3 parts. Their pages are on morpheme.dev (`docs/develop/blocks.md`).

- **Table:** one row per item.
- **Steps:** numbered steps.
- **Expandable list:** items that open to show their text.
- **Group heading:** the name of one group of list items: a heading in the title small type and the on-surface-variant color.
- **Footer:** the end of every page: a surface container, a list, a text button and a connected button group.
- **Banner:** a short notice at the top of every page: a surface in the secondary container color, an icon and body text.
- **Form:** fields a visitor fills in and sends: the text field, checkbox, radio button, switch, slider, date picker and time picker, with a button.
