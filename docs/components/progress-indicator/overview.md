# Progress indicator

A progress indicator shows how far a task has come, like an upload

- Two variants: linear, circular
- Used in the editor, for publishing and uploads
- Not stored: it shows the state of a process

## Variants

| Variant |
| :--- |
| [Linear progress indicator](linear.md) |
| [Circular progress indicator](circular.md) |

Without `aria-valuenow`, a progress indicator is indeterminate: it moves without a value. For a short wait without a value, Material 3 recommends the [loading indicator](../loading-indicator/overview.md).

## Where Morpheme uses it

- **Editor:** A linear progress indicator shows a site's publishing and uploads.

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/progress-indicators/overview), [Specs](https://m3.material.io/components/progress-indicators/specs), [Guidelines](https://m3.material.io/components/progress-indicators/guidelines), and [Accessibility](https://m3.material.io/components/progress-indicators/accessibility) of progress indicators in Material 3

## What's missing

None.

## Open questions

None.
