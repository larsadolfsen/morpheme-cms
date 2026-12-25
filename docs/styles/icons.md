# Icons

Every icon has its Material Symbols name, and icon sets from the Appstore add more icons without duplicates

A block stores an icon by its name, and the site draws it from the site's icon pack:

```json
{ "@type": "ListItem", "position": 1, "icon": "location_on", "iconColor": "primary" }
```

- Material Symbols is the default set, and the fallback for any icon a pack lacks
- More sets, like Material Design Icons or Font Awesome, come from the Appstore
- An icon that two sets both have shows only once
- The site loads only the icons its pages use

## Names

An icon's name says which set it comes from:

| Name | Set |
| :--- | :--- |
| `location_on` | Material Symbols, with no prefix |
| `mdi:wrench` | Material Design Icons, by Pictogrammers |
| `fa:dragon` | Font Awesome |

Morpheme's own components, the editor, and blocks use Material Symbols names, so they work with every set and every pack. The filled version of an icon is `<name>-fill` in a pack's files, like `play_arrow-fill.svg`.

## Icon sets

An icon set is installed from the Appstore into the site's `src/icon-packs/<id>/` folder. Like an app, it's files in the site's code, so installing it goes through the [deploy contract](../develop/apps.md#the-deploy-contract). Each set has:

- **A manifest, `pack.json`:** its name, author, license, its prefix, like `fa`, and its pairs
- **Its pairs:** the set's icons that match a Material Symbols icon, like `"house": "home"`
- **Its icons:** an SVG file for each, named by the set's own name, like `house.svg`, or an icon font

The manifest of a Font Awesome set:

```json
{
  "id": "font-awesome",
  "name": "Font Awesome Free",
  "author": "Fonticons",
  "license": "CC-BY-4.0",
  "prefix": "fa",
  "pairs": {
    "house": "home",
    "location-dot": "location_on",
    "magnifying-glass": "search",
    "gear": "settings"
  }
}
```

## No duplicates

The icon picker shows every icon once:

- **A paired icon:** shown once, by its Material Symbols name. `house` from Font Awesome is `home`
- **An icon only one set has:** shown with its prefix, and marked with its set, like `fa:dragon`

A name in the content always keeps working, whichever sets are installed.

## Icon packs

The site's icon pack decides how Material Symbols names look. You choose it in the editor under **Style** › **Icons**, and it's a site setting, so changing it needs no deploy. Without a choice, the theme's pack is used.

- **A set as the pack:** every paired icon redraws its Material Symbols name. With Font Awesome as the pack, `home` shows Font Awesome's house on every page and in every component
- **A prefixed icon:** always drawn by its own set, whichever pack is chosen
- **A theme's replacements:** a theme can draw one icon in place of another, like `apps` for `menu`. The new name is then drawn like any other. See [Themes](../develop/themes.md#icons)
- **A theme's own icons:** an SVG file in the theme's `icons/` folder, named after the Material Symbols icon it replaces, like `location_on.svg`. It wins over the pack. See [Themes](../develop/themes.md#icons)
- **Brands:** logos, like a social network's, come from the brand pack and look the same with every pack
- **Morpheme's own:** the editor has a few icons Material Symbols lacks: `add_block`, `block_settings`, `body_a1` to `body_a3`, and `text_t_small`, `text_t_medium`, `text_t_large`. You name them like any other icon, and a theme can replace them. They ship only with the editor, never with a site's pages

## Loading

The site ships only the icons its pages and the editor use, whatever the set:

- **SVG:** each icon is drawn inline as an `svg` element
- **An icon font:** the site requests only the icons in use, never the whole font, and keeps an icon's space empty until the font has loaded, so its name never shows as text

## Color

A block's `iconColor` gives an icon one of the site's color roles: `primary`, `secondary`, or `tertiary`. Without it, the icon takes the text's color, `on-surface`. A role that would fall below 3:1 contrast on the page with the site's colors isn't offered.

## Accessibility

- **Decoration:** an icon next to a label is hidden from screen readers with `aria-hidden="true"`
- **An icon alone:** an icon button has its name in `aria-label`, like "Close"
- **Contrast:** an icon keeps 3:1 contrast with what's behind it

## Read more

- [Themes](../develop/themes.md#icons), for a theme's own icons
- [Apps](../develop/apps.md), for the Appstore and the deploy contract
- [Data model](../develop/data-model.md#deviations-from-schemaorg), for the `icon` and `iconColor` fields
- [Icons](https://m3.material.io/styles/icons/overview) in Material 3, for how to use icons
- [Material Symbols](https://fonts.google.com/icons), for the names

## What's missing

None.

## Open questions

None.
