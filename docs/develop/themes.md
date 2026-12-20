# Themes

A theme sets the look of a site by filling Morpheme's design tokens, so a site can change its whole look without changing its content

The site's choice of theme, in its `WebSite` row:

```json
{ "@type": "WebSite", "@id": "site", "theme": "material" }
```

## Pick a theme

The site's `theme` setting names its theme by id. You change it in the editor, with no new deploy. A new site starts with `material`, the base theme. See [The site and the business](content-types.md#the-site-and-the-business).

- **Base theme:** ships with Morpheme, and every other theme builds on it
- **Its id:** `material`, the same as its name
- **Every token it reads has a value:** the base theme gives a value to every token that the theme or anything in it reads, from color to spacing and elevation. A component token takes Material 3's value
- **Its files:** in the `@morphemecms/cms` package, in `node_modules/@morphemecms/cms/theme/`, not in `src/themes/`. Read its `styles/` to see the value of every token, and change them in your own theme, never there: an update of Morpheme replaces the package

## Make a theme

A theme is a folder, `src/themes/<id>/`, and the folder's name is the theme's id. It needs two files:

| File | Holds |
| :--- | :--- |
| `theme.json` | The theme's `name`, `version`, `author`, and `icon` |
| `styles/global.css` | The [design tokens](../foundations/design-tokens.md) the theme changes |

A theme may also have `icons/` and `templates/`.

## Defaults a theme sets

`theme.json` can also set what a site uses when it has not chosen: `icons`, `motion`, `templates`, and `imageOpensIn`. A default must name something the theme provides, and `morpheme check` fails a theme that names anything else.

| Default | Names | The theme provides |
| :--- | :--- | :--- |
| `icons` | An icon pack | A pack in its own `icon-packs/` folder, or one of the system's packs |
| `motion` | A motion scheme | One of the schemes Morpheme ships |
| `templates` | Template ids | Template ids Morpheme knows |
| `imageOpensIn` | What an image does when a visitor opens it | `none`, `link` and `lightbox`. `gallery` once a gallery page exists |

```json
{ "icons": "material-symbols", "motion": "expressive", "imageOpensIn": "lightbox" }
```

- **No demand without supply:** a theme never sets a default that depends on something it, or Morpheme, doesn't provide, so a site that picks the theme never meets a setting that does nothing
- **What provided means:** Morpheme's choice. The theme provides it itself, or Morpheme does
- **Absent means the base theme's:** a default the theme leaves out is the base theme's default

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
- **A site's own values:** a site can change its colors and tokens without a theme of its own, with `colorSource` and `tokenValues` on its `WebSite` row. They win over the theme's values. See [The site and the business](content-types.md#the-site-and-the-business)

## Templates from a theme

A theme can ship [templates](templates.md) that suit its look, like a call to action with its colors or a hero. They're files in `src/themes/<id>/templates/`, in the same format as an [app's templates](apps.md#templates-from-an-app).

- **On install:** the site gets the theme's templates when the theme is installed, as ordinary templates it can change
- **Not the look:** a template stores content and blocks, never colors or tokens. A theme's look stays in its tokens, so a template shows in any theme
- **Same for every theme:** Morpheme's own themes use the folder like any other

## Icons

Every icon has its Material Symbols name, like `location_on`, in the site, the editor, and the data. The site and the editor draw each icon from the theme's own icons in `src/themes/<id>/icons/`, or else from the icon pack the site uses.

- **Icon sets and packs:** more sets come from the Appstore, and the site's pack decides how Material Symbols names look. See [Icons](../styles/icons.md)
- **Your own icons:** an SVG file in `icons/` named after the Material Symbols icon it replaces, like `location_on.svg`, and `location_on-fill.svg` for its filled version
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

- **The gallery page:** `imageOpensIn` accepts `gallery` only after Morpheme provides a gallery page, so a theme can't set it yet
- **Apps:** the same rule for what an app requires of a theme or of another app isn't checked yet

## Open questions

None.
