# Bottom sheet

The markup, classes, and tokens of a bottom sheet, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-sheet` `mo-sheet--bottom` |
| Variant classes | Standard bottom sheet: `mo-sheet--standard`<br>Modal bottom sheet: `mo-sheet--modal` |
| Tokens | `--mo-comp-sheet-bottom-*` |

## Markup

A modal bottom sheet is a `dialog` element, named by its headline. A standard one is a `region`. The drag handle is a `button`:

```html
<button type="button" class="mo-sheet__drag-handle" aria-label="Resize"></button>
```

Each variant page has the full markup and the tokens a theme fills.

## Use a bottom sheet in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

For a promotion, make a promotion block that names `StandardBottomSheet` or `ModalBottomSheet`. Morpheme shows it, and opens and closes a modal one. Your block draws the sheet. See [Promotions from an app](../../apps/promotions.md). For any other bottom sheet:

1. Render a `div` named with `aria-label` and `mo-sheet`, `mo-sheet--bottom`, `mo-sheet--standard`, or a `dialog` with `mo-sheet--modal` for a modal bottom sheet
2. Add a drag handle as a `button` with a name, and let Space or Enter change the sheet's height
3. Open a modal sheet with `showModal()`, and place a standard one after the page's content

## Use a bottom sheet in a theme

A theme changes a bottom sheet by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the bottom sheet, from the token list above
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-sheet-bottom-docked-container-color: var(--mo-sys-color-surface-container);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/bottom-sheets/specs) of bottom sheets in Material 3

## What's missing

None.

## Open questions

None.
