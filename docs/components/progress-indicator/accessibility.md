# Progress indicator

What a progress indicator's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** a progress indicator's name says what's in progress, like "Uploading lasagne.jpg"
- **Value:** a determinate indicator has its value in `aria-valuenow`, from 0 to 100
- **Focus:** it isn't a tab stop
- **Contrast:** the active indicator and its track differ in contrast by 3:1 or more

## Keep it when you extend it

A block or part built on the progress indicator keeps these guarantees when it follows these rules:

1. Use the `progressbar` role and name what is in progress
2. Set `aria-valuenow` for a known value, from 0 to 100
3. Keep it out of the tab order
4. Keep contrast of 3:1 or more between the active indicator and its track

```html
<div class="mo-progress-indicator mo-is-linear" role="progressbar" aria-label="Publishing" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40"></div>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/progress-indicators/accessibility) of progress indicators in Material 3

## What's missing

None.

## Open questions

None.
