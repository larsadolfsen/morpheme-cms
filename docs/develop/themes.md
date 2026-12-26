# Themes

A theme sets the look of a site by filling Morpheme's design tokens, so a site can change its whole look without changing its content

The site's choice of theme, in its `WebSite` row:

```json
{ "@type": "WebSite", "@id": "site", "theme": "material" }
```

## Pick a theme

The site's `theme` setting names its theme by id. You change it in the editor, with no new deploy. A new site starts with `material`, the base theme. See [The site and the business](../data/globals.md#the-site-and-the-business).

- **Base theme:** ships with Morpheme, and every other theme builds on it
- **Its id:** `material`, the same as its name
- **Every token it reads has a value:** the base theme gives a value to every token that the theme or anything in it reads, from color to spacing and elevation. A component token takes Material 3's value
- **Its files:** in the `@morphemecms/cms` package, in `node_modules/@morphemecms/cms/theme/`, not in `src/themes/`. Read its `styles/` to see the value of every token, and change them in your own theme, never there: an update of Morpheme replaces the package

## Make a theme

A theme is a folder, `src/themes/<id>/`, and the folder's name is the theme's id. It needs two files:

| File | Holds |
| :--- | :--- |
| `theme.json` | The theme's `name`, `version`, `author`, and `icon`, and the [defaults](#defaults-a-theme-sets) it sets |
| `styles/global.css` | The [design tokens](../foundations/design-tokens.md) the theme changes |

A theme may also have `icons/` and `templates/`.

A theme changes how a block looks through the design tokens, never how the block is drawn. The build fails on a theme that holds a block's `View.tsx` or another file that draws a block.

The tokens a theme changes, in its `styles/global.css`:

```css
:root {
  --mo-sys-color-primary: #006a6a;
  --mo-sys-shape-corner-large: 24px;
}
```

- **Token names:** Material 3's token name with only the prefix changed, so `md.sys.color.primary` is `--mo-sys-color-primary`, and `md.comp.elevated-card.container.color` is `--mo-comp-elevated-card-container-color`
- **Mobile navigation:** a theme may replace how phones show the main menu, like a bar with more items. The menu's data stays the same, so switching back to the base theme always works
- **What you leave out:** a token the theme doesn't set keeps the base theme's value, and so does every file the theme doesn't have
- **A site's own values:** a site can change its colors and tokens without a theme of its own, with a [color scheme](../data/globals.md#the-site-and-the-business), chosen by `activeColorScheme`, and `tokenValues` on its `WebSite` row. They win over the theme's values. See [The site and the business](../data/globals.md#the-site-and-the-business)

## Defaults a theme sets

A block setting a writer leaves empty takes the theme's default. A theme names its defaults in `theme.json`, by the setting's name:

```json
{ "name": "Material", "imageOpensIn": "gallery" }
```

- **`imageOpensIn`:** how a card's or carousel's image opens: `none`, `lightbox`, `gallery`, or `link`. The base theme's default is `gallery`
- **A writer's choice wins:** a block that sets its own `imageOpensIn` keeps it, in every theme
- **Fallback:** when a block's `imageOpensIn` names a way the theme doesn't provide, the image opens the gallery page
- **Only what it provides:** a theme's default names only a way the theme provides itself, like a theme's own lightbox. An app's block follows the same rule
- **The gallery page:** it's Morpheme's, drawn in the theme's tokens, so every theme provides it and the fallback always has somewhere to go. Morpheme's choice

## Templates from a theme

A theme can ship [templates](templates.md) that suit its look, like a call to action with its colors or a hero. They're files in `src/themes/<id>/templates/`, in the same format as an [app's templates](../apps/templates.md).

- **On install:** the site gets the theme's templates when the theme is installed, as ordinary templates it can change
- **Not the look:** a template stores content and blocks, never colors or tokens. A theme's look stays in its tokens, so a template shows in any theme
- **Same for every theme:** Morpheme's own themes use the folder like any other

## Icons

Every icon has a name, like `location_on` from Material Symbols, in the site, the editor, and the data. The site and the editor draw each icon from the icon pack the site uses, or else from Material Symbols.

A theme can draw another icon in place of any of them, from Material Symbols or its own `icons/` folder. It lists every icon it replaces in `theme.json`. In the theme `coast`:

```json
{ "iconReplacements": { "menu": "apps", "location_on": "coast:pin" } }
```

- **Replacements:** the content and the components keep their names, so `menu` shows the `apps` icon everywhere. The filled version follows
- **Applied once:** `{ "menu": "apps", "apps": "menu" }` swaps the two. The new name is then drawn like any other, from the pack or Material Symbols
- **Checked:** the build fails on a name that doesn't exist, and on a file in `icons/` that isn't in the list
- **Icon sets and packs:** more sets come from the Appstore, and the site's pack decides how Material Symbols names look. See [Icons](../styles/icons.md)
- **Your own drawings:** `coast:pin` is the file `src/themes/coast/icons/pin.svg`, with the theme's ID as its prefix. `pin-fill.svg` beside it is the filled version, and without one the same drawing is used for both
- **An icon no pack has:** Material Symbols draws it, so an icon a writer picks always shows

## Accessibility rating

The base theme meets WCAG 2.2 AA. Every other theme gets an accessibility rating, shown on its theme page. `morpheme accessibility` measures a theme and writes the result to its `accessibility.json`. See [Accessibility](../foundations/accessibility.md).

## The editor's theme

The editor uses the site's theme. Each person can choose another theme for the editor, for themselves only.

## Read more

- [Design tokens](../foundations/design-tokens.md), for the names a theme fills
- [Accessibility](../foundations/accessibility.md), for what the base theme guarantees and what a theme's rating says
- [CLI](cli.md), for the `morpheme accessibility` command

## What's missing

- The gallery page that `imageOpensIn` set to `gallery` opens, and which other block settings a theme may give a default

## Open questions

None.
