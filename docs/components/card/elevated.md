# Elevated card

An elevated card has a drop shadow, which separates it from the background more than a filled card does and less than an outlined card does.

```block
"@type": ItemList
view: cards
variant: elevated
itemListElement:
  - name: Fast
    description: Static pages served from the edge.
    url: /speed/
  - name: Safe
    description: No database and no plugins to patch.
```

An elevated card has a drop shadow, with more separation from the background than a filled card and less than an outlined card. Its container color role is Surface container low.

## Stored data

The `cards` view stores the variant in `variant`, here `elevated`.

- The first item has a `url`, so the whole card is one link and has no buttons.
- The second has none, so it is a container.
- The `…` in the link card stands for the "Read more" text and arrow icon the block draws at the end of a link card. The HTML leaves out the card's media and icon, which are not in this example.

## HTML

```html
<ul class="mo-block-cards">
  <li>
    <a class="mo-card mo-is-elevated mo-block-cards__card" href="/speed/">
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
    <div class="mo-card mo-is-elevated mo-block-cards__card">
      <div class="mo-card__body">
        <div class="mo-card__headline">Safe</div>
        <div class="mo-card__supporting">No database and no plugins to patch.</div>
      </div>
    </div>
  </li>
</ul>
```

## Tokens

A theme that uses the elevated card fills these tokens. The colors, opacities and sizes are the values of the Material 3 token table (Light, Default), which gives a hex value for every color, while the color section of the specs gives role names only. The container elevation levels and the shape are not given as text, so they come from the Material 3 token file for `md.comp.elevated-card` alone.

```css
:root {
  --mo-elevated-card-container-color: var(--mo-color-surface-container-low);
  --mo-elevated-card-container-elevation: var(--mo-elevation-level1);
  --mo-elevated-card-container-surface-tint-layer-color: var(--mo-color-surface-tint);
  --mo-elevated-card-container-shape: var(--mo-shape-corner-medium);
  --mo-elevated-card-container-shadow-color: var(--mo-color-shadow);
  --mo-elevated-card-icon-color: var(--mo-color-primary);
  --mo-elevated-card-icon-size: 24px;
  --mo-elevated-card-disabled-container-elevation: var(--mo-elevation-level1);
  --mo-elevated-card-disabled-container-opacity: 0.38;
  --mo-elevated-card-disabled-container-color: var(--mo-color-surface);
  --mo-elevated-card-hover-container-elevation: var(--mo-elevation-level2);
  --mo-elevated-card-hover-state-layer-color: var(--mo-color-on-surface);
  --mo-elevated-card-hover-state-layer-opacity: var(--mo-state-hover-state-layer-opacity);
  --mo-elevated-card-focus-indicator-color: var(--mo-color-secondary);
  --mo-elevated-card-focus-indicator-thickness: var(--mo-state-focus-indicator-thickness);
  --mo-elevated-card-focus-indicator-outline-offset: var(--mo-state-focus-indicator-outer-offset);
  --mo-elevated-card-focus-container-elevation: var(--mo-elevation-level1);
  --mo-elevated-card-focus-state-layer-color: var(--mo-color-on-surface);
  --mo-elevated-card-focus-state-layer-opacity: var(--mo-state-focus-state-layer-opacity);
  --mo-elevated-card-pressed-container-elevation: var(--mo-elevation-level1);
  --mo-elevated-card-pressed-state-layer-color: var(--mo-color-on-surface);
  --mo-elevated-card-pressed-state-layer-opacity: var(--mo-state-pressed-state-layer-opacity);
  --mo-elevated-card-dragged-container-elevation: var(--mo-elevation-level4);
  --mo-elevated-card-dragged-state-layer-color: var(--mo-color-on-surface);
  --mo-elevated-card-dragged-state-layer-opacity: var(--mo-state-dragged-state-layer-opacity);
}
```

## Read more

- [Cards](https://m3.material.io/components/cards/guidelines) in Material Design 3: when to use each card variant.
- [Card specs](https://m3.material.io/components/cards/specs) in Material Design 3: color roles, measurements and tokens.
- [Specs](specs.md): anatomy, states, the fields a card reads and the token groups.
- [Design tokens](../../foundations/design-tokens.md): how a Material 3 token name becomes a `--mo-` token.
- [Collections](../../develop/collections.md): how an `ItemList` block draws its items as cards.
