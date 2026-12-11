# Design tokens

Morpheme's design tokens are CSS custom properties with Material 3's token names, `md.` changed to `--mo-`, and every theme fills the same names.

```css
:root {
  --mo-sys-color-primary: #6750a4;
  --mo-sys-color-on-primary: #ffffff;
  --mo-sys-shape-corner-medium: 12px;
}
```

## Names

A token keeps its Material 3 name. Only the prefix changes, from `md.` to `--mo-`, and each dot becomes a hyphen. System tokens start with `--mo-sys-`, and component tokens with `--mo-comp-`:

| Material 3 token | CSS custom property |
| :--- | :--- |
| `md.sys.color.primary` | `--mo-sys-color-primary` |
| `md.sys.typescale.body-large.size` | `--mo-sys-typescale-body-large-size` |
| `md.sys.shape.corner.medium` | `--mo-sys-shape-corner-medium` |
| `md.sys.elevation.level2` | `--mo-sys-elevation-level2` |
| `md.comp.elevated-card.container.color` | `--mo-comp-elevated-card-container-color` |
| `md.comp.button.filled.container.color` | `--mo-comp-button-filled-container-color` |

Components read only these tokens, so any theme works with every component and every app. The Styles pages, `docs/styles/`, list every token with its role and its value in the base theme.

## Read more

- [Themes](../develop/themes.md): how a theme fills the tokens.
- [Apps](../develop/apps.md): how an app reads only the tokens.
- [Design tokens](https://m3.material.io/foundations/design-tokens/overview) in Material Design 3: what a token is and how Material names its reference, system and component tokens.

## Notes

- The system tokens in the code already have these names, like `--mo-sys-color-primary` (`theme/styles/tokens/material/sys.css`).
- Many component tokens in the code have names of their own, not Material 3's. For example, the elevated card's container color is `--mo-comp-card-elevated-surface`, not `--mo-comp-elevated-card-container-color` (`theme/styles/ui/card.css`), and the code also has tokens Material 3 doesn't, like `--mo-comp-block-accent` (`theme/styles/tokens/base/sys.css`).
- The Styles pages in `docs/styles/` don't exist yet.
