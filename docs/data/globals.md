# Globals

What every page shares, like the header, the footer, and the site's settings

A global shows across the site, not in one page's blocks. Each global's data has a schema.org type in `@type`:

| Editor name | `@type` | `@id` | Shown by |
| :--- | :--- | :--- | :--- |
| Header | `WPHeader` | A short ID each, like `h4m7` | [App bar](../components/app-bar/overview.md) |
| Menu | `SiteNavigationElement` | A short ID each, like `k7d2` | [Tabs block](../develop/blocks/tabs/overview.md), [Navigation rail](../components/navigation-rail/overview.md), and [Menu](../components/menu/overview.md) |
| Footer | `WPFooter` | `footer` | [Footer](../components/footer/overview.md) |
| Supporting pane | `WPSideBar` | `supportingPane` | [Side sheet](../components/side-sheet/overview.md) |
| FAB | `WebPageElement` | `fab` | [Extended FAB](../components/extended-fab/overview.md) or [FAB menu](../components/fab-menu/overview.md) |
| Notice | `SpecialAnnouncement` | `notice` | [Banner](../components/banner/overview.md) |
| Cookie list | `ItemList` | `cookieList` | [Cookie list block](../develop/blocks/cookie-list/overview.md) and the [cookie banner](../apps/preinstalled/cookie-banner.md) |
| Promotions | `WebPageElement` | A short ID each, like `g6p1` | [Dialog](../components/dialog/overview.md) or [Bottom sheet](../components/bottom-sheet/overview.md) |

### How globals are stored

