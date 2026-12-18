# Connected button group

A connected button group block, with `componentType: ConnectedButtonGroup`, shows its entries as buttons joined in one row, with small corners between them

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `ConnectedButtonGroup` |
| Class | `mo-button-group mo-button-group--connected` |
| Tokens | `--mo-comp-button-group-connected-*` |

## How it works

- **No selection:** the buttons are links, so none of them toggles and the group has no selected button

## HTML

This markup is Morpheme's choice:

- **Group:** `mo-button-group` with `mo-button-group--connected`
- **Button:** `mo-button` with the class of its entry's `componentType`, here `mo-button--tonal` for `FilledTonalButton`
- **Name:** the `h2` is the page's own text right above the block, and names the group through `aria-labelledby`

```html
<h2 id="next-steps">Next steps</h2>
<div role="group" aria-labelledby="next-steps" class="mo-button-group mo-button-group--connected">
  <a class="mo-button mo-button--tonal" href="/get-started/">Get started</a>
  <a class="mo-button mo-button--tonal" href="/pricing/">Pricing</a>
  <a class="mo-button mo-button--tonal" href="/contact/">Contact</a>
</div>
```

## Tokens

To change the connected button group in your theme, set these tokens. They're the small size's, with values from the token set `md.comp.button-group.connected.small` and dp written as CSS `px`. Every size has the same six tokens, each size with its own values.

```css
:root {
  --mo-comp-button-group-connected-small-container-height: 40px;
  --mo-comp-button-group-connected-small-between-space: 2px;
  --mo-comp-button-group-connected-small-container-shape: var(--mo-sys-shape-corner-full);
  --mo-comp-button-group-connected-small-inner-corner-corner-size: 8px;
  --mo-comp-button-group-connected-small-pressed-inner-corner-corner-size: 4px;
  --mo-comp-button-group-connected-small-selected-inner-corner-corner-size: 50%;
}
```

## Read more

- [Data](data.md), for what the block stores. Every variant stores the same data, with its own `componentType`
- [Button group](overview.md), for where it's used, the [fields](data.md#fields) a button group reads, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/button-groups/specs) of button groups in Material 3, for the variant's measurements and token sets

## What's missing

None.

## Open questions

None.
