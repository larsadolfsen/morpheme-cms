# Time picker

A time picker lets people choose an hour and a minute, in one of three variants: scroll, input, or dial.

The HTML of an input time picker:

```html
<div class="mo-time-picker mo-is-input" role="group" aria-label="Publish at">
  <input inputmode="numeric" aria-label="Hour" value="09">
  <input inputmode="numeric" aria-label="Minute" value="30">
</div>
```

## Variants

| Variant |
| :--- |
| [Scroll time picker](scroll.md) |
| [Input time picker](input.md) |
| [Dial time picker](dial.md) |

## Where Morpheme uses it

- In the editor: only the parts gallery, under Parts › UI components. No field of the editor uses it yet
- The site stores nothing for it. It's part of the editor's screens and the theme's parts, not of the content

## Markup

A time picker is a `group` named by what it sets. Each field has its own name, and a 12-hour picker has AM and PM as a radio group:

```html
<div role="radiogroup" aria-label="AM or PM">
  <button type="button" role="radio" aria-checked="true">AM</button>
  <button type="button" role="radio" aria-checked="false">PM</button>
</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- Tab and Shift+Tab move through the hour, the minute, and AM or PM
- The up and down arrow keys change the value in a scroll field, and Space or Enter chooses it
- The dial reads its value with the hour out of 12 or 24, in `aria-valuetext`
- A theme must keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every field in a time picker

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/time-pickers/overview), [Specs](https://m3.material.io/components/time-pickers/specs), [Guidelines](https://m3.material.io/components/time-pickers/guidelines), and [Accessibility](https://m3.material.io/components/time-pickers/accessibility) of time pickers in Material 3

## Notes

- The code also places the time picker inline or horizontal, with `mo-is-inline` and `mo-is-horizontal` (`theme/ui/TimePickerContainer.tsx`)
