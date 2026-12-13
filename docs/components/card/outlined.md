# Outlined card

An outlined card block, with `componentType: OutlinedCard`, shows each entry as a card with an outline, without a shadow

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `OutlinedCard` |
| Class | `mo-card mo-is-outlined` |
| Tokens | `--mo-comp-outlined-card-*` |

## Example

An `OutlinedCard` block with 2 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b4m9",
  "componentType": "OutlinedCard",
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
    <a class="mo-card mo-is-outlined mo-block-cards__card" href="/speed/">
      <div class="mo-card__body">
        <div class="mo-card__headline">Fast</div>
        <div class="mo-card__supporting">Pages served from the edge.</div>
        <div class="mo-card__content">
        </div>
      </div>
    </a>
  </li>
  <li>
    <div class="mo-card mo-is-outlined mo-block-cards__card">
      <div class="mo-card__body">
        <div class="mo-card__headline">Safe</div>
        <div class="mo-card__supporting">No plugins to patch.</div>
      </div>
    </div>
  </li>
</ul>
```

## Tokens

To change the outlined card in your theme, set these tokens. The values come from the token file `docs/m3-tokens/md.comp.outlined-card.json`, which resolves every token to a value.

```css
:root {
  --mo-comp-outlined-card-container-color: var(--mo-sys-color-surface);
  --mo-comp-outlined-card-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-outlined-card-container-surface-tint-layer-color: var(--mo-sys-color-surface-tint);
  --mo-comp-outlined-card-container-shape: var(--mo-sys-shape-corner-medium);
  --mo-comp-outlined-card-container-shadow-color: var(--mo-sys-color-shadow);
  --mo-comp-outlined-card-outline-width: 1px;
  --mo-comp-outlined-card-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-outlined-card-icon-color: var(--mo-sys-color-primary);
  --mo-comp-outlined-card-icon-size: 24px;
  --mo-comp-outlined-card-disabled-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-outlined-card-disabled-outline-color: var(--mo-sys-color-outline);
  --mo-comp-outlined-card-disabled-outline-opacity: 0.12;
  --mo-comp-outlined-card-hover-container-elevation: var(--mo-sys-elevation-level1);
  --mo-comp-outlined-card-hover-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-card-hover-state-layer-opacity: var(--mo-sys-state-hover-state-layer-opacity);
  --mo-comp-outlined-card-hover-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-outlined-card-focus-indicator-thickness: var(--mo-sys-state-focus-indicator-thickness);
  --mo-comp-outlined-card-focus-indicator-outline-offset: var(--mo-sys-state-focus-indicator-outer-offset);
  --mo-comp-outlined-card-focus-indicator-color: var(--mo-sys-color-secondary);
  --mo-comp-outlined-card-focus-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-outlined-card-focus-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-card-focus-state-layer-opacity: var(--mo-sys-state-focus-state-layer-opacity);
  --mo-comp-outlined-card-focus-outline-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-card-pressed-container-elevation: var(--mo-sys-elevation-level0);
  --mo-comp-outlined-card-pressed-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-card-pressed-state-layer-opacity: var(--mo-sys-state-pressed-state-layer-opacity);
  --mo-comp-outlined-card-pressed-outline-color: var(--mo-sys-color-outline-variant);
  --mo-comp-outlined-card-dragged-container-elevation: var(--mo-sys-elevation-level3);
  --mo-comp-outlined-card-dragged-state-layer-color: var(--mo-sys-color-on-surface);
  --mo-comp-outlined-card-dragged-state-layer-opacity: var(--mo-sys-state-dragged-state-layer-opacity);
  --mo-comp-outlined-card-dragged-outline-color: var(--mo-sys-color-outline-variant);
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
