# Filled card

A filled card is a card with `componentType: FilledCard`, and this page has its stored data, its markup, and the tokens a theme fills.

```block
"@type": ItemList
componentType: FilledCard
itemListElement:
  - "@type": ListItem
    position: 1
    name: Fast
    description: Static pages served from the edge.
    url: /speed/
  - "@type": ListItem
    position: 2
    name: Safe
    description: No database and no plugins to patch.
```

For how it looks and when to use it, see [Cards](https://m3.material.io/components/cards/guidelines) in Material 3.

## Stored data

`componentType` is `FilledCard`.

- The first item has a `url`, so the whole card is one link and has no buttons. A card without a `url` can have `buttons`.
- The second has none, so it is a container.
- The `…` in the link card stands for the "Read more" text and arrow icon the block draws at the end of a link card. The HTML leaves out the card's media and icon, which are not in this example.

## HTML

```html
<ul class="mo-block-cards">
  <li>
    <a class="mo-card mo-is-filled mo-block-cards__card" href="/speed/">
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
    <div class="mo-card mo-is-filled mo-block-cards__card">
      <div class="mo-card__body">
        <div class="mo-card__headline">Safe</div>
        <div class="mo-card__supporting">No database and no plugins to patch.</div>
      </div>
    </div>
  </li>
</ul>
```

## Tokens

A theme that uses the filled card fills these tokens. The values come from the token file `docs/m3-tokens/md.comp.filled-card.json`, which resolves every token to a value.

```css
:root {
  --mo-comp-filled-card-container-color: var(--mo-sys-color-surface-container-highest);
  --mo-comp-filled-card-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-filled-card-container-shape: var(--mo-sys-shape-corner-medium);
  --mo-comp-filled-card-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-filled-card-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-filled-card-icon-color: var(--mo-sys-color-primary);
  --mo-comp-filled-card-icon-size: 24px;
  --mo-comp-filled-card-disabled-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-filled-card-disabled-container-opacity: 0.38;
  --mo-comp-filled-card-disabled-container-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-card-hover-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-filled-card-hover-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-card-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-filled-card-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-filled-card-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-filled-card-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-outer-offset);
  --mo-comp-filled-card-focus-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-filled-card-focus-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-card-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-filled-card-pressed-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-filled-card-pressed-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-card-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-filled-card-dragged-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-filled-card-dragged-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-filled-card-dragged-state-layer-opacity: var(--mo-sys-state-dragged-state-layer-opacity);
}
```

## Read more

- [Specs](https://m3.material.io/components/cards/specs) and [Guidelines](https://m3.material.io/components/cards/guidelines) of cards in Material 3, for the variant's color roles, measurements, and when to use it
- [Card](overview.md), for the fields a card reads, its accessibility, and its deviations from Material 3
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
