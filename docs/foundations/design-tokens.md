# Design tokens

Morpheme's design tokens are CSS custom properties with Material 3's token names, `md.` changed to `--mo-`, and every theme fills the same names

```css
:root {
  --mo-sys-color-primary: #6750a4;
  --mo-sys-color-on-primary: #ffffff;
  --mo-sys-shape-corner-medium: 12px;
}
```

- Each token keeps its Material 3 name, with a new prefix
- System tokens start with `--mo-sys-`, and component tokens with `--mo-comp-`
- Every theme fills the same tokens, so any theme works with every component

## Names

To get a token's CSS name, take its Material 3 name, change the prefix from `md.` to `--mo-`, and change each dot to a hyphen:

| Material 3 token | CSS custom property |
| :--- | :--- |
| `md.sys.color.primary` | `--mo-sys-color-primary` |
| `md.sys.typescale.body-large.size` | `--mo-sys-typescale-body-large-size` |
| `md.sys.shape.corner.medium` | `--mo-sys-shape-corner-medium` |
| `md.sys.elevation.level2` | `--mo-sys-elevation-level2` |
| `md.comp.elevated-card.container.color` | `--mo-comp-elevated-card-container-color` |
| `md.comp.button.filled.container.color` | `--mo-comp-button-filled-container-color` |

Components read only these tokens, so any theme works with every component and every app. The base theme gives a value to every token that it or anything in it reads, so no component reads a token without one. The Styles pages list every token with its role and its value in the base theme: [Color](../styles/color.md), [Elevation](../styles/elevation.md), [Motion](../styles/motion.md), [Shape](../styles/shape.md), [Spacing](../styles/spacing.md), and [Typography](../styles/typography.md).

## Read more

- [Themes](../develop/themes.md), for how a theme fills the tokens
- [Apps](../develop/apps.md), for how an app reads only the tokens
- [Design tokens](https://m3.material.io/foundations/design-tokens/overview) in Material 3, for what a token is and how Material names its reference, system, and component tokens

## What's missing

- An Icons page in `docs/styles/`. Material 3 has no icon tokens, so it isn't generated with the others.

## Open questions

None.
