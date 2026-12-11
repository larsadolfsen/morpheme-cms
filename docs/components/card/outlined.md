# Outlined card

An outlined card has a visual boundary around its container, which can provide greater emphasis than the other variants.

```block
"@type": ItemList
view: cards
variant: outlined
itemListElement:
  - name: Fast
    description: Static pages served from the edge.
    url: /speed/
  - name: Safe
    description: No database and no plugins to patch.
```

An outlined card has a visual boundary around the container and can have greater emphasis than the other variants. Its colors are Surface for the container and Outline variant for the outline.

## Stored data

The `cards` view stores the variant in `variant`, here `outlined`. The `price-cards` and `testimonials` views have no `variant` and draw outlined cards.

- The first item has a `url`, so the whole card is one link and has no buttons.
- The second has none, so it is a container.
- The `…` in the link card stands for the "Read more" text and arrow icon the block draws at the end of a link card. The HTML leaves out the card's media and icon, which are not in this example.

## HTML

```html
<ul class="mo-block-cards">
  <li>
    <a class="mo-card mo-is-outlined mo-block-cards__card" href="/speed/">
      <div class="mo-card__body">
        <div class="mo-card__headline">Fast</div>
        <div class="mo-card__supporting">Static pages served from the edge.</div>
        <div class="mo-card__content">
          <span class="mo-block-cards__card-more">…</span>
        </div>
      </div>
    </a>
  </li>
  <li>
    <div class="mo-card mo-is-outlined mo-block-cards__card">
      <div class="mo-card__body">
        <div class="mo-card__headline">Safe</div>
        <div class="mo-card__supporting">No database and no plugins to patch.</div>
      </div>
    </div>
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
