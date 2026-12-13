# Button

The markup, classes, and tokens of a button

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-button` |
| Variant classes | Elevated button: `mo-is-elevated`<br>Filled button: `mo-is-filled`<br>Tonal button: `mo-is-tonal`<br>Outlined button: `mo-is-outlined`<br>Text button: `mo-is-text` |
| Tokens | `--mo-comp-button-elevated-*`, `--mo-comp-button-filled-*`, `--mo-comp-button-tonal-*`, `--mo-comp-button-outlined-*`, `--mo-comp-button-text-*` |

## Markup

A button with a `target` is an `a` element. A button that does something on the page, like a cookie banner's answer, is a `button` element:

```html
<a class="mo-button mo-is-filled" href="/buy/pro/">Buy Pro</a>
<button type="button" class="mo-button mo-is-outlined">No, thanks</button>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/buttons/specs) of buttons in Material 3

## What's missing

None.

## Open questions

None.
