# Themes

A theme sets the look of a site by filling Morpheme's design tokens, so a site can change its whole look without changing its content.

The site's choice of theme, in its `WebSite` row:

```json
{ "@type": "WebSite", "@id": "site", "theme": "saturn" }
```

## Pick a theme

The site's `theme` setting names its theme by its id, and you change it in the editor, without a new deploy. A new site starts with `saturn`, the base theme. See [The site and the business](../foundations/content-types.md#the-site-and-the-business).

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

## What's missing

- Where the base theme's files are. They're in the `@morphemecms/cms` package, not in a folder in `src/themes/`.

## Open questions

- Does the base theme's id become `material`, its name, instead of `saturn`?
