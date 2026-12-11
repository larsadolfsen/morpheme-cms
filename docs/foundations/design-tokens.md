# Design tokens

Morpheme's design tokens are CSS custom properties named `--mo-` followed by Material 3's role names, and every theme fills the same names.

```css
:root {
  --mo-color-primary: #6750a4;
  --mo-color-on-primary: #ffffff;
  --mo-shape-corner-medium: 12px;
}
```

## Names

A token is `--mo-` followed by Material 3's role name:

| Material 3 token | CSS custom property |
| :--- | :--- |
| `md.sys.color.primary` | `--mo-color-primary` |
| `md.sys.typescale.body-large.size` | `--mo-typescale-body-large-size` |
| `md.sys.shape.corner.medium` | `--mo-shape-corner-medium` |
| `md.sys.elevation.level2` | `--mo-elevation-level2` |
| `md.comp.button.container.color` | `--mo-button-container-color` |

Components read only these tokens, so any theme works with every component and every app. The Styles pages, `docs/styles/`, list every token with its role and its value in the base theme.

## Read more

- [Design tokens](https://m3.material.io/foundations/design-tokens/overview) in Material Design 3: what a token is and how Material names its reference, system and component tokens.
- [Themes](../develop/themes.md): how a theme fills the tokens.
- [Apps](../develop/apps.md): how an app reads only the tokens.
