# Toolbar

Toolbars display frequently used actions relevant to the current page.

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-toolbar` |
| Variant classes | Docked toolbar: `mo-is-docked`<br>Floating toolbar: `mo-is-floating` |
| Tokens | `--mo-comp-toolbar-docked-*`, `--mo-comp-toolbar-standard-*`, `--mo-comp-toolbar-floating-*` |

## Example

The HTML of the action bar's docked toolbar:

```html
<div class="mo-toolbar mo-is-docked" role="toolbar" aria-label="Book">
  <a class="mo-button" href="/book/">Book a table</a>
  <a class="mo-button mo-is-outlined" href="tel:+4512345678">Call</a>
</div>
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/toolbars/overview):

- Use the vibrant colors for more emphasis.
- A toolbar can hold buttons, icon buttons, text fields, and other controls.
- Don't show a toolbar at the same time as a navigation bar.

## Variants

| Variant |
| :--- |
| [Docked toolbar](docked.md) |
| [Floating toolbar](floating.md) |

Each variant comes in standard or vibrant colors. Vibrant is the token file `docs/m3-tokens/md.comp.toolbar.vibrant.json`.

## Where Morpheme uses it

- **Site:** A docked toolbar holds the buttons of the action bar, in a [standard bottom sheet](../bottom-sheet/standard.md).
- **Editor:** Toolbars hold the actions on an image in the media library and on the preview screen.

## Markup

A toolbar has the `toolbar` role and a name:

```html
<div class="mo-toolbar mo-is-floating" role="toolbar" aria-label="Text">…</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A toolbar has the `toolbar` role and a name.
- Tab or the arrow keys move between its controls, and Space or Enter activates one.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every control in a toolbar.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/toolbars/overview), [Specs](https://m3.material.io/components/toolbars/specs), [Guidelines](https://m3.material.io/components/toolbars/guidelines), and [Accessibility](https://m3.material.io/components/toolbars/accessibility) of toolbars in Material 3
