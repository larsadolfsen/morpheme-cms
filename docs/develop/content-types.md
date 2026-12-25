# Content types

Each page, post, item of an app's content type, global, and entry's `item` has a schema.org type, and its fields use that type's names

A post's fields, as JSON in the `data` column of its row. Its Markdown is in `text`, as [Page text](data-model.md#page-text) describes:

```json
{
  "@type": "BlogPosting",
  "@id": "p8x2k",
  "url": "/blog/vegan-lasagne/",
  "name": "Vegan lasagne",
  "description": "A lasagne without cheese",
  "datePublished": "2026-12-01",
  "author": { "@id": "u5n2" },
  "keywords": ["recipes", "vegan"],
  "focusKeyword": "vegan lasagne",
  "relatedKeywords": ["lasagne without cheese"],
  "creativeWorkStatus": "Published",
  "text": "Layer the sauce, the pasta, and the vegetables.\n\n::block{#b2v6}"
}
```

## Pages and posts

Pages are built in, and posts come from the preinstalled [Blog](../apps/preinstalled/blog.md) app. Each has a schema.org type, and its fields use that type's names.

| Content | Type | Fields it adds | From |
| :--- | :--- | :--- | :--- |
| Page | `WebPage` | | The CMS |
| Post | `BlogPosting` | `datePublished`, `author` | The Blog app |

Every type shares `@id`, `name`, `description`, `image`, `url`, and `text`.

### More content types

Everything else with fields of its own, like recipes, events, or products, is a content type from an app: all the items of one schema.org type, from Morpheme's catalog of definitions. Its items can have pages at their own address, like `/recipes/vegan-lasagne/`. The CMS itself has no products. See [Content types from apps](../apps/content-types.md).

### Collections, categories, and tags

Items of a content type are grouped in three ways, each its own thing:

| Group | What it is | Stored | Example |
| :--- | :--- | :--- | :--- |
| Collection | A group with its own page, chosen by hand or by a filter. An item can be in many | A `CollectionPage` row | Gifts under 20 euros, Vegan recipes |
| Category | The item's one place in a fixed tree | `category` on types schema.org lists it on, like `Product` and `Service`, and `recipeCategory` on `Recipe`. A post has none. Every filter can use it | Kitchen › Mugs |
| Tag | A loose word on the item. It has no page. Every filter can use it | `keywords` on the item | vegan, summer |

- **By hand:** the collection's `mainEntity` is an `ItemList` whose entries [refer to](data-model.md#references) its items
- **By a filter:** the `ItemList` has `entryMode` set to `dynamic`, a `source`, the content type's address like `/shop/`, and a `filter` with a `match` of `all` or `any`, and `rules`, each a `field`, a `comparison`, and a `value`, like `{ "field": "offers.price", "comparison": "lessThan", "value": 20 }`. A comparison is `equals`, `lessThan`, `greaterThan`, or `contains`, which finds a value in a list like `keywords`
- **The main collection:** a content type with a `path` has one collection page with all its items, like the blog page for posts


### Layouts

Every page is editable, including the pages that show one item. A layout is a page you build from blocks in the editor, like any page, and every page of its kind uses it. A layout is for a kind of page. For blocks you reuse inside pages, see [Templates](templates.md):

| Content type | Item layout | Collection page |
| :--- | :--- | :--- |
| Posts, from the Blog app | Post | Blog page at `/blog/` |
| Products, from an app | Product | Shop page and its collections |
| Recipes, from an app | Recipe | Recipes page |