- **Same format as a page:** the header, footer, and supporting pane store their content in `text`, with blocks on lines of their own. The editor edits them like a page, and a button or a list of links is a block. See [Page text](page-text-and-blocks.md#page-text)
- **Every breakpoint:** the header, footer, and supporting pane each have `breakpoints`, so the editor can change them at each breakpoint. See [Breakpoints](../foundations/layout/breakpoints/overview.md#header-footer-and-supporting-pane)
- **One row each:** every global is a row, like a page, so it has drafts, publishing, and history. You can prepare a new menu and publish it when it's ready
- **Fixed `@id`:** a site has one of each global, so its `@id` is its name, like `footer`, and the site finds it without a lookup. Headers, menus, and promotions are the exception. A site can have several of them, so each one you add has a short ID
- **WP:** in `WPHeader`, `WPFooter`, and `WPSideBar`, WP means web page, not WordPress. The names are schema.org's own
- **Plain names:** the editor shows the plain names, and only the data uses the schema.org types
- **Component pages:** each one has the global's fields, its stored JSON, and the markup the site writes

### Headers, menus, notices, and promotions

- **Several headers:** one is the default, and a page or layout can pick another. See [Which header a page shows](../components/app-bar/data.md#which-header-a-page-shows)
- **As many menus as you like:** you add, name, rename, and delete menus in the editor's list of menus. Each is a row of its own, a `SiteNavigationElement` with a `name` and its items. A new site starts with one, named `Main menu`, a menu like any other
- **Where a menu shows:** a [Tabs](../develop/blocks/tabs/overview.md), [navigation rail](../components/navigation-rail/collapsed.md#as-a-block), or [navigation sidebar](../components/navigation-rail/expanded.md#as-a-block) block picks the menu it shows
- **Notice:** its text is in `description`, and the time it stops showing is in `expires`
- **Promotion:** its `componentType` says how it opens: `BasicDialog`, `StandardBottomSheet`, or `ModalBottomSheet`. It needs only its buttons in `potentialAction`. schema.org's `WPAdBlock` isn't used, because a promotion can be a booking, not an ad

## The site and the business

The site's own settings, the business behind it, each color scheme, and each installed app are each a row too:

| What | `@type` | `@id` | Holds |
| :--- | :--- | :--- | :--- |
| The site | `WebSite` | `site` | `name`, `inLanguage`, `url`, `publisher`, `alternativeHeadline`, its subtitle, `header`, its default header, and the site's settings, like `theme`, `activeColorScheme`, `tokenValues`, `revisionsKept`, `backupsKept`, `backupPublicKey`, `archiveKeptDays`, and `messagesKeptDays` |
| A color scheme | `ColorScheme` | A short ID the database assigns when the scheme is made or installed | `name`, `identifier` (the Appstore's permanent id, none for a scheme made on the site), the settings the colors are made from, and the colors themselves |
| The business | `Organization`, or a more specific type like `LocalBusiness` | `organization` | `name`, `logo`, `telephone`, `email`, `address`, and `sameAs`, the addresses of its profiles on other sites |
| An installed app | `SoftwareApplication` | A short ID the database assigns when the app is installed | `name`, `softwareVersion`, whether it's turned off, `identifier` (the Appstore's permanent id, none for an app written for one site), and the app's settings. Private |

The site, as JSON in the `data` column of its row:

```json
{
  "@type": "WebSite",
  "@id": "site",
  "name": "Harbor Café",
  "inLanguage": "en",
  "url": "https://harborcafe.example",
  "publisher": { "@id": "organization" },
  "header": { "@id": "h4m7" },
  "theme": "material",
  "activeColorScheme": { "@id": "c8m2" },
  "tokenValues": { "--mo-sys-shape-corner-large": "24px" }
}
```

A color scheme, with only two of its roles shown. A saved scheme has every role, in `light` and in `dark`:

```json
{
  "@type": "ColorScheme",
  "@id": "c8m2",
  "name": "Harbor blue",
  "colorSource": "#1a73e8",
  "variant": "tonalSpot",
  "colors": {
    "light": { "primary": "#005ac1", "onPrimary": "#ffffff" },
    "dark": { "primary": "#adc6ff", "onPrimary": "#002e69" }
  }
}
```

### Theme and colors

- **The theme:** you choose it in the editor, so changing it needs no code change and no new deploy. A theme's files stay in code, and only the choice is data
- **Colors and tokens:** `activeColorScheme` and `tokenValues` change the theme's look for this site, with no code and no deploy. The site writes the active scheme's `colors` and the `tokenValues` into each page's `<head>` as CSS custom properties
- **Color schemes:** each scheme is a row of its own, so a site keeps several and switches between them. `ColorScheme` is Morpheme's choice, because schema.org has no type for a set of colors
- **What a scheme is made from:** `colorSource`, `variant`, and, with `harmony` `custom`, `secondary` and `tertiary`. The color generator makes the roles from them
- **What it holds:** `colors` has every role for the light and the dark scheme, made when the scheme is saved. Contrast is the visitor's setting, so a scheme holds its roles at standard contrast only
- **Changing one role by hand:** removes the generator's settings from the row, and the colors stay
- **From the store:** such a scheme has an `identifier`. Installing it never changes `activeColorScheme`
- **Deleting:** you can't delete the active scheme. Choose another one first, then delete it

### Time zone and details

- **Time zone:** `timeZone` in the site's `src/site/config.ts` is an IANA zone, like `Europe/Oslo`. Without it, the site uses the zone of its language's country
- **Where the time zone is used:** scheduled publishing, `Event` times without an offset, and every date the site shows. So a visitor in another zone sees the site's time
- **The business:** the footer, the header's phone button, and the JSON-LD read it, so its details are stored once
- **Morpheme's own fields:** `theme`, `activeColorScheme`, `tokenValues`, `revisionsKept`, `backupsKept`, `backupPublicKey`, `archiveKeptDays`, `messagesKeptDays`, and `header`. The JSON-LD leaves them out

### Install the site on a device

The site writes `/manifest.webmanifest`, so a browser offers to install it. It has no service worker, so it works only online. The file's fields come from the `WebSite` and the business:

| Field | From |
| :--- | :--- |
| `name`, `short_name` | The `WebSite` and the business |
| `start_url` | `/` |
| `display` | `standalone` |
| `icons` | The business's `logo` |
| `theme_color` | The light scheme's `primary` |
| `background_color` | The light scheme's `surface` |

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
