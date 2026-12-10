# Themes

A theme sets the look of a site by filling Morpheme's design tokens, which are CSS custom properties named after Material 3's roles.

```css
:root {
  --mo-color-primary: #6750a4;
  --mo-color-on-primary: #ffffff;
  --mo-typescale-body-large-font: "Roboto Flex", sans-serif;
  --mo-shape-corner-medium: 12px;
}
```

## Tokens

A token is `--mo-` followed by Material 3's role name:

| Material 3 token | CSS custom property |
| :--- | :--- |
| `md.sys.color.primary` | `--mo-color-primary` |
| `md.sys.typescale.body-large.size` | `--mo-typescale-body-large-size` |
| `md.sys.shape.corner.medium` | `--mo-shape-corner-medium` |
| `md.sys.elevation.level2` | `--mo-elevation-level2` |
| `md.comp.button.container.color` | `--mo-button-container-color` |

Every theme fills the same names, whether it looks like Material, Bootstrap or glass. Components read only these tokens, so any theme works with every component and every app.

## Pick a theme

`src/data/theme.json` names the site's theme:

```json
{ "theme": "material" }
```

The base theme, `material`, ships with Morpheme. Another theme fills the tokens it changes. A token it leaves out keeps the base theme's value.

## Accessibility rating

The base theme meets WCAG 2.2 AA. Every other theme gets an accessibility rating, shown on its theme page. See [Accessibility](accessibility.md).

## The editor's theme

The editor uses the site's theme. Each person can choose another theme for the editor, for themselves only.
