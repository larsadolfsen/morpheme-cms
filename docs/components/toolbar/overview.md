# Toolbar

A toolbar shows the actions that matter on the current page, in one of two variants: docked or floating.

The HTML of the action bar's docked toolbar:

```html
<div class="mo-toolbar mo-is-docked" role="toolbar" aria-label="Book">
  <a class="mo-button" href="/book/">Book a table</a>
  <a class="mo-button mo-is-outlined" href="tel:+4512345678">Call</a>
</div>
```

## Variants

| Variant |
| :--- |
| [Docked toolbar](docked.md) |
| [Floating toolbar](floating.md) |

Each variant comes in standard or vibrant colors. Vibrant is the token file `docs/m3-tokens/md.comp.toolbar.vibrant.json`.

## Where Morpheme uses it

- On the site: the buttons of the action bar, a docked toolbar in a [standard bottom sheet](../bottom-sheet/standard.md)
- In the editor: the actions on an image in the media library and on the preview screen

## Markup

A toolbar has the `toolbar` role and a name:

```html
<div class="mo-toolbar mo-is-floating" role="toolbar" aria-label="Text">…</div>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A toolbar has the `toolbar` role and a name
- Tab or the arrow keys move between its controls, and Space or Enter activates one
- A theme must keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every control in a toolbar

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/toolbars/overview), [Specs](https://m3.material.io/components/toolbars/specs), [Guidelines](https://m3.material.io/components/toolbars/guidelines), and [Accessibility](https://m3.material.io/components/toolbars/accessibility) of toolbars in Material 3
