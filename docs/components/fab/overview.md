# FAB

Floating action buttons (FABs) help people take primary actions.

## Names and values

The site stores no data for it. Only its names in the markup and the theme are fixed.

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-fab` |
| Variant classes | FAB: none, the default<br>Medium FAB: `mo-is-medium`<br>Large FAB: `mo-is-large` |
| Tokens | `--mo-comp-fab-*`, `--mo-comp-fab-primary-container-*`, `--mo-comp-fab-medium-*`, `--mo-comp-fab-large-*` |

## Example

The HTML of a FAB that makes a new page:

```html
<button type="button" class="mo-fab mo-is-primary-container" aria-label="New page">
  <span class="mo-icon" aria-hidden="true">add</span>
</button>
```

## Usage

Material 3 gives this guidance in its [Overview](https://m3.material.io/components/floating-action-button/overview):

- Use a FAB for the most common or important action on a screen.
- Make sure the icon in a FAB is clear and understandable.
- A FAB stays on the screen while the content scrolls.

## Variants

| Variant |
| :--- |
| [FAB](fab.md) |
| [Medium FAB](medium.md) |
| [Large FAB](large.md) |

Each size takes one of six color sets: primary, secondary, tertiary, or their containers. The tonal primary container is the default.

## Where Morpheme uses it

- **Editor:** A FAB opens the [FAB menu](../fab-menu/overview.md) on a list screen, to make a new page, post, or entry.
- **Site:** The site uses the [extended FAB](../extended-fab/overview.md) instead, because its action needs a label.

## Markup

A FAB is a `button` element, or an `a` element when it opens a page, with its name in `aria-label`:

```html
<a class="mo-fab mo-is-primary-container" href="/editor/new/" aria-label="New page">
  <span class="mo-icon" aria-hidden="true">add</span>
</a>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A FAB's name describes its action, like "New page".
- On the web, a FAB shows its name in a [plain tooltip](../tooltip/plain.md) on hover and on focus.
- A FAB is one tab stop. Space or Enter activates it. It comes after the screen's content in the source, so the keyboard reaches it after the content.
- If you make a theme, keep the base theme's WCAG 2.2 AA contrast and a visible focus indicator on every FAB.

## Deviations from Material 3

None.

## Read more

- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/floating-action-button/overview), [Specs](https://m3.material.io/components/floating-action-button/specs), [Guidelines](https://m3.material.io/components/floating-action-button/guidelines), and [Accessibility](https://m3.material.io/components/floating-action-button/accessibility) of FABs in Material 3

## Notes

- The code's colors and sizes are `fabKinds` and `fabSizes` in `theme/ui/Fab.tsx`.
