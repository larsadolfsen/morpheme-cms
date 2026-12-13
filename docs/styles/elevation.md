# Elevation

The elevation tokens: the levels a surface can lift above the page, with their values in the base theme

A component reads the tokens by name, so it fits every theme:

```css
.notice {
  box-shadow: var(--mo-sys-elevation-level1-shadow);
}
```

## Tokens

A theme changes a value in its `styles/global.css`. A token it doesn't set keeps the base theme's value below. A token marked "Morpheme's choice" is one of Morpheme's own.

| Token                                   | Role              | Base theme                                                                                                                                                    |
| :-------------------------------------- | :---------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `--mo-sys-elevation-level0`             | Elevation         | Missing                                                                                                                                                       |
| `--mo-sys-elevation-level0-color`       | Morpheme's choice | `var(--mo-sys-color-surface)`                                                                                                                                 |
| `--mo-sys-elevation-level0-shadow`      | Morpheme's choice | `0 0 #0000`                                                                                                                                                   |
| `--mo-sys-elevation-level1`             | Elevation         | Missing                                                                                                                                                       |
| `--mo-sys-elevation-level1-color`       | Morpheme's choice | `var(--mo-sys-color-surface-container-low, var(--mo-comp-block-surface))`                                                                                     |
| `--mo-sys-elevation-level1-rest-shadow` | Morpheme's choice | `var(--mo-sys-elevation-level0-shadow)`                                                                                                                       |
| `--mo-sys-elevation-level1-shadow`      | Morpheme's choice | `0 1px 2px color-mix(in srgb, var(--mo-sys-color-shadow) 6%, transparent), 0 4px 12px -6px color-mix(in srgb, var(--mo-sys-color-shadow) 14%, transparent)`   |
| `--mo-sys-elevation-level2`             | Elevation         | Missing                                                                                                                                                       |
| `--mo-sys-elevation-level2-color`       | Morpheme's choice | `var(--mo-sys-color-surface-container, var(--mo-comp-block-surface))`                                                                                         |
| `--mo-sys-elevation-level2-rest-shadow` | Morpheme's choice | `var(--mo-sys-elevation-level0-shadow)`                                                                                                                       |
| `--mo-sys-elevation-level2-shadow`      | Morpheme's choice | `0 1px 2px color-mix(in srgb, var(--mo-sys-color-shadow) 6%, transparent), 0 8px 20px -8px color-mix(in srgb, var(--mo-sys-color-shadow) 18%, transparent)`   |
| `--mo-sys-elevation-level3`             | Elevation         | Missing                                                                                                                                                       |
| `--mo-sys-elevation-level3-color`       | Morpheme's choice | `var(--mo-sys-color-surface-container-high, var(--mo-comp-block-surface))`                                                                                    |
| `--mo-sys-elevation-level3-rest-shadow` | Morpheme's choice | `var(--mo-sys-elevation-level0-shadow)`                                                                                                                       |
| `--mo-sys-elevation-level3-shadow`      | Morpheme's choice | `0 2px 4px color-mix(in srgb, var(--mo-sys-color-shadow) 7%, transparent), 0 12px 28px -10px color-mix(in srgb, var(--mo-sys-color-shadow) 22%, transparent)` |
| `--mo-sys-elevation-level4`             | Elevation         | Missing                                                                                                                                                       |
| `--mo-sys-elevation-level4-color`       | Morpheme's choice | `var(--mo-sys-color-surface-container-highest, var(--mo-comp-block-surface))`                                                                                 |
| `--mo-sys-elevation-level4-rest-shadow` | Morpheme's choice | `var(--mo-sys-elevation-level0-shadow)`                                                                                                                       |
| `--mo-sys-elevation-level4-shadow`      | Morpheme's choice | `0 2px 6px color-mix(in srgb, var(--mo-sys-color-shadow) 8%, transparent), 0 16px 36px -12px color-mix(in srgb, var(--mo-sys-color-shadow) 26%, transparent)` |
| `--mo-sys-elevation-level5`             | Elevation         | Missing                                                                                                                                                       |
| `--mo-sys-elevation-level5-color`       | Morpheme's choice | `var(--mo-sys-color-surface-container-highest, var(--mo-comp-block-surface))`                                                                                 |
| `--mo-sys-elevation-level5-rest-shadow` | Morpheme's choice | `var(--mo-sys-elevation-level0-shadow)`                                                                                                                       |
| `--mo-sys-elevation-level5-shadow`      | Morpheme's choice | `0 4px 8px color-mix(in srgb, var(--mo-sys-color-shadow) 9%, transparent), 0 20px 44px -12px color-mix(in srgb, var(--mo-sys-color-shadow) 30%, transparent)` |
| `--mo-sys-elevation-surface-tint-color` | Elevation         | Missing                                                                                                                                                       |

## Read more

- [Design tokens](../foundations/design-tokens.md), for how each `--mo-` token is named
- [Themes](../develop/themes.md), for how a theme changes a token
- [Elevation](https://m3.material.io/styles/elevation/overview) in Material 3, for how to use the style

## What's missing

- A value in the base theme for the 7 tokens marked Missing. The base theme gives every token a value.

## Open questions

None.

<!-- Generated by scripts/gen-styles-pages.mjs from the theme's token files. Don't edit: run npm run gen:styles-pages. -->
