# Standard button group

A standard button group block, with `componentType: StandardButtonGroup`, shows each entry as a button, with a gap between the buttons

## Names and values

| Name | Value |
| :--- | :--- |
| `componentType` | `StandardButtonGroup` |
| Class | `mo-button-group mo-button-group--standard` |
| Tokens | `--mo-comp-button-group-standard-*` |

## HTML

This markup is Morpheme's choice:

- **Group:** `mo-button-group` with `mo-button-group--standard`
- **Button:** `mo-button` with the class of its entry's `componentType`, here `mo-button--tonal` for `FilledTonalButton`
- **Name:** the `h2` is the page's own text right above the block, and names the group through `aria-labelledby`

```html
<h2 id="next-steps">Next steps</h2>
<div role="group" aria-labelledby="next-steps" class="mo-button-group mo-button-group--standard">
  <a class="mo-button mo-button--tonal" href="/get-started/">Get started</a>
  <a class="mo-button mo-button--tonal" href="/pricing/">Pricing</a>
  <a class="mo-button mo-button--tonal" href="/contact/">Contact</a>
</div>
```

## Tokens

To change the standard button group in your theme, set these tokens. They're the small size's, with values from the token set `md.comp.button-group.standard.small` and dp written as CSS `px`. Every size has the same five tokens, each size with its own values.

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

- [Data](data.md), for what the block stores. Every variant stores the same data, with its own `componentType`
- [Button group](overview.md), for where it's used, the [fields](data.md#fields) a button group reads, and its [accessibility](accessibility.md)
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/button-groups/specs) of button groups in Material 3, for the variant's measurements and token sets

## What's missing

None.

## Open questions

None.
