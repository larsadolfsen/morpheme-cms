# FAB

The markup, classes, and tokens of a FAB

## Example

The HTML of a FAB that makes a new page:

```html
<button type="button" class="mo-fab mo-is-primary-container" aria-label="New page">
  <span class="mo-icon" aria-hidden="true">add</span>
</button>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-fab` |
| Variant classes | FAB: none, the default<br>Medium FAB: `mo-is-medium`<br>Large FAB: `mo-is-large` |
| Tokens | `--mo-comp-fab-*`, `--mo-comp-fab-primary-container-*`, `--mo-comp-fab-medium-*`, `--mo-comp-fab-large-*` |

## Markup

A FAB is a `button` element, or an `a` element when it opens a page, with its name in `aria-label`:

```html
<a class="mo-fab mo-is-primary-container" href="/editor/new/" aria-label="New page">
  <span class="mo-icon" aria-hidden="true">add</span>
</a>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/floating-action-button/specs) of FABs in Material 3

## What's missing

None.

## Open questions

None.
