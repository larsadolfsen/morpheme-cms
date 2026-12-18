# Progress indicator

What a progress indicator's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** a progress indicator's name says what's in progress, like "Uploading lasagne.jpg"
- **Value:** a determinate indicator has its `value`, from 0 to its `max`, and an indeterminate one has no `value`
- **Focus:** it isn't a tab stop
- **Contrast:** the active indicator and its track differ in contrast by 3:1 or more

## Keep it when you extend it

A block or part built on the progress indicator keeps these guarantees when it follows these rules:

1. Use the native `progress` element, which has the `progressbar` role, and name what is in progress
2. Set `max` and `value` for a known value, and leave `value` out for an indeterminate one
3. Keep it out of the tab order
4. Keep contrast of 3:1 or more between the active indicator and its track

```html
<progress class="mo-progress-indicator mo-progress-indicator--linear" aria-label="Publishing" max="100" value="40"></progress>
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
