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

## Decide

- **Expressive first:** when a component has a Material 3 Expressive version, use it.
- **Names:** components, variants and CSS classes use Material 3's names: `segmented-button`, `list-item`, "Basic list". CSS custom properties are `--mo-` followed by Material 3's role names: `--mo-color-primary`, `--mo-typescale-body-large`, `--mo-shape-corner-medium`.
- **Interface text** follows Material 3's content design (`/foundations/content-design/`).
- **Our own components:** a component Material 3 doesn't have is never in the core. It goes in an app, built from Material 3 parts, and the owner approves its name.
- **Deviations:** anything that differs from what the page prints needs the owner's yes. Record it, with its reason, under **Deviations from Material 3** on the component's Specs page on morpheme.dev.

## Components

The core has only the components in this table. Each row is a folder in `docs/components/`, its page on m3.material.io, and the variants that page lists. `npm run check:components` fails on a folder or a variant page that isn't here. Only the owner changes this table: the PM never merges a pull request that changes it.

| Folder | Material 3 | Variants |
| :--- | :--- | :--- |
| `button-group` | [Button groups](https://m3.material.io/components/button-groups) | `standard`, `connected` |
| `card` | [Cards](https://m3.material.io/components/cards) | `elevated`, `filled`, `outlined` |
| `carousel` | [Carousel](https://m3.material.io/components/carousel) | `multi-browse`, `uncontained`, `uncontained-multi-aspect-ratio`, `hero`, `center-aligned-hero`, `full-screen` |
| `list` | [Lists](https://m3.material.io/components/lists) | `expressive`, `baseline` |
