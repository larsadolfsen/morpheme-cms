# Components and styles from an app

Your app's blocks use Morpheme's components, its own, and the theme's design tokens

## Components from an app

A [component](../develop/layers.md#block-component-and-app) is a part that blocks are built from. Add one to your app when no Morpheme component does the job, like a color swatch or a quantity stepper. It lives in `src/apps/<app>/components/<name>/`, and its name starts with the app's, like `shop/swatches`.

- **Never replaces:** it takes the place of no component of Morpheme's or of another app
- **Morpheme's controls:** it never makes its own button or field. It uses Morpheme's
- **All design from the theme:** it reads `--mo-` tokens, so every theme styles it
- **Behaviors:** it attaches Morpheme's [behaviors](../develop/layers.md#behaviors), like selecting or dragging, instead of writing its own
- **Data:** it knows no block, and gets data only from the block that uses it and from its own app
- **Script:** it may run code in the browser, only on a page that shows a block that uses it
- **One app:** only its own app's blocks use it. Apps share data, never code. When two apps need the same part, like rating stars, it becomes a Morpheme component

## Override a token for a block

A block changes a theme's token for its own elements by setting it on the class of its outer element. The build scopes the rule to the app's blocks, so no other block changes.

- **Where:** on the block's own class, never on `:root`, `html`, or `body`, which the check refuses
- **Values:** point at other `--mo-` tokens, like `var(--mo-sys-color-tertiary-container)`, so themes, dark mode, and the site's own token values still flow through. The build refuses hard-coded colors, type, spacing, corner radii, elevations, durations, and easing in the app's CSS, with the file and line
- **Structural values:** `0`, `auto`, `100%`, `1fr`, and aspect ratios like `16 / 9` aren't design choices and stay as they are. So do widths, heights, positions, and border widths, also in a token that sets one, like `--mo-comp-grid-columns`
- **A missing token:** define your own custom property in the block's CSS with a short name, like `--mo-gap`, and point it at a system or reference token. The build names it `--mo-app-<id>-gap`, so another app's `--mo-gap` never clashes with it
- **Nested blocks:** a token on the block's outer element is inherited by everything inside it, including another app's block nested in yours. To change only the components your block draws itself, set the token on the component's class, like `.mo-card--filled`. The build stops that rule at the boundary of another app's block
- **Names:** only Material 3 token names with the `--mo-` prefix. See [Design tokens](../foundations/design-tokens.md)

```css
.event-list {
  --mo-comp-filled-card-container-color: var(--mo-sys-color-tertiary-container);
  --mo-comp-filled-card-container-shape: var(--mo-sys-shape-corner-extra-large);
}
```

The [card](../components/card/code.md#override-a-token-for-your-block) has the steps.

## Read more

- [Apps](overview.md), for what an app is and what it can add

## What's missing

None.

## Open questions

None.
