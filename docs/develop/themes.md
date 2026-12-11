# Themes

A theme sets the look of a site by filling Morpheme's design tokens, so a site can change its whole look without changing its content.

The site's choice of theme, in `src/data/theme.json`:

```json
{ "theme": "saturn" }
```

## Pick a theme

`src/data/theme.json` names the site's theme by its id. The starter names `saturn`, the base theme.

The base theme ships with Morpheme. Its id is `saturn`, and the editor and its `theme.json` call it Material. Every other theme builds on it.

## Make a theme

A theme is a folder, `src/themes/<id>/`, and the folder's name is the theme's id. It needs two files:

| File | Holds |
| :--- | :--- |
| `theme.json` | The theme's `name`, `version`, `author`, and `icon` |
| `styles/global.css` | The [design tokens](../foundations/design-tokens.md) the theme changes |

The tokens a theme changes, in its `styles/global.css`:

```css
:root {
  --mo-sys-color-primary: #006a6a;
  --mo-sys-shape-corner-large: 24px;
}
```

A token is Material 3's token name with only the prefix changed: `md.sys.color.primary` is `--mo-sys-color-primary`, and `md.comp.elevated-card.container.color` is `--mo-comp-elevated-card-container-color`. A token the theme leaves out keeps the base theme's value, and so does every other file the theme doesn't have.

## Accessibility rating

The base theme meets WCAG 2.2 AA. Every other theme gets an accessibility rating, shown on its theme page. `morpheme accessibility` measures a theme and writes the result to its `accessibility.json`. See [Accessibility](../foundations/accessibility.md).

## The editor's theme

The editor uses the site's theme. Each person can choose another theme for the editor, for themselves only.

## Read more

- [Design tokens](../foundations/design-tokens.md): the names a theme fills.
- [Accessibility](../foundations/accessibility.md): what the base theme guarantees and what a theme's rating says.
- [CLI](cli.md): the `morpheme accessibility` command.
- [Editor](editor.md): where each person can choose a theme for the editor.

## Notes

- The base theme's id is `saturn` in the code (`STANDARD_THEME` in `site/theme.mjs`, `starter/src/data/theme.json`), and its name is Material (`theme/theme.json`). [Accessibility](../foundations/accessibility.md) calls it `material`, which isn't an id a site can name.
- The base theme's files are the package's `theme/` folder, not a folder in `src/themes/` (`themeFolder` in `site/theme.mjs`).
- Today each person picks only light, dark or automatic colors for the editor, not another theme (`src/theme.ts`).
