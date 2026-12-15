# Progress indicator

A progress indicator shows how far a task has come, like an upload

- Use a progress indicator to show how far a task has come
- Two variants: linear, circular
- A progress indicator is not stored, and it shows the state of a process
- Without `aria-valuenow`, it is indeterminate and moves without a value

## Variants

There are two progress indicator variants. Each reads the same value, so the variant you use depends on the space.

| Variant |
| :--- |
| [Linear progress indicator](linear.md) |
| [Circular progress indicator](circular.md) |

## When to use a progress indicator

1. Use a progress indicator for a task with a known share done, such as an upload
2. Use a [loading indicator](../loading-indicator/overview.md) for a short wait without a value
3. Use a linear indicator for a task that takes a bar of space, and a circular one for a small space
4. Use text when the progress is a step, such as step 2 of 4

## Anatomy

| Part | Shown as |
| :--- | :--- |
| Track | The full length of the task |
| Active indicator | The part that is done |
| Name | `aria-label`, which says what is in progress |

## Example

A linear progress indicator while a site builds:

```html
<div class="mo-progress-indicator mo-is-linear" role="progressbar" aria-label="Publishing" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40"></div>
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Overview](https://m3.material.io/components/progress-indicators/overview), [Specs](https://m3.material.io/components/progress-indicators/specs), [Guidelines](https://m3.material.io/components/progress-indicators/guidelines), and [Accessibility](https://m3.material.io/components/progress-indicators/accessibility) of progress indicators in Material 3

## What's missing

None.

## Open questions

None.
