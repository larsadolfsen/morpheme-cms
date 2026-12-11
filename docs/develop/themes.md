# Themes

A theme sets the look of a site by filling Morpheme's design tokens, so a site can change its whole look without changing its content.

```json
{ "theme": "saturn" }
```

## Pick a theme

`src/data/theme.json` names the site's theme, and the starter names `saturn`. That theme ships with Morpheme, is called Material, and draws the site in Material 3.

## Make a theme

A theme fills the [design tokens](../foundations/design-tokens.md) it changes. A token it leaves out keeps the base theme's value.

## Accessibility rating

The base theme meets WCAG 2.2 AA. Every other theme gets an accessibility rating, shown on its theme page. See [Accessibility](../foundations/accessibility.md).

## The editor's theme

The editor uses the site's theme. Each person can choose another theme for the editor, for themselves only.

## Read more

- [Design tokens](../foundations/design-tokens.md): the names a theme fills.
- [Accessibility](../foundations/accessibility.md): what the base theme guarantees and what a theme's rating says.
- [Editor](editor.md): where each person can choose a theme for the editor.
