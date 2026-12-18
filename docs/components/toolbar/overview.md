# Toolbar

A toolbar holds the actions for what's on screen, like the actions on an image

- Use a toolbar for the actions of what's on screen, like the actions on an image
- Two variants: docked, floating
- The site stores no data for it: an app or a block draws it

## Variants

| Variant |
| :--- |
| [Docked toolbar](docked.md) |
| [Floating toolbar](floating.md) |

Each variant comes in standard or vibrant colors. Vibrant is the token file `md.comp.toolbar.vibrant`.

## Where it's used

- **Site:** No part of the CMS shows a toolbar by itself. It's for developers: an app or a block uses it for a page's own actions, as Material 3 advises. Buttons along the bottom of a phone's screen are a promotion in a [standard bottom sheet](../bottom-sheet/standard.md).
- **Editor:** Toolbars hold the actions on an image in the media library and on the preview screen.

## When to use a toolbar

1. Use a toolbar for actions that act on what's on screen
2. Use an [app bar](../app-bar/overview.md) for the header of a page
3. Use a [button group](../button-group/overview.md) to choose between options
4. Use a docked toolbar along the bottom edge, and a floating toolbar over the content

## Anatomy

| Part | Shown as |
| :--- | :--- |
| Container | A surface that holds the controls |
| Controls | [Buttons](../button/overview.md) and [icon buttons](../icon-button/overview.md) |

## Example

A docked toolbar:

```html
<div class="mo-toolbar mo-toolbar--docked" role="toolbar" aria-label="Book">
  <a class="mo-button mo-button--filled" href="/book/">Book a table</a>
  <a class="mo-button mo-button--outlined" href="tel:+4512345678">Call</a>
</div>
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/toolbars/overview), [Specs](https://m3.material.io/components/toolbars/specs), [Guidelines](https://m3.material.io/components/toolbars/guidelines), and [Accessibility](https://m3.material.io/components/toolbars/accessibility) of toolbars in Material 3

## What's missing

None.

## Open questions

None.
