# Differences from schema.org

The fields Morpheme adds to schema.org, and what the site leaves out when it publishes

## Published data

The site writes schema.org JSON-LD, the data search engines read, for each page from the stored data.

### What changes

- **Addresses:** paths become full addresses, and each `@id` becomes the full address of what it names
- **References:** a reference becomes the full object, so `"author": { "@id": "u5n2" }` becomes a `Person`, and an image reference a full `ImageObject`
- **A dynamic block:** the entries the site read from its `source` are written as `itemListElement`
- **A [template](../develop/templates.md) copy:** published as what it shows. The page's JSON-LD holds the resolved blocks. The template and the copy have no JSON-LD of their own
- **An unlisted page:** its JSON-LD is still published on the page itself
- **A decorative image:** still published, without a description

### What is left out

| Left out | Why |
| :--- | :--- |
| `componentType`, `columnSpan`, `breakpoints`, `icon`, `containerColor`, `iconColor`, `divider` | They say how a block looks, not what the content is |
| `source` | The entries read from it are published instead |
| `isBasedOn`, on a template copy | The copy is published as what it shows |
| `unlisted`, `decorative` | The page and the image are still published, the image without a description |
| `shareImage` | It's only for the `og:image` tag |
| `crop`, `focalPoint` | They say how an image is cropped, not what it shows |
| `seoTitle`, `seoDescription`, `shareTitle`, `shareDescription`, `canonicalUrl`, `noindex`, `nofollow` | They only fill the page's `title`, `meta`, and `link` tags |
| `focusKeyword`, `relatedKeywords` | So search engines never mistake them for the tags in `keywords` |
| A field the `item`'s `@type` doesn't take in schema.org, like `offers` on a `Thing` | The type doesn't have it. The field stays stored |
| An Entries block whose items are all plain `Thing`s without a `url`, like a size chart | It says nothing a search engine can use |

## Deviations from schema.org

schema.org describes what content is, not how it looks or how the editor treats it. For that, Morpheme does three things:

- adds fields of its own, named in schema.org's style
- uses `additionalProperty` on every type
- uses `video` and `isBasedOn` on more types than schema.org does

None of them is published, except `additionalProperty` on a type where schema.org lists it. The tables below group the fields by where they're stored. A field stored in more than one place is in one table only.

### Fields on a block

