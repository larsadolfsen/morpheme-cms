# Filled card

A filled card block, with `componentType: FilledCard`, shows each entry as a card on a filled container, without a shadow

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `FilledCard` |
| Class | `mo-card mo-is-filled` |
| Tokens | `--mo-comp-filled-card-*` |

## Example

A `FilledCard` block with 2 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b4m9",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1a7",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Fast",
        "description": "Pages served from the edge.",
        "url": "/speed/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "e2c4",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Safe",
        "description": "No plugins to patch."
      }
    }
  ]
}
```

## Stored data

- **Link:** the first entry has a `url`, so the whole card is one link and shows no buttons
- **Container:** the second entry has no `url`, so the card is a container and shows the buttons in its `item`'s `potentialAction`

## HTML

The `h2` is the page's own text right above the block, and names the list with `aria-labelledby`:

```html
<h2 id="features">Features</h2>
<ul class="mo-block-cards" aria-labelledby="features">
  <li>
    <a class="mo-card mo-is-filled mo-block-cards__card" href="/speed/">
      <div class="mo-card__body">
        <div class="mo-card__headline">Fast</div>
        <div class="mo-card__supporting">Pages served from the edge.</div>
        <div class="mo-card__content">
        </div>
      </div>
    </a>
  </li>
  <li>
    <div class="mo-card mo-is-filled mo-block-cards__card">
      <div class="mo-card__body">
        <div class="mo-card__headline">Safe</div>
        <div class="mo-card__supporting">No plugins to patch.</div>
      </div>
    </div>
  </li>
</ul>
```

## Tokens

To change the filled card in your theme, set these tokens. The values come from the token file `docs/m3-tokens/md.comp.filled-card.json`, which resolves every token to a value.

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

- [Card](overview.md), for where Morpheme uses it, the [fields](data.md#fields) a card reads, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/cards/specs) and [Guidelines](https://m3.material.io/components/cards/guidelines) of cards in Material 3, for the variant's color roles, measurements, and when to use it

## What's missing

None.

## Open questions

None.
