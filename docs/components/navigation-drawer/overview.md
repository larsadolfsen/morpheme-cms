# Navigation drawer

A navigation drawer holds the editor's main navigation in a panel at the side of the screen

- Two variants: standard, modal
- Used in the editor, for the main navigation: standard on a wide screen, and modal on a narrow one
- The site shows its main menu in a [navigation rail](../navigation-rail/overview.md) instead

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-navigation-drawer` |
| Variant classes | Standard navigation drawer: `mo-is-standard`<br>Modal navigation drawer: `mo-is-modal` |
| Tokens | `--mo-comp-navigation-drawer-*` |

## Example

The HTML of the editor's navigation drawer:

```html
<nav class="mo-navigation-drawer mo-is-standard" aria-label="Editor">
  <a class="mo-navigation-drawer__item" href="/editor/pages/" aria-current="page">Pages</a>
  <a class="mo-navigation-drawer__item" href="/editor/posts/">Posts</a>
</nav>
```

## Variants

| Variant |
| :--- |
| [Standard navigation drawer](standard.md) |
| [Modal navigation drawer](modal.md) |

## Where Morpheme uses it

- **Editor:** A navigation drawer holds the editor's main navigation: standard on a wide screen, and modal on a narrow one.

## Markup

The drawer is a `nav` element with a link for each destination:

```html
<a class="mo-navigation-drawer__item" href="/editor/media/">Media</a>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- The drawer is a `navigation` landmark with a name.
- The open page's link has `aria-current="page"`.
- Tab moves through the destinations. Enter follows a link.
- In the modal drawer, the focus starts on the first destination, stays in the drawer, and goes back to the menu button when it closes.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every destination.

## Read more

- [Navigation rail](../navigation-rail/overview.md), for the site's main menu
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/navigation-drawer/overview), [Specs](https://m3.material.io/components/navigation-drawer/specs), [Guidelines](https://m3.material.io/components/navigation-drawer/guidelines), and [Accessibility](https://m3.material.io/components/navigation-drawer/accessibility) of navigation drawers in Material 3

## What's missing

None.

## Open questions

None.
