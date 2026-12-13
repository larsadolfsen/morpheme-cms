# Toolbar

A toolbar holds the actions for what's on screen, like the buttons along the bottom of a phone's screen

- Two variants: docked, floating
- On the site: a docked toolbar along the bottom of a phone's screen, stored as the `toolbar` global
- In the editor: actions on an image and on the preview screen

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Docked toolbar](docked.md) | `DockedToolbar` |
| [Floating toolbar](floating.md) | `FloatingToolbar` |

Each variant comes in standard or vibrant colors. Vibrant is the token file `md.comp.toolbar.vibrant`.

## Where Morpheme uses it

- **Site:** A docked toolbar runs along the bottom of a phone's screen with the site's actions, like booking or calling. It's the `toolbar` global, so it's the same on every page, as Material 3 advises for a docked toolbar. Material 3 no longer recommends the bottom app bar, so Morpheme has none.
- **Editor:** Toolbars hold the actions on an image in the media library and on the preview screen.

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/toolbars/overview), [Specs](https://m3.material.io/components/toolbars/specs), [Guidelines](https://m3.material.io/components/toolbars/guidelines), and [Accessibility](https://m3.material.io/components/toolbars/accessibility) of toolbars in Material 3

## What's missing

None.

## Open questions

None.
