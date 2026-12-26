# Components and styles from an app

Your app's blocks use Morpheme's components, its own, and the theme's design tokens

An app's block that gives Morpheme's filled card another color and shape:

```css
.event-list {
  --mo-comp-filled-card-container-color: var(--mo-sys-color-tertiary-container);
  --mo-comp-filled-card-container-shape: var(--mo-sys-shape-corner-extra-large);
}
```

## Components from an app

A [component](../develop/layers.md#block-component-and-app) is a part that blocks are built from. Add your own when no Morpheme component does the job, like a color swatch or a quantity stepper.

It lives in `src/apps/<app>/components/<name>/`, and its name starts with the app's name, like `shop/swatches`.

- **Never replaces:** it doesn't take the place of a component of Morpheme's or of another app
- **Morpheme's controls:** it uses Morpheme's buttons and fields, and never makes its own
- **All design from the theme:** it reads `--mo-` tokens, so every theme styles it
- **Behaviors:** it attaches Morpheme's [behaviors](../develop/layers.md#behaviors), like selecting or dragging, instead of writing its own
- **Data:** it doesn't know which block it's in. It gets data only from the block that uses it and from its own app
- **Script:** it may run code in the browser, but only on a page that shows a block that uses it
- **One app:** only its own app's blocks use it, because apps share data, never code. When two apps need the same part, like rating stars, it becomes a Morpheme component

## Override a token for a block

A design token is a named value from the theme, like a color. Your block can change a token for its own elements: set the token on the class of the block's outer element. The build limits the rule to your app's blocks, so no other block changes. The [card](../components/card/code.md#override-a-token-for-your-block) has the steps.

### Where to set it

- **On the block's own class:** never on `:root`, `html`, or `body`. The check refuses those
- **Blocks inside your block:** everything inside the outer element inherits the token, also another app's block
- **Only the components your block draws:** set the token on the component's class, like `.mo-card--filled`. The build stops that rule where another app's block begins

### Which values to use

- **Other tokens:** point at another `--mo-` token, like `var(--mo-sys-color-tertiary-container)`. Then themes, dark mode, and the site's own token values still work
- **No hard-coded design:** the build refuses hard-coded colors, type, spacing, corner radii, elevations, durations, and easing in the app's CSS, and names the file and line
- **Structural values stay as they are:** `0`, `auto`, `100%`, `1fr`, and aspect ratios like `16 / 9` aren't design choices. Neither are widths, heights, positions, and border widths, also in a token that sets one, like `--mo-comp-grid-columns`

### Which names to use

- **Theme tokens:** only Material 3's token names with the `--mo-` prefix. See [Design tokens](../foundations/design-tokens.md)
- **A missing token:** define your own custom property in the block's CSS. Give it a short name, like `--mo-gap`, and point it at a system or reference token. The build names it `--mo-app-<app>-gap`, so it never clashes with another app's `--mo-gap`

## Read more

- [Apps](overview.md), for what an app is and what it can add

## What's missing

None.

## Open questions

None.
