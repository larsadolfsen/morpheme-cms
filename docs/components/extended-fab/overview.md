# Extended FAB

An extended FAB is a floating button with an icon and a label, like an app's booking button

- Three sizes: small, medium, large
- On the site: an app's booking button, shown at the bottom of the screen
- While the page scrolls down, only its icon shows

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-extended-fab` |
| Variant classes | Small extended FAB: `mo-is-small`<br>Medium extended FAB: `mo-is-medium`<br>Large extended FAB: `mo-is-large` |
| Tokens | `--mo-comp-extended-fab-small-*`, `--mo-comp-extended-fab-primary-container-*`, `--mo-comp-extended-fab-medium-*`, `--mo-comp-extended-fab-large-*` |

## Example

The HTML of the booking button, a small extended FAB:

```html
<a class="mo-extended-fab mo-is-small mo-is-primary-container" href="/book/">
  <span class="mo-icon" aria-hidden="true">calendar_month</span>
  <span class="mo-extended-fab__label">Book an appointment</span>
</a>
```

## Variants

| Variant |
| :--- |
| [Small extended FAB](small.md) |
| [Medium extended FAB](medium.md) |
| [Large extended FAB](large.md) |

Each size takes one of six color sets, like the [FAB](../fab/overview.md).

## Where Morpheme uses it

- **Site:** A booking app shows "Book an appointment" as a small extended FAB at the bottom of the screen. While the page scrolls down, it shows only its icon.
- **Editor:** The parts gallery shows every size.

## Markup

An extended FAB is an `a` element when it opens a page, and a `button` element when it opens something on the page, like a booking sheet. Its label is its name:

```html
<button type="button" class="mo-extended-fab mo-is-small mo-is-primary-container" data-open="booking">
  <span class="mo-icon" aria-hidden="true">calendar_month</span>
  <span class="mo-extended-fab__label">Book an appointment</span>
</button>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- The icon and the label are one tab stop, named by the label. It needs no tooltip.
- While it shows only its icon, it keeps its name, so a screen reader still reads the label.
- It comes after the page's content and before the footer in the source, so the keyboard reaches it after the content.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every extended FAB.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/extended-fab/overview), [Specs](https://m3.material.io/components/extended-fab/specs), [Guidelines](https://m3.material.io/components/extended-fab/guidelines), and [Accessibility](https://m3.material.io/components/extended-fab/accessibility) of extended FABs in Material 3

## What's missing

None.

## Open questions

- Where is an app's booking button stored, and is it a global?
