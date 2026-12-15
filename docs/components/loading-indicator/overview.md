# Loading indicator

A loading indicator shows that the editor is busy for a moment

- Use a loading indicator for a short wait of unknown length
- A loading indicator is not stored, and it shows the state of an action
- The editor uses it while loading a brand's colors and while a button works
- It only moves while something loads, and stops for people who ask for reduced motion

## When to use a loading indicator

1. Use a loading indicator for a wait of a few seconds when the length is not known
2. Use a [progress indicator](../progress-indicator/overview.md) when the progress can be shown as a share
3. Use a [button](../button/overview.md) that shows it is busy when one action is working
4. Use nothing when the wait is too short to notice

## Anatomy

| Part | Shown as |
| :--- | :--- |
| Indicator | A shape that moves while something loads |
| Container | An optional surface behind the indicator |
| Name | `aria-label`, which says what loads |

## Example

A loading indicator while the editor loads a site's colors:

```html
<span class="mo-loading-indicator" role="progressbar" aria-label="Loading colors"></span>
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Overview](https://m3.material.io/components/loading-indicator/overview), [Specs](https://m3.material.io/components/loading-indicator/specs), [Guidelines](https://m3.material.io/components/loading-indicator/guidelines), and [Accessibility](https://m3.material.io/components/loading-indicator/accessibility) of loading indicators in Material 3

## What's missing

None.

## Open questions

None.