| Field | Value | Why |
| :--- | :--- | :--- |
| `blockType` | On an app's `ItemList` or other block: its name, `<app>/<block>` | schema.org names a kind of thing with a `…Type` field, but has none for the block that shows it |
| `componentType` | Material 3's name for the component and variant | schema.org names a kind of thing with a `…Type` field, like `contactType` or `serviceType`, but `ItemList` has none |
| `columnSpan` | On the `ItemList`: how many of Material 3's grid columns each entry is wide | schema.org has no field for how a list is laid out |
| `mediaPlacement` | On the `ItemList`: whether a card's image or video is at the `Top`, or `Leading` or `Trailing` beside the text | schema.org has no field for how a list is laid out |
| `cardMedia` | On the `ItemList`: whether a card shows its image as a `Thumbnail` or an `Image`, Material 3's names for the two card elements | schema.org has no field for how a list is laid out |
| `listMedia` | On the `ItemList`: whether a list row leads with an `Avatar`, an `Image`, or a `Video` thumbnail, Material 3's names for a list's leading elements | schema.org has no field for how a list is laid out |
| `numberOfItemsShown` | On the `ItemList`: how many entries show before **Show more** | schema.org's `numberOfItems` is how many the list has, not how many it shows |
| `supportingTextLines` | On the `ItemList`: how many lines of supporting text a card or list row shows before it's cut off, Material 3's "one to three lines" | schema.org has no field for how many lines a text shows |
| `singleOpen` | On the `ItemList`: an expandable list keeps only one row open at a time | schema.org has no field for how a list behaves |
| `moreText` | On the `ItemList`: the label of a card's text button to its `url` or detail view | schema.org has no field for a button's label on a list |
| `breakpoints` | On the `ItemList`, an app bar, and the header, footer, and supporting pane globals: the changes from a Material 3 breakpoint upward | schema.org has no field for screen sizes |
| `sortable` | On the data table `ItemList`: `true` lets a visitor sort its rows by column | schema.org has no field for how a list behaves |
| `scrollEffect` | On a block: how it moves as the page scrolls, `None`, `Reveal`, or `Parallax` | schema.org has no field for how an element moves on scroll |
| `imageOpensIn` | On the `ItemList`: how an entry's image opens when a visitor chooses it, `none`, `lightbox`, `gallery`, a page of schema.org's `ImageGallery`, or `link`, the entry's `url`. Without it, the theme's default applies, and a way the theme doesn't provide falls back to `gallery` | schema.org has no field for how a list opens its images |
| `entryMode` | On the `ItemList`: which items it reads, `static` or `dynamic` | schema.org has no field for where a list gets its items from |
| `source` | On the `ItemList`: where the site reads the entries from, like `/blog/`, or one document's `@id` | schema.org has no field for filling a list from other content |
| `filter` | On the `ItemList`: the rules that choose which items of the `source` it shows, each a field, a comparison, and a value, and whether all or any must match. On a promotion: the rules that choose the posts it shows on | schema.org has no field for choosing items by rules |
| `filterBy` | On the `ItemList`: which field its filter chips show, `keywords` or `category`. Without it, the block shows no filter chips | schema.org has no field for filtering a list on the page |
| `nesting` | On the navigation sidebar block: how a page's sub-pages show, `DrillDown` or `FoldOut` | schema.org has no field for how a menu shows its levels |
| `tabs` | On the navigation sidebar block: `Rail`, its top-level items show as tabs at the top of the rail | schema.org has no field for how a menu groups its items |
| `side` | On a navigation sidebar block outside an app bar's left and right areas: `Leading` or `Trailing`, the edge the sidebar sits on | schema.org has no field for the edge a block sits on |
| `showLogo`, `showName`, `showSubtitle` | On a Site title block: `false` leaves that part out | schema.org has no field for which parts a block shows |
| `showIcons` | On a Tabs block: `false` leaves the icons off the tabs and submenus | schema.org has no field for which parts a block shows |
| `dropDowns` | On a Tabs block that shows a menu: `true` gives items with sub-pages a submenu | schema.org has no field for how a menu shows its levels |
| `archivedBy` | On a block or a copy: the `@id` of the app, template, or other thing whose archiving marked it, so restoring that thing removes the mark | schema.org has no field for it |

### Fields on an entry, a menu item, or a form field

