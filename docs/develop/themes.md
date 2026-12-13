# Themes

A theme sets the look of a site by filling Morpheme's design tokens, so a site can change its whole look without changing its content

The site's choice of theme, in its `WebSite` row:

```json
{ "@type": "WebSite", "@id": "site", "theme": "saturn" }
```

## Pick a theme

The site's `theme` setting names its theme by id. You change it in the editor, with no new deploy. A new site starts with `saturn`, the base theme. See [The site and the business](../foundations/content-types.md#the-site-and-the-business).

- **Base theme:** ships with Morpheme, and every other theme builds on it
- **Its id:** `saturn`, though the editor and its `theme.json` call it Material
- **Its files:** in the `@morphemecms/cms` package, in `node_modules/@morphemecms/cms/theme/`, not in `src/themes/`. Read its `styles/` to see the value of every token, and change them in your own theme, never there: an update of Morpheme replaces the package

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

- **Token names:** Material 3's token name with only the prefix changed, so `md.sys.color.primary` is `--mo-sys-color-primary`, and `md.comp.elevated-card.container.color` is `--mo-comp-elevated-card-container-color`
- **What you leave out:** a token the theme doesn't set keeps the base theme's value, and so does every file the theme doesn't have

## Accessibility rating

The base theme meets WCAG 2.2 AA. Every other theme gets an accessibility rating, shown on its theme page. `morpheme accessibility` measures a theme and writes the result to its `accessibility.json`. See [Accessibility](../foundations/accessibility.md).

## The editor's theme

The editor uses the site's theme. Each person can choose another theme for the editor, for themselves only.

## Read more

- [Design tokens](../foundations/design-tokens.md), for the names a theme fills
- [Accessibility](../foundations/accessibility.md), for what the base theme guarantees and what a theme's rating says
- [CLI](cli.md), for the `morpheme accessibility` command
- [Editor](editor.md), for where each person can choose a theme for the editor

## What's missing

None.

## Open questions

- Does the base theme's id become `material`, its name, instead of `saturn`?
