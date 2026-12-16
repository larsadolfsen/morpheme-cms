# Loading indicator

What a loading indicator's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Role and name:** a loading indicator is a native `progress` element with no `value`, which has the `progressbar` role, and a name that says what loads, like "Loading colors"
- **Focus:** it isn't a tab stop
- **Motion:** it only moves while something loads, and stops for people who ask for reduced motion

## Keep it when you extend it

A block or part built on the loading indicator keeps these guarantees when it follows these rules:

1. Use a `progress` element with no `value`, and name what loads
2. Keep it out of the tab order
3. Stop the motion for people who ask for reduced motion
4. Remove it when the wait is over

```html
<progress class="mo-loading-indicator" aria-label="Loading colors"></progress>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/loading-indicator/accessibility) of loading indicators in Material 3

## What's missing

None.

## Open questions

None.