| Field | Value | Why |
| :--- | :--- | :--- |
| `containerColor` | On a `ListItem`, an app bar, or a promotion: the background's container color from [Color pairs](entries-and-item-types.md#color-pairs), like `tertiary-container` | schema.org's `color` is a product's own color, not a background |
| `iconColor` | On a `ListItem`: the icon's Material 3 color role, like `tertiary` | schema.org's `color` is a product's own color |
| `divider` | On a `ListItem`: a line above the entry's buttons | schema.org has no field for how an entry looks |
| `icon` | On a `ListItem`, a menu item, or an [action button](globals.md#morphemes-promotions) and its actions: the name of a [Material Symbols](https://fonts.google.com/icons) icon, like `rocket_launch` | schema.org has no field for an icon |
| `copyText` | On an action or a `ListItem`: the text its button copies | schema.org has no field for text to copy |
| `opensInNewTab` | On a menu item: `true` opens its page or address in a new tab | schema.org has no field for how a link opens |
| `valueOptions` | On a form field: a radio button field's choices, each with its own `@id` and its label in `name` | schema.org's `PropertyValueSpecification` has no field for a list of choices |

### Fields on the header, app bars, and promotions

| Field | Value | Why |
| :--- | :--- | :--- |
| `leading`, `center`, `trailing` | On an app bar: the Markdown of its three areas | schema.org has no fields for the areas of a header |
| `centerAlignment` | On an app bar: where the center's blocks sit, `Leading`, `Center`, or `Trailing` | schema.org has no field for alignment |
| `readingProgress` | On the header: `true` shows a bar that fills as the page scrolls | schema.org has no field for how the header behaves on scroll |
| `scrollBehavior` | On an app bar: how it behaves when the page scrolls, `Sticky`, `Static`, or `HideOnScroll` | schema.org has no field for how an element behaves on scroll |
| `openOn` | On a popup: when it opens, `time`, `scroll`, `exit`, or `button` | schema.org has no field for when an element shows |
| `openAt` | On a popup: the seconds for `time`, or the percent scrolled for `scroll` | schema.org has no field for when an element shows |
| `reopenLabel` | On a popup: the text of the button that opens it again after a visitor closes it | schema.org has no field for how an element opens again |
| `showOnTarget` | On a promotion: `true` shows it on the page its own button opens too | schema.org has no field for where an element is left out |

### Fields on a page, a post, an item, or a layout

| Field | Value | Why |
| :--- | :--- | :--- |
| `header` | On the `WebSite`: the default header, and on a page or layout: the header it shows instead, as a reference like `{ "@id": "h4m7" }` | schema.org's `WPHeader` is a part of a page, but it has no field that picks one |
| `supportingPane` | On a layout: `true` when its pages can show the supporting pane | schema.org has no field for where a page may show an aside |
| `layoutFor` | On a layout: what its pages show, like `BlogPosting`, `Product`, or `CollectionPage` | schema.org has no field for a page that lays out other pages |
| `layout` | On an item with a page: the layout it uses, as a reference like `{ "@id": "l4k8" }`. Without it, the item uses its type's default | schema.org has no field for the layout a page uses |
| `unlisted` | On a page or post: open at its address, but left out of lists and the sitemap | schema.org has no field for hiding a page from lists |
| `shareImage` | On a page or post: the image social media shows | schema.org lists all of a page's images in `image`, without saying which one is for sharing |
| `seoTitle` | On a page or post: the title a search result shows, when it differs from `name` | schema.org's `alternativeHeadline` is a secondary title of the work, not the title of its search result |
| `seoDescription` | On a page or post: the snippet a search result shows, when it differs from `description` | schema.org's `abstract` summarizes the work, and isn't the text of its search result |
| `shareTitle` | On a page or post: the title social media shows, when it differs from `name` | schema.org has no field for the title a share shows, like `shareImage` for its image |
| `shareDescription` | On a page or post: the text social media shows, when it differs from `description` | schema.org has no field for the text a share shows, like `shareImage` for its image |
| `canonicalUrl` | On a page or post: a URL, the address search engines keep when the same content is at more than one | schema.org's `url` is where the page is, not which copy search engines keep |
| `noindex` | On a page or post: `true`, a Boolean, asks search engines to leave the page out of their results | schema.org has no field for asking search engines to skip a page |
| `nofollow` | On a page or post: `true`, a Boolean, asks search engines not to follow the page's links | schema.org has no field for asking search engines to skip a page's links |
| `focusKeyword` | On a page or post: the word the SEO check looks for | It's an instruction to the editor, not a fact about the content |
| `relatedKeywords` | On a page or post: more words that link to it from other pages | It's an instruction to the editor, not a fact about the content |
| `previousUrls` | On a page or post: its old addresses, each with its own `@id` and `url`, which redirect to its `url` | It's an instruction to the site, not a fact about the content |

### Fields on an image

| Field | Value | Why |
| :--- | :--- | :--- |
| `decorative` | On an image's record or use: the image only decorates, so its alt text is empty | schema.org has no field for it |
| `removedKeywords` | On a file's record: the tags of its pages that a person took off it, so they don't come back | schema.org's `keywords` holds the tags it has, not the ones taken off |
| `crop` | On an image's use: the part of the image that shows, as left, top, width, and height, like `[0.1, 0.05, 0.8, 0.75]` | schema.org has no field for cropping |
| `focalPoint` | On an image's use in a Media block: the point that stays as close to the center as possible in another shape, like `[0.5, 0.2]` | schema.org has no field for cropping |

### Fields on the site

| Field | Value | Why |
| :--- | :--- | :--- |
| `theme` | On the `WebSite`: the id of the site's theme, like `material` | It's an instruction to the CMS, not a fact about the content |
| `activeColorScheme` | On the `WebSite`: the color scheme the site uses, as a reference like `{ "@id": "c8m2" }` to a `ColorScheme` row. Morpheme's choice, because `colorScheme` reads as CSS `color-scheme` | It's an instruction to the theme, not a fact about the content |
| `tokenValues` | On the `WebSite`: design tokens the site changes, by name, like `{ "--mo-sys-shape-corner-large": "24px" }`. Only Material 3 token names are accepted, and each value must fit the token's type | It's an instruction to the theme, not a fact about the content |
| `revisionsKept` | On the `WebSite`: how many revisions of each document are kept, people's and apps' each | It's an instruction to the CMS, not a fact about the content |
| `backupsKept` | On the `WebSite`: how many encrypted exports a backup destination keeps | It's an instruction to the CMS, not a fact about the content |
| `backupPublicKey` | On the `WebSite`: the public key that encrypts the exports | It's an instruction to the CMS, not a fact about the content |
| `archiveKeptDays` | On the `WebSite`: how many days an archived thing is kept before it's deleted, 30 by default, and `0` for never | It's an instruction to the CMS, not a fact about the content |
| `messagesKeptDays` | On the `WebSite`: how many days a sent form's `Message` is kept | It's an instruction to the CMS, not a fact about the content |

### Fields on a color scheme

| Field | Value | Why |
| :--- | :--- | :--- |
| `colorSource` | On a `ColorScheme`: the source color its roles are made from, like `#1a73e8` | It's an instruction to the theme, not a fact about the content |
| `variant` | On a `ColorScheme`: the style the roles are made in, `tonalSpot`, `neutral`, `vibrant`, or `expressive`. Without it, `tonalSpot` | It's an instruction to the theme, not a fact about the content |
| `harmony` | On a `ColorScheme`: `custom` when you choose the secondary and tertiary colors yourself. Without it, the `variant` makes them | It's an instruction to the theme, not a fact about the content |
| `secondary`, `tertiary` | On a `ColorScheme` with `harmony` `custom`: the colors, like `#c9bc4d`, the secondary and tertiary roles are made from | It's an instruction to the theme, not a fact about the content |
| `kept` | On a `ColorScheme` with `harmony` `custom`: `["primary"]` keeps the primary color even where it is hard to read on the surfaces | It's an instruction to the theme, not a fact about the content |
| `sourceLocked` | On a `ColorScheme` without `harmony` `custom`: `true` when the source color is locked. Choosing a new source color removes it | It's an instruction to the theme, not a fact about the content |
| `colors` | On a `ColorScheme`: every color role, as `{ "light": { … }, "dark": { … } }`, by the role's camelCase name, like `onPrimaryContainer`, at standard contrast | schema.org's `color` is a product's own color, and a scheme holds a whole set of roles |

### Fields on roles and automations

| Field | Value | Why |
| :--- | :--- | :--- |
| `permissions` | On a `Role`: what a person with the role may do, like `publish` | schema.org's `Role` has no field for permissions |
| `tokenHash` | On an automation: the hash of its access token, so the token itself is never stored. Private | schema.org has no field for a credential, and Morpheme keeps only its hash |

### schema.org fields used on more types

| Field | Value | Why |
| :--- | :--- | :--- |
| `additionalProperty` on any type | A field the type doesn't have, each a `PropertyValue`, like a table's extra column, a content type's extra field, or a sent form's answer on a `Message`. Where schema.org lists `additionalProperty`, like on `Product` and `Place`, it's no deviation and is published | schema.org has `additionalProperty` only on some types, like `Product` and `Place`, not on `Thing`, `Message`, or `Recipe` |
| `isBasedOn` on a block | On a block of a [template](../develop/templates.md) copy: the template's block that it replaces on that copy | schema.org lists `isBasedOn` on creative works and products, not on an `ItemList` |
| `video` on any `item` | A `VideoObject` | schema.org has `video` only on creative works like `BlogPosting`, not on `Thing` or `Product` |

## Read more

- [Data](overview.md), for where content lives and every page about data

## What's missing

None.

## Open questions

None.
