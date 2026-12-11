# Progress indicator

Progress indicators show the status of a process in real time.

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-progress-indicator` |
| Variant classes | Linear progress indicator: `mo-is-linear`<br>Circular progress indicator: `mo-is-circular` |
| Tokens | `--mo-comp-progress-indicator-*`, `--mo-comp-progress-indicator-linear-*`, `--mo-comp-progress-indicator-circular-*` |

## Example

The HTML of a linear progress indicator while a site builds:

```html
<div class="mo-progress-indicator mo-is-linear" role="progressbar" aria-label="Publishing" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40"></div>
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/progress-indicators/overview):

- Use the same variant for every instance of a process, like loading.
- Progress indicators catch the eye through motion.

## Variants

| Variant |
| :--- |
| [Linear progress indicator](linear.md) |
| [Circular progress indicator](circular.md) |

Without `aria-valuenow`, a progress indicator is indeterminate: it moves without a value. For a short wait without a value, Material 3 recommends the [loading indicator](../loading-indicator/overview.md).

## Where Morpheme uses it

- **Editor:** A linear progress indicator shows a site's publishing and uploads.

## Markup

A progress indicator has the `progressbar` role, a name that says what's in progress, and its value in `aria-valuenow`:

```html
<div class="mo-progress-indicator mo-is-linear" role="progressbar" aria-label="Publishing"></div>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A progress indicator's name says what's in progress, like "Uploading lasagne.jpg".
- A determinate indicator has its value in `aria-valuenow`, from 0 to 100.
- It isn't a tab stop.
- Its active indicator keeps at least 3:1 contrast with its track.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/progress-indicators/overview), [Specs](https://m3.material.io/components/progress-indicators/specs), [Guidelines](https://m3.material.io/components/progress-indicators/guidelines), and [Accessibility](https://m3.material.io/components/progress-indicators/accessibility) of progress indicators in Material 3

## Notes

- The code draws them with `mo-linear-progress-indicator` and `mo-circular-progress-indicator` (`theme/ui/ProgressIndicator.tsx`).
