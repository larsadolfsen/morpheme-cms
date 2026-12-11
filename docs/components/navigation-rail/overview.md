# Navigation rail

Navigation rails let people switch between UI views on mid-sized devices.

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-navigation-rail` |
| Variant classes | Collapsed navigation rail: `mo-is-collapsed`<br>Expanded navigation rail: `mo-is-expanded` |
| Tokens | `--mo-comp-nav-rail-*`, `--mo-comp-nav-rail-collapsed-*`, `--mo-comp-nav-rail-item-*`, `--mo-comp-nav-rail-expanded-*` |

## Example

The HTML of a collapsed navigation rail:

```html
<nav class="mo-navigation-rail mo-is-collapsed" aria-label="Editor">
  <button type="button" class="mo-icon-button mo-is-standard" aria-label="Open navigation" aria-expanded="false">
    <span class="mo-icon" aria-hidden="true">menu</span>
  </button>
  <a class="mo-navigation-rail__item" href="/editor/pages/" aria-current="page"><span class="mo-icon" aria-hidden="true">article</span>Pages</a>
  <a class="mo-navigation-rail__item" href="/editor/posts/"><span class="mo-icon" aria-hidden="true">edit</span>Posts</a>
</nav>
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/navigation-rail/overview):

- Use a navigation rail at the medium, expanded, large, and extra-large window sizes.
- Give it 3 to 7 destinations, and an optional FAB.
- Keep the rail in the same place on every screen.

## Variants

| Variant |
| :--- |
| [Collapsed navigation rail](collapsed.md) |
| [Expanded navigation rail](expanded.md) |

## Where Morpheme uses it

- **Editor:** A navigation rail holds the editor's main navigation on a medium screen. Its menu button expands it.

## Markup

A navigation rail is a `nav` element. Its menu button has `aria-expanded`, and each destination is a link:

```html
<a class="mo-navigation-rail__item" href="/editor/media/"><span class="mo-icon" aria-hidden="true">image</span>Media</a>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- The rail is a `navigation` landmark with a name. The open destination has `aria-current`.
- Tab or the arrow keys move between destinations, and Space or Enter opens one.
- Labels stay whole at up to twice the text size.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every destination.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/navigation-rail/overview), [Specs](https://m3.material.io/components/navigation-rail/specs), [Guidelines](https://m3.material.io/components/navigation-rail/guidelines), and [Accessibility](https://m3.material.io/components/navigation-rail/accessibility) of navigation rails in Material 3

## Notes

- The code draws it with `mo-nav-rail`, not `mo-navigation-rail` (`theme/ui/NavigationRail.tsx`).
