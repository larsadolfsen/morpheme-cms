# Date picker

The markup, classes, and tokens of a date picker, and how to use and extend them in an app or a theme

## Example

The HTML of a docked date picker for when a post is published:

```html
<div class="mo-date-picker mo-date-picker--docked">
  <label class="mo-outlined-text-field">
    <span class="mo-outlined-text-field__label">Publish on</span>
    <input class="mo-outlined-text-field__input" inputmode="numeric" value="12/24/2026" aria-describedby="date-format">
  </label>
  <p id="date-format" class="mo-outlined-text-field__supporting">MM/DD/YYYY</p>
</div>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | Date picker: `mo-date-picker`<br>Modal date input: `mo-date-input` |
| Variant classes | Docked date picker: `mo-date-picker--docked`<br>Modal date picker and modal date input: `mo-date-picker--modal` |
| Tokens | `--mo-comp-date-picker-docked-*`, `--mo-comp-date-picker-modal-*`, `--mo-comp-date-input-modal-*` |

## Markup

Every date picker has a text field, so a date can always be typed. The calendar is a `grid`, and each day a `gridcell` with its full date as its name:

```html
<button type="button" role="gridcell" aria-selected="true" aria-label="Thursday, December 24, 2026">24</button>
```

Each variant page has the full markup and the tokens a theme fills.

## Use a date picker in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../develop/apps.md#what-an-app-adds).

1. Render a `div` with `mo-date-picker` and `mo-date-picker--docked` or `mo-date-picker--modal`
2. Put a [text field](../text-field/code.md) in it, so a date can always be typed
3. Store the chosen date as ISO 8601, like `2026-12-01`
4. Open the modal variants over the page with `showModal()`, or `command="show-modal"` and `commandfor` on the button, with `overscroll-behavior: contain` on the dialog and its `::backdrop`

## Use a date picker in a theme

A theme changes a date picker by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the date picker, from the variant pages
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-date-picker-docked-container-color: var(--mo-sys-color-surface-container-highest);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/date-pickers/specs) of date pickers in Material 3

## What's missing

None.

## Open questions

None.
