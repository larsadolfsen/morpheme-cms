# Filled card

A filled card has subtle separation from the background, with less emphasis than elevated or outlined cards.

```block
"@type": ItemList
view: testimonials
itemListElement:
  - "@type": Review
    author: ada
    description: We moved the whole site in an afternoon.
  - "@type": Review
    author: mia
    description: Our pages load before the logo does.
```

A filled card provides subtle separation from the background, with less emphasis than an elevated or an outlined card. Its container color role is Surface container highest.

## Stored data

The `testimonials` view is one of the views that draw each item as a card. Any of them can draw a filled card, and this example shows it with this view. By default, no view draws filled cards: the default theme, `material`, draws the `cards`, `testimonials` and `price-cards` views as outlined cards. Another theme may draw them differently.

- `description` is the quote and `author` is a name that points to a person record, whose name the card shows.
- Neither item has a `url`, so both are containers.

## HTML

```html
<ul class="mo-cards">
  <li>
    <article class="mo-filled-card">
      <blockquote>We moved the whole site in an afternoon.</blockquote>
      <p>Ada</p>
    </article>
  </li>
  <li>
    <article class="mo-filled-card">
      <blockquote>Our pages load before the logo does.</blockquote>
      <p>Mia</p>
    </article>
  </li>
</ul>
```

## Tokens

A theme that uses the filled card fills these tokens. The colors, opacities and sizes are the values of the Material 3 token table (Light, Default), which gives a hex value for every color, while the color section of the specs gives role names only. The container elevation levels and the shape are not given as text, so they come from the Material 3 token file for `md.comp.filled-card` alone.

```css
:root {
  --mo-filled-card-container-color: var(--mo-color-surface-container-highest);
  --mo-filled-card-container-elevation: var(--mo-elevation-level0);
  --mo-filled-card-container-shape: var(--mo-shape-corner-medium);
  --mo-filled-card-container-shadow-color: var(--mo-color-shadow);
  --mo-filled-card-container-surface-tint-layer-color: var(--mo-color-surface-tint);
  --mo-filled-card-icon-color: var(--mo-color-primary);
  --mo-filled-card-icon-size: 24px;
  --mo-filled-card-disabled-container-elevation: var(--mo-elevation-level0);
  --mo-filled-card-disabled-container-opacity: 0.38;
  --mo-filled-card-disabled-container-color: var(--mo-color-on-surface);
  --mo-filled-card-hover-container-elevation: var(--mo-elevation-level1);
  --mo-filled-card-hover-state-layer-color: var(--mo-color-on-surface);
  --mo-filled-card-hover-state-layer-opacity: var(--mo-state-hover-state-layer-opacity);
  --mo-filled-card-focus-indicator-color: var(--mo-color-secondary);
  --mo-filled-card-focus-indicator-thickness: var(--mo-state-focus-indicator-thickness);
  --mo-filled-card-focus-indicator-outline-offset: var(--mo-state-focus-indicator-outer-offset);
  --mo-filled-card-focus-container-elevation: var(--mo-elevation-level0);
  --mo-filled-card-focus-state-layer-color: var(--mo-color-on-surface);
  --mo-filled-card-focus-state-layer-opacity: var(--mo-state-focus-state-layer-opacity);
  --mo-filled-card-pressed-container-elevation: var(--mo-elevation-level0);
  --mo-filled-card-pressed-state-layer-color: var(--mo-color-on-surface);
  --mo-filled-card-pressed-state-layer-opacity: var(--mo-state-pressed-state-layer-opacity);
  --mo-filled-card-dragged-container-elevation: var(--mo-elevation-level3);
  --mo-filled-card-dragged-state-layer-color: var(--mo-color-on-surface);
  --mo-filled-card-dragged-state-layer-opacity: var(--mo-state-dragged-state-layer-opacity);
}
```

## Read more

- [Cards](https://m3.material.io/components/cards/guidelines) in Material Design 3: when to use each card variant.
- [Card specs](https://m3.material.io/components/cards/specs) in Material Design 3: color roles, measurements and tokens.
- [Specs](specs.md): anatomy, states, the fields a card reads and the token groups.
- [Design tokens](../../foundations/design-tokens.md): how a Material 3 token name becomes a `--mo-` token.
- [Collections](../../develop/collections.md): how an `ItemList` block draws its items as cards.
