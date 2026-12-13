# Toolbar

The markup, classes, and tokens of a toolbar

## Example

The HTML of the action bar's docked toolbar:

```html
<div class="mo-toolbar mo-is-docked" role="toolbar" aria-label="Book">
  <a class="mo-button mo-is-filled" href="/book/">Book a table</a>
  <a class="mo-button mo-is-outlined" href="tel:+4512345678">Call</a>
</div>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-toolbar` |
| Variant classes | Docked toolbar: `mo-is-docked`<br>Floating toolbar: `mo-is-floating` |
| Tokens | `--mo-comp-toolbar-docked-*`, `--mo-comp-toolbar-standard-*`, `--mo-comp-toolbar-floating-*` |

## Markup

A toolbar has the `toolbar` role and a name:

```html
<div class="mo-toolbar mo-is-floating" role="toolbar" aria-label="Text">…</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/toolbars/specs) of toolbars in Material 3

## What's missing

None.

## Open questions

None.