- **Built in:** the page layout. Posts, from the Blog app, follow the same rules as every other content type
- **From an app's content type:** a content type with a `path` adds an item layout and a collection page, which every collection of it uses
- **From an app:** a page the app needs once, like a cart or a checkout, is a layout too, and you edit it the same way
- **Stored:** a layout is a row like any page, a `WebPage` with `layoutFor` naming what it shows, like `Product` or `CollectionPage`
- **No address of its own:** a layout has no `url`, isn't in the sitemap, and has no JSON-LD. A visitor only sees the pages that use it, and each publishes its own type, like `Product`
- **Drafts and publishing:** a layout has a draft and a published version, like a page. Publishing it changes every page that uses it at once
- **Preview:** the editor shows a layout with one of its items filled in, so you see a real page while you edit
- **Several per type:** a type can have more than one layout, like a product layout for clothing with a size chart and one for gift cards. One of them is the default
- **Header:** a layout, a page, or an item with a page can pick its own [header](../components/app-bar/data.md#which-header-a-page-shows) with `header`
- **Each item picks one:** an item's `layout` refers to its layout by `@id`. An item without one uses the default. When a layout is archived, its items keep their `layout` and show the default until it's restored. The archive dialog lists the items that use it, as [Archive and delete](data-model.md#archive-and-delete) says
- **Item fields:** blocks on an item layout show that item's own fields, like a product's image and price. The item's own text, in `text`, shows where the layout places it
- **Supporting pane:** a layout with `supportingPane: true` can show the [supporting pane](../components/side-sheet/overview.md). Without it, the supporting pane isn't shown on its pages, and the editor doesn't offer it there
- **Which blocks:** the editor offers only the blocks that may go on the layout you edit. See [Where a block may go](blocks.md#where-a-block-may-go)

### Breadcrumbs

A `BreadcrumbList` block shows where a page sits in the site, like **Home › Recipes › Pancakes**. It stores no entries, because the site builds them from the page's address and its parents' names: the home page, each collection page above it, and the page itself. A page with no parent shows no block.

```json
{ "@type": "BreadcrumbList", "@id": "c4d7" }
```

- **Shown as:** an ordered list of text buttons with a chevron icon between them, in a `nav` with `aria-label="Breadcrumb"`. The last entry is the page itself, plain text with `aria-current="page"`
- **Compact:** only the parent, with a back arrow, like **‹ Recipes**
- **Same data as the JSON-LD:** the site writes the same entries as the page's `BreadcrumbList` in structured data. See [Data](data.md#json-ld)
- **Where:** a new site's item layouts and collection pages have it under the header. A writer adds it to any layout, and it needs no settings
- **Built from the page:** breadcrumbs are dynamic by nature, because the site builds them from the page's address, so their Dynamic setting is on and fixed

### Table of contents

A table of contents is a list block with `source` set to `page:headings`, so it lists the `h2` and `h3` headings of the page it's on and links each to its heading. See [Sources that read the page](blocks.md#sources-that-read-the-page-or-the-site).

```json
{ "@type": "ItemList", "@id": "t6w2", "componentType": "StandardList", "entryMode": "dynamic", "source": "page:headings" }
```

- **In the supporting pane:** the supporting pane is stored once, so one block there gives every page its own table of contents. It stays beside the text while the page scrolls, and the entry for the heading in view has `aria-current="location"`
- **On compact:** the supporting pane follows the text, so the table sits after it. A layout can also place it before the text
- **No headings:** a page with fewer than three headings shows nothing, not even the block's own heading
- **Anchors:** each heading's `id` is its text in lowercase with dashes, and the site keeps it when a heading is reworded, so a shared link keeps working

### Page types

A page is a `WebPage` unless you give it a more specific type. You choose it in one of two places, and the CMS never guesses:

| Where | Page | `@type` |
| :--- | :--- | :--- |
| No choice | Any page, and a post's page | `WebPage` |
| Default pages | Home page | `WebPage` |
| The Blog app | Blog page | `CollectionPage`, with the `Blog` as its `mainEntity` |
| Default pages | 404 page | `WebPage` |
| Default pages | Contact page | `ContactPage` |
| Default pages | About page | `AboutPage` |
| The page's "Page type" setting | A page that lists other pages, like all recipes | `CollectionPage` |

- **Default pages:** a site has one of each. A type a site can have many of is set on the page itself
- **Posts:** a post is a `BlogPosting` on a plain `WebPage`, and the `BlogPosting` names its page with `mainEntityOfPage`
- **FAQs:** an FAQ isn't a page type. Its questions are `Question` entries in a block, on any page, and they're published as they are. A recipe's page with questions stays a recipe

### Tags and SEO words

A post or page has tags and SEO words. They're separate, and the writer fills in each one on its own:

| Field | Holds | Example |
| :--- | :--- | :--- |
| `keywords` | The tags, which filter lists and can make collections | `["recipes", "vegan"]` |
| `focusKeyword` | The word the SEO check looks for in the title and first paragraph | `"vegan lasagne"` |
| `relatedKeywords` | More words that link to the post from other pages | `["lasagne without cheese"]` |

`keywords` is schema.org's field for tags. `focusKeyword` and `relatedKeywords` are Morpheme's own, because they tell the editor what to do rather than say what the content is.

### People

An author is a `Person` row, with a short `@id`. A post names its author by that `@id`, like `"author": { "@id": "u5n2" }`:

```json
{
  "@type": "Person",
  "@id": "u5n2",
  "name": "Sam Rivera",
  "description": "Writes about food and the harbor.",
  "image": { "@id": "m8k4" },
  "url": "/authors/sam-rivera/"
}
```

- **Public:** the JSON-LD publishes a `Person` as the post's `author`
- **Account:** a person who can sign in has `email`, `role`, and `identifier`, the sign-in provider's user ID, on the same `Person`. Those fields are private. `role` refers to a `Role` row by its `@id`, like `{ "@id": "editor" }`. See [Public and private](data-model.md#public-and-private)
- **Roles:** each role is a row of its own, a `Role` with a `roleName` and its `permissions`. Every site has three, with fixed `@id`s: `admin`, `editor`, and `writer`. An app can add more. See [Roles](#roles)
- **Guest author:** a `Person` without those fields, so they can't sign in

### Automations

An automation is a script, a scheduled job, or an assistant that works without a person at the keyboard. It has an account of its own, a `SoftwareApplication` row, so its changes carry its name and a lost token never costs a person's access:

```json
{
  "@type": "SoftwareApplication",
  "@id": "a7m2",
  "name": "Nightly price sync",
  "role": { "@id": "writer" },
  "expires": "2027-03-01"
}
```

- **Private:** `role`, `expires`, and `tokenHash`, the hash of its access token, are private, like a person's `email`. See [Public and private](data-model.md#public-and-private)
- **Made by:** a person with the `accounts` permission, who chooses the name, the role, and the expiry. Morpheme shows the token once, and keeps only its hash
- **Expiry:** required, and at most one year ahead. Morpheme's choice. An expired token stops working, and an Admin replaces it under the same account, so the history keeps one name
- **Role:** one of the site's roles, with a limit: an automation never holds `accounts`, `apps`, `backups`, `settings`, or `delete`, so a stolen token can't take over the site, change its code, or delete anything for good. Morpheme's choice
- **Where it works:** only on its own site's MCP server, as the account of its role. Another site, even one of the same owner, doesn't accept it
- **In history:** a revision's `saved_by` holds the automation's `@id`, so the editor shows who changed what
- **No sign-in:** an automation doesn't use the [auth contract](../gateway/auth.md#the-auth-contract). It sends its token as `Authorization: Bearer`, and the CMS checks the hash, the expiry, and the role on every call
- **Removing it:** an Admin deletes the account, and its token stops working at once. Its revisions stay

### Roles

Each account has one role, and the role decides what the person may do. The gateway's storage contract checks it on every operation, so no part of the site, the editor, or an app can go around it.

Three roles come with every site:

| Role | May |
| :--- | :--- |
| Admin | Everything: settings, the theme, apps, accounts, roles, and deleting for good |
| Editor | Write, publish, and archive all content, edit globals and promotions, and read messages |
| Writer | Write and save drafts of their own pages and posts. An editor or an admin publishes them |

The roles are made of permissions. Morpheme checks the permissions, not the role's name, so an app can add roles of its own, like a store app's shop manager who edits only products:

| Permission | Lets a person |
| :--- | :--- |
| `writeOwn` | Write and save their own pages and posts |
| `writeAll` | Write and save any content |
| `publish` | Publish and schedule content |
| `archive` | Archive and restore content |
| `delete` | Delete archived content for good |
| `globals` | Edit the header, menus, footer, notice, promotions, layouts, and [templates](templates.md) |
| `messages` | Read and delete messages from forms |
| `settings` | Change the site's settings and theme |
| `apps` | Install, set up, and remove apps |
| `accounts` | Add accounts, and give them roles |
| `backups` | Make backups, and restore the site from one. See [Backups](backups.md) |

- **More roles:** come from an app, which can also limit a role to some content types, like a store app's `Product`
- **Apps' own permissions:** an app can add permissions for what it adds, like a booking app's `bookings`
- **Admin:** keeps every permission, and a site always has at least one admin

## Globals

Globals show across the site, not in one page's blocks. Each global's data has a schema.org type in `@type`:

| Editor name | `@type` | `@id` | Shown by |
| :--- | :--- | :--- | :--- |
| Header | `WPHeader` | A short ID each, like `h4m7` | [App bar](../components/app-bar/overview.md) |
| Menu | `SiteNavigationElement` | A short ID each, like `k7d2` | [Tabs block](blocks/tabs/overview.md), [Navigation rail](../components/navigation-rail/overview.md), and [Menu](../components/menu/overview.md) |
| Footer | `WPFooter` | `footer` | [Footer](../components/footer/overview.md) |
| Supporting pane | `WPSideBar` | `supportingPane` | [Side sheet](../components/side-sheet/overview.md) |
| FAB | `WebPageElement` | `fab` | [Extended FAB](../components/extended-fab/overview.md) or [FAB menu](../components/fab-menu/overview.md) |
| Notice | `SpecialAnnouncement` | `notice` | [Banner](../components/banner/overview.md) |
| Cookie list | `ItemList` | `cookieList` | [Cookie list block](blocks/cookie-list/overview.md) and the [cookie banner](../apps/preinstalled/cookie-banner.md) |
| Promotions | `WebPageElement` | A short ID each, like `g6p1` | [Dialog](../components/dialog/overview.md) or [Bottom sheet](../components/bottom-sheet/overview.md) |

- **Same format as a page:** the header, footer, and supporting pane store their content in `text`, with blocks on lines of their own. See [Page text](data-model.md#page-text). The editor edits them like a page, and a button or a list of links is a block
- **Every breakpoint:** the header, footer, and supporting pane each have `breakpoints`, so the editor can change them at each breakpoint. See [Breakpoints](../foundations/layout/breakpoints/overview.md#header-footer-and-supporting-pane)
- **One row each:** every global is a row, like a page, so it has drafts, publishing, and history. You can prepare a new menu and publish it when it's ready
- **Fixed `@id`:** a site has one of each global, so its `@id` is its name, like `footer`, and the site finds it without a lookup. Headers, menus, and promotions are the exception: a site can have several, so each one you add has a short ID
- **Several headers:** one is the default, and a page or layout can pick another. See [Which header a page shows](../components/app-bar/data.md#which-header-a-page-shows)
- **As many menus as you like:** you add, name, rename, and delete menus in the editor's list of menus. Each is a row of its own, a `SiteNavigationElement` with a `name` and its items. A [Tabs](blocks/tabs/overview.md), [navigation rail](../components/navigation-rail/collapsed.md#as-a-block), or [navigation sidebar](../components/navigation-rail/expanded.md#as-a-block) block picks the one it shows. A new site starts with one, named `Main menu`, a menu like any other
- **WP:** in `WPHeader`, `WPFooter`, and `WPSideBar`, WP means web page, not WordPress. They're schema.org's own names
- **Plain names:** the editor shows the plain names, and only the data uses the schema.org types
- **Notice:** its text is in `description`, and the time it stops showing is in `expires`
- **Promotion:** its `componentType` says how it opens: `BasicDialog`, `StandardBottomSheet`, or `ModalBottomSheet`. It needs only its buttons in `potentialAction`. schema.org's `WPAdBlock` isn't used, because a promotion can be a booking, not an ad
- **Component pages:** each one has the global's fields, its stored JSON, and the markup the site writes

### Cookie list

The cookies the site sets are one global. Each cookie is a `ListItem` with its `name`, and its `additionalProperty` holds the rest:

| `name` of the `PropertyValue` | `value` |
| :--- | :--- |
| `provider` | Who sets the cookie |
| `purpose` | What the cookie is for |
| `duration` | How long it lasts, as text |
| `category` | `necessary`, `preferences`, `statistics`, `marketing`, or `targeting` |
| `app` | The id of the app that lists the cookie in its [`cookies`](../apps/app-json.md), left out for one you or a scanner added |
| `new` | `true` while a cookie a scanner added waits for your approval |

The list, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "cookieList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "k2m4",
      "position": 1,
      "name": "_ga",
      "additionalProperty": [
        { "@type": "PropertyValue", "@id": "q7r1", "name": "provider", "value": "Example Analytics" },
        { "@type": "PropertyValue", "@id": "q7r2", "name": "purpose", "value": "Tells one visitor from another" },
        { "@type": "PropertyValue", "@id": "q7r3", "name": "duration", "value": "2 years" },
        { "@type": "PropertyValue", "@id": "q7r4", "name": "category", "value": "statistics" }
      ]
    }
  ]
}
```

- **Installing an app:** adds the cookies it lists, and removing the app takes them out again
- **On GitHub:** each cookie is a file in `src/data/cookie-list/` with `name` and these names as its keys, and the file's name is the cookie's `@id`

### The site and the business

The site's own settings, the business behind it, each color scheme, and each installed app are a row each, too:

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

- **The theme:** you choose it in the editor, so changing it needs no code change and no new deploy. A theme's files stay in code, and only the choice is data
- **Colors and tokens:** `activeColorScheme` and `tokenValues` change the theme's look for this site, with no code and no deploy. The site writes the active scheme's `colors` and the `tokenValues` into each page's `<head>` as CSS custom properties
- **Color schemes:** each scheme is a row of its own, so a site keeps several and switches between them. `ColorScheme` is Morpheme's choice, because schema.org has no type for a set of colors. `colorSource`, `variant`, and, with `harmony` `custom`, `secondary` and `tertiary` are what the color generator makes the roles from. `colors` holds every role for the light and the dark scheme, made when the scheme is saved. Changing one role by hand removes the generator's settings from the row, and the colors stay. Contrast is the visitor's setting, so a scheme holds its roles at standard contrast only. A scheme from the store has an `identifier` and never changes `activeColorScheme` when it's installed. You can't delete the active scheme: choose another one first, then delete it
- **Installable:** the site writes `/manifest.webmanifest` from the `WebSite` and the business: `name`, `short_name`, `start_url` as `/`, `display` as `standalone`, `icons` from the business's `logo`, and `theme_color` and `background_color` from the light scheme's `primary` and `surface`. A browser then offers to install the site. It has no service worker, so it works only online
- **Time zone:** `timeZone` in the site's `src/site/config.ts` is an IANA zone, like `Europe/Oslo`. Without it, the site uses the zone of its language's country. Scheduled publishing, `Event` times without an offset, and every date the site shows use it, so a visitor in another zone sees the site's time
- **The business:** the footer, the header's phone button, and the JSON-LD read it, so its details are stored once
- **Morpheme's own fields:** `theme`, `activeColorScheme`, `tokenValues`, `revisionsKept`, `backupsKept`, `backupPublicKey`, `archiveKeptDays`, `messagesKeptDays`, and `header`, which the JSON-LD leaves out

## Item types

`item` can be any schema.org type. Use the most specific type that fits the content:

| Type | Use it when the content is | Fields it adds |
| :--- | :--- | :--- |
| `Thing` | Anything without a more specific type | |
| `Product` | Something for sale | `offers` |
| `Service` | Work someone does for a price | `offers` |
| `Event` | Something that happens at a time | `startDate`, `endDate`, `location`, `offers` |
| `BlogPosting` | A post | `datePublished`, `author` |
| `Review` | A quote from a customer | `author`, `reviewRating` |
| `Question` | A question, with its answer in `description` | |
| `HowToStep` | A step in a process | |
| `ImageObject` | An image | `contentUrl`, `caption` |
| `VideoObject` | A video | `contentUrl`, `caption` |

A type that comes later, like `Course`, needs no change to the list or the components.

The type says what the content is, not how it looks, so a list of questions stays a list of `Question` items when you show it as cards.

### What a display shows

The type also decides what a display shows by default, so every component, a card, a list row, or a table, shows an entry of that type the same way, and a block that changes its `componentType` keeps showing the same fields:

| Type | Shown by default |
| :--- | :--- |
| `Thing` | The headline, the subhead, the supporting text, the image, the link, and the buttons: the base every type builds on |
| `Product`, `Service` | The base, and the price from `offers`, with its currency and unit |
| `Event` | The base, and the time from `startDate` and `location`, as [Event times](#event-times) shows |
| `BlogPosting` | The base, and `datePublished` and the `author`'s name |
| `Review` | The base, and the `author`'s name and the [rating](#rating) |
| `Recipe` | The base, and the `totalTime` and the `recipeYield` |
| `Person` | The base, and the `jobTitle` |
| `JobPosting` | The base, and the `jobLocation`'s name, the `employmentType` and the `datePosted` |
| `LocalBusiness` | The base, and the `address` and the `telephone` |
| `Article`, `NewsArticle` | The same as `BlogPosting`: `datePublished` and the `author`'s name |

- **Secondary line:** a card or a list row shows the fields a type adds in its secondary line, after the subhead. A table shows each as a column
- **Not all of it:** a display needn't show every field of an entry. It shows the base and what its type adds, and the rest stays stored
- **Mixed list:** each entry shows what its own type adds, so a list can hold a `Product` and an `Event`

### Change the type

An item's `@type` can be changed in its settings in the editor, and through the MCP, which has the same power: `save_content` saves the block with the new `@type`, as a draft. See [Build with AI](../get-started/build-with-ai.md):

- **Fields stay:** every stored field stays, so changing a `Thing` to a `Product` and back loses nothing
- **New fields appear:** the fields the new type adds, like the price of a `Product`, show up in the entry's settings to fill in, and the display shows them
- **Fields the type lacks:** a field the new type doesn't take, like `offers` on an `Event` without a price, stays stored and isn't shown or published. See [Published data](data-model.md#published-data)

## Rating

A `Review` can have a `reviewRating`, a `Rating` with `ratingValue` from 1 to 5 and `bestRating` of `5`. A card or a list shows it as five icons, `star` for each whole point and `star_half` for a half, with the text "4 out of 5 stars" for a screen reader, and no star is ever the only sign of the number.

- **Aggregate:** a `Product`, `Service`, or the business shows an `aggregateRating`, which the site works out from the published reviews whose `itemReviewed` is that item, like "4.6 (23)". It's never typed in
- **JSON-LD:** the site writes `aggregateRating` only when a page shows it, and only from reviews that appear on the site
- **Stored:** `reviewRating` is stored on the `Review`, and a writer sets it with a star picker in the editor

```json
{
  "@type": "Review",
  "@id": "r2d9",
  "author": "Sam",
  "reviewBody": "Best bread in town.",
  "reviewRating": { "@type": "Rating", "ratingValue": 5, "bestRating": 5 }
}
```

### Event times

An `Event`'s `startDate` and `endDate` are ISO 8601 dates and times, with an offset like `+01:00` or without one:

- **Without an offset:** the time is in the site's `timeZone`. See [The site and the business](#the-site-and-the-business)
- **Shown as:** a `time` element with `datetime`, written in the site's zone with its short name, like "Fri 18 December, 18:00 CET". A visitor in another zone sees the same time, so a bookable hour is never misread
- **An event for people elsewhere:** the writer can choose another IANA zone for the event, which is stored as the offset in `startDate`, and the page also shows the visitor's own time in a second line, like "12:00 in your time"
- **Add to calendar:** an [assist chip](../components/chip/assist.md) downloads an `.ics` file with the same times, in UTC

## Price

A price is in the `offers` of an `item` whose type takes them, like `Product`, `Service`, or `Event`:

```json
{
  "@type": "ListItem",
  "position": 1,
  "item": {
    "@type": "Product",
    "name": "Pro",
    "offers": {
      "price": 19,
      "priceCurrency": "EUR",
      "priceSpecification": {
        "unitText": "per month"
      }
    }
  }
}
```

- **`price`:** a number, like `19`, never text like `€19`
- **`priceCurrency`:** a three-letter ISO 4217 code, like `EUR`, `USD`, or `DKK`
- **`priceSpecification.unitText`:** the unit, like `per month`
- **Format:** the site formats the price for the reader

A component without a place for the price keeps it but doesn't show it. A card shows the price in its secondary line, after the subhead.

## Read more

- [Data model](data-model.md), for blocks, entries, IDs, rows, and the [fields Morpheme adds to schema.org](data-model.md#deviations-from-schemaorg), like `focusKeyword` and `relatedKeywords`
- [Templates](templates.md), for blocks saved to reuse on many pages
- [Media](media.md), for `ImageObject` and `VideoObject`
- [Languages](languages.md), for a page in several languages
- [Build with AI](../get-started/build-with-ai.md#automations), for how an automation uses its token
- [Data model](data-model.md#where-each-part-shows), for where each component shows the price
- [WebPage](https://schema.org/WebPage), [BlogPosting](https://schema.org/BlogPosting), [Product](https://schema.org/Product), and [Thing](https://schema.org/Thing) on schema.org

## What's missing

- Later: a content type's [extra fields and subtypes](../apps/content-types.md#types-come-from-the-catalog). Products use Shopify's open Standard Product Taxonomy for their categories and each category's properties.

## Open questions

None.
