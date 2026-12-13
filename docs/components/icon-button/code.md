# Icon button

The markup, classes, and tokens of an icon button

## Example

The HTML of a standard icon button that copies a post's address:

```html
<button type="button" class="mo-icon-button mo-is-standard" aria-label="Copy link">
  <span class="mo-icon" aria-hidden="true">link</span>
</button>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-icon-button` |
| Variant classes | Standard icon button: `mo-is-standard`<br>Filled icon button: `mo-is-filled`<br>Tonal icon button: `mo-is-tonal`<br>Outlined icon button: `mo-is-outlined` |
| Tokens | `--mo-comp-icon-button-standard-*`, `--mo-comp-icon-button-filled-*`, `--mo-comp-icon-button-tonal-*`, `--mo-comp-icon-button-outlined-*` |

## Markup

An icon button is a `button` element, or an `a` element when it opens a page. Its name is in `aria-label`, because it has no visible label:

```html
<a class="mo-icon-button mo-is-standard" href="https://www.linkedin.com/sharing/share-offsite/?url=…" aria-label="Share on LinkedIn">
  <span class="mo-icon" aria-hidden="true">share</span>
</a>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/icon-buttons/specs) of icon buttons in Material 3

## What's missing

None.

## Open questions

None.
