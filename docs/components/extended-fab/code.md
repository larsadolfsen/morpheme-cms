# Extended FAB

The markup, classes, and tokens of a Extended FAB

## Example

The HTML of the booking button, a small extended FAB:

```html
<a class="mo-extended-fab mo-is-small mo-is-primary-container" href="/book/">
  <span class="mo-icon" aria-hidden="true">calendar_month</span>
  <span class="mo-extended-fab__label">Book an appointment</span>
</a>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-extended-fab` |
| Variant classes | Small extended FAB: `mo-is-small`<br>Medium extended FAB: `mo-is-medium`<br>Large extended FAB: `mo-is-large` |
| Tokens | `--mo-comp-extended-fab-small-*`, `--mo-comp-extended-fab-primary-container-*`, `--mo-comp-extended-fab-medium-*`, `--mo-comp-extended-fab-large-*` |

## Markup

An extended FAB is an `a` element when it opens a page, and a `button` element when it opens something on the page, like a booking sheet. Its label is its name:

```html
<button type="button" class="mo-extended-fab mo-is-small mo-is-primary-container" data-open="booking">
  <span class="mo-icon" aria-hidden="true">calendar_month</span>
  <span class="mo-extended-fab__label">Book an appointment</span>
</button>
```

Each variant page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/extended-fab/specs) of Extended FABs in Material 3

## What's missing

None.

## Open questions

None.
