# Button group

The markup, classes, and tokens of a button group

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-button-group`, with `mo-button` on each button |
| Variant classes | Standard button group: `mo-is-standard`<br>Connected button group: `mo-is-connected` |
| Tokens | `--mo-comp-button-group-standard-*`, `--mo-comp-button-group-connected-*` |

## Markup

The group is a `div` with the `group` role, named by the heading right above the block. Each button is an `a`:

```html
<h2 id="next-steps">Next steps</h2>
<div role="group" aria-labelledby="next-steps" class="mo-button-group mo-is-standard">
  <a class="mo-button mo-is-tonal" href="/get-started/">Get started</a>
  <a class="mo-button mo-is-tonal" href="/pricing/">Pricing</a>
</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/button-groups/specs) of button groups in Material 3

## What's missing

None.

## Open questions

None.
