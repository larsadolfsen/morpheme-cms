# Globals

What every page shares, like the header, the footer, and the site's settings

A global shows across the site, not in one page's blocks. Each global's data has a schema.org type in `@type`:

| Editor name | `@type` | `@id` | Shown by |
| :--- | :--- | :--- | :--- |
| Header | `WPHeader` | A short ID each, like `h4m7` | [App bar](../components/app-bar/overview.md) |
| Menu | `SiteNavigationElement` | A short ID each, like `k7d2` | [Tabs block](../develop/blocks/tabs/overview.md), [Navigation rail](../components/navigation-rail/overview.md), and [Menu](../components/menu/overview.md) |
| Footer | `WPFooter` | `footer` | [Footer](../components/footer/overview.md) |
| Supporting pane | `WPSideBar` | `supportingPane` | [Side sheet](../components/side-sheet/overview.md) |
| Cookie list | `ItemList` | `cookieList` | [Cookie list block](../develop/blocks/cookie-list/overview.md) and the [cookie banner](../apps/preinstalled/cookie-banner.md) |
| Promotions | `WebPageElement` | A short ID each, like `g6p1` | The component its block names. See [Morpheme's promotions](#morphemes-promotions) |

### How globals are stored

- **Same format as a page:** the header, footer, and supporting pane store their content in `text`, with blocks on lines of their own. The editor edits them like a page, and a button or a list of links is a block. See [Page text](page-text-and-blocks.md#page-text)
- **Every breakpoint:** the header, footer, and supporting pane each have `breakpoints`, so the editor can change them at each breakpoint. See [Breakpoints](../foundations/layout/breakpoints/overview.md#header-footer-and-supporting-pane)
- **One row each:** every global is a row, like a page, so it has drafts, publishing, and history. You can prepare a new menu and publish it when it's ready
- **Fixed `@id`:** a site has one of each global, so its `@id` is its name, like `footer`, and the site finds it without a lookup. Headers, menus, and promotions are the exception. A site can have several of them, so each one you add has a short ID
- **WP:** in `WPHeader`, `WPFooter`, and `WPSideBar`, WP means web page, not WordPress. The names are schema.org's own
- **Plain names:** the editor shows the plain names, and only the data uses the schema.org types
- **Component pages:** each one has the global's fields, its stored JSON, and the markup the site writes

### Headers, menus, and promotions

- **Several headers:** one is the default, and a page or layout can pick another. See [Which header a page shows](../components/app-bar/data.md#which-header-a-page-shows)
- **As many menus as you like:** you add, name, rename, and delete menus in the editor's list of menus. Each is a row of its own, a `SiteNavigationElement` with a `name` and its items. A new site starts with one, named `Main menu`, a menu like any other
- **Where a menu shows:** a [Tabs](../develop/blocks/tabs/overview.md), [navigation rail](../components/navigation-rail/collapsed.md#as-a-block), or [navigation sidebar](../components/navigation-rail/expanded.md#as-a-block) block picks the menu it shows
- **Promotion:** a ready-made block that asks visitors to act. See [Promotions](#promotions)

### Promotions

A promotion is a ready-made block that asks visitors to do something, like sign up, book a table, or use a discount code, or tells them something, like a day you're closed. It shows on one page, some pages, or every page.

Morpheme and [apps](../apps/promotions.md) provide the blocks. A sign-up from an app that shows on two pages, as JSON in the `data` column of its row:

```json
{
  "@type": "WebPageElement",
  "@id": "g6p1",
  "blockType": "newsletter/signup",
  "componentType": "BasicDialog",
  "isPartOf": [{ "@id": "p3k9w" }, { "@id": "p8x2k" }],
  "openOn": "time",
  "openAt": 5,
  "name": "10% off your first order",
  "description": "Sign up and save on your first order.",
  "text": "::block{#f6k2}"
}
```

| Field | Required | Holds |
| :--- | :--- | :--- |
| `blockType` | On an app's promotion | The block's name, like `newsletter/signup`. See [Name your block](../develop/blocks.md#name-your-block) |
| `componentType` | Yes | The component that shows it, like `BasicDialog`. The block sets it. See [Morpheme's promotions](#morphemes-promotions) |
| `isPartOf` | Without a `filter`, unless only a button opens it | Where it shows: `{ "@id": "site" }` for every page, or a list of references to pages |
| `filter` | Without `isPartOf`, unless only a button opens it | Shows it on the posts with a tag. Each rule is on `keywords`, with the comparison `contains`. See [Collections, categories, and tags](pages-and-posts.md#collections-categories-and-tags) |
| `containerColor` | No | The background, when the block has that setting: a container color from [Color pairs](entries-and-item-types.md#color-pairs). The color of the text and icons follows from it. Without it, the component's own color |
| `reopenLabel` | No | On a popup: the text of a button that opens it again after a visitor closes it, like `Get 10% off`. Without it, no button shows |
| `showOnTarget` | No | `true` shows it on the page its own button opens too. Without it, `false` |
| `text` | When the block requires a block inside | The Markdown text, when the block allows it, and the blocks inside the promotion, each on a line of its own as `::block{#f6k2}` |

The rest is content the block asks for, like `name`, `description`, `image`, and `potentialAction`. See the fields of a [dialog](../components/dialog/data.md#promotion) and a [bottom sheet](../components/bottom-sheet/data.md#promotion).

- **Never on a page:** no page's `text` places a promotion
- **The block decides the design:** how the promotion looks and where it sits on the screen. The row holds only content and the block's few settings
- **Blocks inside:** a promotion takes only the blocks its own block lists, or none, and a save refuses any other. There's only one level: those blocks place no blocks of their own. See [Promotion blocks](../develop/blocks.md#promotion-blocks)
- **The theme's look inside:** a block inside a promotion has no design settings there, like a card's color or its layout, so a person fills in only its content, like a text, or which fields a form shows. The promotion's block can name form fields that always stay, like an email address, and the only ones a form may have
- **Owner:** the blocks inside belong to the promotion. They are saved, published, and archived with it
- **Start and end:** optional, with a publish time and an unpublish time, like a page. See [Schedule](status-and-history.md#schedule). A promotion kept as a file on GitHub has neither, because what a [data file](../gateway/storage-providers.md) holds can't be scheduled
- **Translations:** a promotion chosen for a page shows on the page's translations too, in the translation's language when the promotion has a copy in it. A button there opens that copy, and closing the promotion in one language closes it in all of them. See [Globals](../develop/languages.md#globals)
- **Two in the same place:** only one shows. A promotion chosen for the page itself wins over one chosen by tag, and one chosen by tag wins over one for every page. When both are chosen the same way, the one [published](status-and-history.md#publish-history) last wins, and a scheduled one counts from the time it goes live. The place follows from `componentType`, as the table of [Morpheme's promotions](#morphemes-promotions) shows. For popups it's about which one opens by itself: a button still opens the other one
- **On the page its button opens:** a promotion doesn't show on a page that one of its own actions has as its `target`, so a `Book a table` button isn't on `/book/`. With `showOnTarget` set to `true`, it shows there too
- **Closed for the site:** Morpheme's popup and notification have a close button, and an app decides whether its own do. One that a visitor closes on a page is closed on every page, and doesn't come back by itself on a later visit. The visitor's browser remembers it by the promotion's `@id`, or its original's when it's a translation, so a promotion you change stays closed, and a new one shows
- **Always there:** an action bar and an action button can't be closed. A bottom sheet closes when the visitor is done with it, and its button opens it again as often as they want
- **After closing:** a promotion with a `reopenLabel` leaves an [extended FAB](../components/extended-fab/overview.md) in the corner when a visitor closes it. The button opens the promotion again, with what they typed in its form still there, until they send the form or close the tab. The text stays in the visitor's browser, and a password or a one-time code isn't kept. The button stays on later visits too, until they've sent the form or the promotion ends. It wants the same place as the page's action button, so the rule for two in the same place decides which one shows
- **While scrolling:** a promotion that stays on the page, like a bar along the bottom, moves out of sight as the visitor scrolls down and comes back as they scroll up. It stays while they're using one of its fields or buttons
- **Themes:** a [theme](../develop/themes.md) adds no promotions, and changes how all of them look through its design tokens
- **Not an ad:** schema.org's `WPAdBlock` isn't used, because a promotion can be a booking

#### Morpheme's promotions

Morpheme has five promotion blocks, and apps add more:

| Block | Where it sits | `componentType` |
| :--- | :--- | :--- |
| Popup | In the middle, over the page | `BasicDialog`, a [dialog](../components/dialog/overview.md) |
| Bottom sheet | Up from the bottom, over the page, when a visitor selects a button | `ModalBottomSheet`, a [bottom sheet](../components/bottom-sheet/overview.md) |
| Notification | Along the top of the page | `Banner`, a [banner](../components/banner/overview.md) |
| Action bar | Along the bottom of the page | `StandardBottomSheet`, a [bottom sheet](../components/bottom-sheet/overview.md) |
| Action button | In the bottom corner | With one action, `SmallExtendedFab`, `MediumExtendedFab`, or `LargeExtendedFab`, an [extended FAB](../components/extended-fab/overview.md). With 2 to 6, `FabMenu`, a [FAB menu](../components/fab-menu/overview.md) |

- **Opens:** a popup and a bottom sheet open over the page. A popup has `openOn`, where the person who makes it chooses whether it opens by itself or from a button. A bottom sheet opens only from a button, so it has no `openOn` and no `reopenLabel`
- **Any button opens it:** every button on the site can open a popup or a bottom sheet, like one in a page's text, an action bar, or an action button. Its address is `#` and the promotion's `@id`, like `#g1h2`, stored in the button's `target`, or in `url` in a [button group](../components/button-group/data.md). It works on every page the button is on, because the promotion's own pages decide only where it opens by itself. While the promotion isn't live, the button isn't on the page, and it's back when the promotion is. An action bar or an action button with no buttons left isn't there either, and a FAB menu with one action left shows as a small extended FAB
- **Opens in place:** the promotion is already in the page when a button can open it, so it opens right away. The page doesn't reload or scroll, and its address stays the same. A popup never opens on top of another: a button in one closes it and opens the other
- **Stays:** a notification, an action bar, and an action button are on the page from the start, so they have no `openOn` and no `reopenLabel`
- **Acts by itself:** an action button does its action as soon as a visitor selects it, with no popup in between. A `Call me` button whose `target` is `tel:+4512345678` opens the phone, and a `Book a table` button whose `target` is `/book/` opens that page

## The site and the business

The site's own settings, the business behind it, each color scheme, and each installed app are each a row too:

| What | `@type` | `@id` | Holds |
| :--- | :--- | :--- | :--- |
| The site | `WebSite` | `site` | `name`, `inLanguage`, `url`, `publisher`, `alternativeHeadline`, its subtitle, `header`, its default header, and the site's settings, like `theme`, `activeColorScheme`, `tokenValues`, `revisionsKept`, `backupsKept`, `backupPublicKey`, `archiveKeptDays`, and `messagesKeptDays` |
| A color scheme | `ColorScheme` | A short ID the database assigns when the scheme is made or installed | `name`, `identifier` (the Appstore's permanent id, none for a scheme made on the site), the settings the colors are made from, and the colors themselves |
| The business | `Organization`, or a more specific type like `LocalBusiness` | `organization` | `name`, `logo`, `telephone`, `email`, `address`, and `sameAs`, the addresses of its profiles on other sites |
| An installed app | `SoftwareApplication` | The [app's ID](../apps/overview.md#the-apps-id), like `app_7c1e4a9b2d5f8036` | `name`, `softwareVersion`, whether it's turned off, and the app's settings. Private |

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
| `name`, `short_name` | The `WebSite`'s `name` |
| `start_url` | `/` |
| `display` | `standalone` |
| `icons` | The business's `logo` |
| `theme_color` | The light scheme's `primary` |
| `background_color` | The light scheme's `surface` |

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

- Which of Morpheme's own promotions, other than the notification, have a background color to choose
- Whether another promotion takes the place of one a visitor closed
- Whether a popup whose button opened another one counts as closed

## Open questions

None.
