# Standard button group

A standard button group block, with `componentType: StandardButtonGroup`, shows each entry as a button, with a gap between the buttons

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `StandardButtonGroup` |
| Class | `mo-button-group mo-is-standard` |
| Tokens | `--mo-comp-button-group-standard-*` |

## Example

A `StandardButtonGroup` block with 3 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b2g6",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1a7",
      "position": 1,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Get started",
        "url": "/get-started/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "e2c4",
      "position": 2,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Pricing",
        "url": "/pricing/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "e3f8",
      "position": 3,
      "componentType": "FilledTonalButton",
      "item": {
        "@type": "Thing",
        "name": "Contact",
        "url": "/contact/"
      }
    }
  ]
}
```

## Stored data

- **Link:** each entry has a `name` and a `url`, so each button links to its `url` and shows its `name` as the label

## HTML

This markup is Morpheme's choice:

- **Group:** `mo-button-group` with `mo-is-standard`
- **Button:** `mo-button` with the class of its entry's `componentType`, here `mo-is-tonal` for `FilledTonalButton`
- **Name:** the `h2` is the page's own text right above the block, and names the group through `aria-labelledby`

```html
<h2 id="next-steps">Next steps</h2>
<div role="group" aria-labelledby="next-steps" class="mo-button-group mo-is-standard">
  <a class="mo-button mo-is-tonal" href="/get-started/">Get started</a>
  <a class="mo-button mo-is-tonal" href="/pricing/">Pricing</a>
  <a class="mo-button mo-is-tonal" href="/contact/">Contact</a>
</div>
```

## Tokens

To change the standard button group in your theme, set these tokens. They're the small size's, with values from the token file `docs/m3-tokens/md.comp.button-group.standard.small.json` and dp written as CSS `px`. Every size has the same five tokens, each size with its own values.

```css
:root {
  --mo-comp-button-group-standard-small-container-height: 40px;
  --mo-comp-button-group-standard-small-between-space: 12px;
  --mo-comp-button-group-standard-small-pressed-item-width-multiplier: 15%;
  --mo-comp-button-group-standard-small-pressed-item-width-motion-spring-dampening: 0.9;
  --mo-comp-button-group-standard-small-pressed-item-width-motion-spring-stiffness: 1400;
}
```

## Read more

- [Button group](overview.md), for where Morpheme uses it, the [fields](data.md#fields) a button group reads, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/button-groups/specs) of button groups in Material 3, for the variant's measurements and token sets

## What's missing

None.

## Open questions

None.
