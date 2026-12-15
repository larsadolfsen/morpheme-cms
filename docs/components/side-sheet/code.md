# Side sheet

The markup, classes, and tokens of a side sheet, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-sheet` `mo-is-side` |
| Variant classes | Standard side sheet: `mo-is-standard`<br>Modal side sheet: `mo-is-modal` |
| Tokens | `--mo-comp-sheet-side-*` |

## Markup

A standard side sheet is an `aside` element, so it's a `complementary` landmark. A modal side sheet is a `dialog`:

```html
<aside class="mo-sheet mo-is-side mo-is-standard" aria-labelledby="side-heading">…</aside>
```

Each variant page has the full markup and the tokens a theme fills.

## Use a side sheet in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../develop/apps.md#what-an-app-adds).

1. Read the `sidebar` global and the blocks in `hasPart`, in order. See [Data](data.md)
2. Render an `aside` with `mo-sheet`, `mo-is-side`, and `mo-is-standard`, named by its heading with `aria-labelledby`
3. Put a divider, `hr` with `mo-divider`, between two blocks
4. Use a `dialog` with `mo-is-modal` for a modal side sheet, and open it with `showModal()`
5. Place the sheet beside the text on a wide screen, and after the text on a narrow one

## Use a side sheet in a theme

A theme changes a side sheet by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the side sheet, from the token list above
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-sheet-side-docked-container-color: var(--mo-sys-color-surface-container-low);
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Specs](https://m3.material.io/components/side-sheets/specs) of side sheets in Material 3

## What's missing

None.

## Open questions

None.
