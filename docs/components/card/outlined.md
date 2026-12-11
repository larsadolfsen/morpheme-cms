# Outlined card

An outlined card has a visual boundary around its container, which can provide greater emphasis than the other variants.

```block
"@type": ItemList
view: price-cards
itemListElement:
  - "@type": Product
    name: Basic
    description: Everything you need to start.
    offers:
      price: 9
      priceCurrency: EUR
  - "@type": Product
    name: Pro
    description: Everything in Basic, plus a custom domain.
    url: /products/pro/
    offers:
      price: 19
      priceCurrency: EUR
```

An outlined card has a visual boundary around the container and can have greater emphasis than the other variants. Its colors are Surface for the container and Outline variant for the outline.

## Stored data

The `price-cards` view is one of the views that draw each item as a card. Any of them can draw an outlined card, and this example shows it with this view. By default, the `cards`, `testimonials` and `price-cards` views draw outlined cards, as the default theme, `material`, does. Another theme may draw them differently.

- `offers` gives the price, and the site formats it for the visitor.
- Pro has a `url`, so its whole card is one link.

## HTML

```html
<ul class="mo-cards">
  <li>
    <article class="mo-outlined-card">
      <h3>Basic</h3>
      <p>Everything you need to start.</p>
      <p><data value="9">€9</data></p>
    </article>
  </li>
  <li>
    <a class="mo-outlined-card" href="/products/pro/">
      <h3>Pro</h3>
      <p>Everything in Basic, plus a custom domain.</p>
      <p><data value="19">€19</data></p>
    </a>
  </li>
</ul>
```

## Tokens

A theme that uses the outlined card fills these tokens. The colors, opacities and sizes are the values of the Material 3 token table (Light, Default), which gives a hex value for every color, while the color section of the specs gives role names only. The container elevation levels and the shape are not given as text, so they come from the Material 3 token file for `md.comp.outlined-card` alone.

```css
:root {
  --mo-outlined-card-container-color: var(--mo-color-surface);
  --mo-outlined-card-container-elevation: var(--mo-elevation-level0);
  --mo-outlined-card-container-surface-tint-layer-color: var(--mo-color-surface-tint);
  --mo-outlined-card-container-shape: var(--mo-shape-corner-medium);
  --mo-outlined-card-container-shadow-color: var(--mo-color-shadow);
  --mo-outlined-card-outline-width: 1px;
  --mo-outlined-card-outline-color: var(--mo-color-outline-variant);
  --mo-outlined-card-icon-color: var(--mo-color-primary);
  --mo-outlined-card-icon-size: 24px;
  --mo-outlined-card-disabled-container-elevation: var(--mo-elevation-level0);
  --mo-outlined-card-disabled-outline-color: var(--mo-color-outline);
  --mo-outlined-card-disabled-outline-opacity: 0.12;
  --mo-outlined-card-hover-container-elevation: var(--mo-elevation-level1);
  --mo-outlined-card-hover-state-layer-color: var(--mo-color-on-surface);
  --mo-outlined-card-hover-state-layer-opacity: var(--mo-state-hover-state-layer-opacity);
  --mo-outlined-card-hover-outline-color: var(--mo-color-outline-variant);
  --mo-outlined-card-focus-indicator-thickness: var(--mo-state-focus-indicator-thickness);
  --mo-outlined-card-focus-indicator-outline-offset: var(--mo-state-focus-indicator-outer-offset);
  --mo-outlined-card-focus-indicator-color: var(--mo-color-secondary);
  --mo-outlined-card-focus-container-elevation: var(--mo-elevation-level0);
  --mo-outlined-card-focus-state-layer-color: var(--mo-color-on-surface);
  --mo-outlined-card-focus-state-layer-opacity: var(--mo-state-focus-state-layer-opacity);
  --mo-outlined-card-focus-outline-color: var(--mo-color-on-surface);
  --mo-outlined-card-pressed-container-elevation: var(--mo-elevation-level0);
  --mo-outlined-card-pressed-state-layer-color: var(--mo-color-on-surface);
  --mo-outlined-card-pressed-state-layer-opacity: var(--mo-state-pressed-state-layer-opacity);
  --mo-outlined-card-pressed-outline-color: var(--mo-color-outline-variant);
  --mo-outlined-card-dragged-container-elevation: var(--mo-elevation-level3);
  --mo-outlined-card-dragged-state-layer-color: var(--mo-color-on-surface);
  --mo-outlined-card-dragged-state-layer-opacity: var(--mo-state-dragged-state-layer-opacity);
  --mo-outlined-card-dragged-outline-color: var(--mo-color-outline-variant);
}
```

## Read more

- [Cards](https://m3.material.io/components/cards/guidelines) in Material Design 3: when to use each card variant.
- [Card specs](https://m3.material.io/components/cards/specs) in Material Design 3: color roles, measurements and tokens.
- [Specs](specs.md): anatomy, states, the fields a card reads and the token groups.
- [Design tokens](../../foundations/design-tokens.md): how a Material 3 token name becomes a `--mo-` token.
- [Collections](../../develop/collections.md): how an `ItemList` block draws its items as cards.
