# Time picker

The markup, classes, and tokens of a time picker, and how to use and extend them in an app or a theme

## Example

The HTML of an input time picker:

```html
<div class="mo-time-input" role="group" aria-label="Publish at">
  <input inputmode="numeric" aria-label="Hour" value="09">
  <input inputmode="numeric" aria-label="Minute" value="30">
</div>
```

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | Dial time picker: `mo-time-picker`<br>Input time picker: `mo-time-input`<br>Scroll time picker: `mo-time-picker` |
| Variant classes | Scroll time picker: `mo-time-picker--scroll` |
| Tokens | `--mo-comp-scroll-field-*`, `--mo-comp-time-input-*`, `--mo-comp-time-picker-*` |

## Markup

A time picker is a `group` named by what it sets. Each field has its own name, and a 12-hour picker has AM and PM as a radio group:

```html
<div role="radiogroup" aria-label="AM or PM">
  <button type="button" role="radio" aria-checked="true">AM</button>
  <button type="button" role="radio" aria-checked="false">PM</button>
</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Use a time picker in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Render a `div` with `mo-time-input`, `role="group"`, and a name for an input time picker
2. Give the hour, the minute, and AM or PM their own inputs, each with a name
3. Use `mo-time-picker` for a dial, and `mo-time-picker` with `mo-time-picker--scroll` for a scroll time picker
4. Give the dial its value in `aria-valuetext`

## Use a time picker in a theme

A theme changes a time picker by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the time picker, from the token list above
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-time-picker-container-color: var(--mo-sys-color-surface-container-highest);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/time-pickers/specs) of time pickers in Material 3

## What's missing

None.

## Open questions

None.
