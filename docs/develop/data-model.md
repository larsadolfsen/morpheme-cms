# Data model

Morpheme stores all content as schema.org data, and most blocks on a page are a list of entries

An `OutlinedCard` block with 2 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b4m9",
  "componentType": "OutlinedCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1a7",
      "position": 1,
      "icon": "bolt",
      "item": {
        "@type": "Thing",
        "name": "Fast",
        "disambiguatingDescription": "Built for speed",
        "description": "Pages are served from the edge.",
        "url": "/speed/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "e2c4",
      "position": 2,
      "item": {
        "@type": "Product",
        "name": "Pro",
        "description": "Everything in Basic, plus a custom domain.",
        "image": {
          "@id": "m3q7z"
        },
        "offers": {
          "price": 19,
          "priceCurrency": "EUR",
          "priceSpecification": {
            "unitText": "per month"
          }
        },
        "potentialAction": [
          {
            "@id": "a6w9",
            "name": "Buy Pro",
            "target": "/buy/pro/"
          }
        ]
      }
    }
  ]
}
```

## Page text

A page's text is Markdown, in schema.org's `text`. Each block sits on a line of its own, as `::block{#b4m9}`, so you can see where it goes and still read the text as plain Markdown:

```json
{
  "@type": "WebPage",
  "@id": "p3k9w",
  "url": "/pricing/",
  "name": "Pricing",
  "text": "## Plans\n\nPick the plan that fits.\n\n::block{#b4m9}\n\nAll prices include VAT."
}
```

- **Text:** headings, paragraphs, lists, and simple tables are the page's own Markdown
- **Code:** a fenced code block shows an icon button in its corner, **Copy code**, which copies the code and shows "Code copied" in a [snackbar](../components/snackbar/overview.md)
- **Block:** `::block{#b4m9}` places the block whose `@id` is `b4m9`. It's Markdown's directive syntax, so a tool that doesn't know it shows it as a plain line
- **Owner:** a block or a copy belongs to the page that places it, and is archived with the page. When a save leaves out a block's line, that block is archived too, so restoring an earlier version of the page brings it back. Anything that shows on every page is a [global](content-types.md#globals)
- **Same on every type:** a post and an app's content type, like a recipe, keep their text in `text` too
- **Template:** `::template{#u7r2}` places a copy of a [template](templates.md), a group of blocks saved to reuse. The `@id` is the copy's, and the copy names the template. Same directive syntax as `::block`
- **Same on the header, footer, and supporting pane:** each global keeps its content in `text`, with its blocks placed by `::block{#id}` lines, so the editor edits them like a page. A block belongs to the global that places it
- **Blocks in an app bar:** the header's blocks are [app bars](../components/app-bar/data.md#app-bar) and a navigation rail or sidebar block. Each app bar keeps its own blocks in `leading`, `center`, and `trailing`, written the same way. It's one level: those blocks place none

## Blocks

A block is an `ItemList`, a list of data. Cards, a carousel, a list, a table, and steps are all an `ItemList`.

| Field | Value |
| :--- | :--- |
| `itemListElement` | The items, in order |
| `blockType` | On an app's block: its name, like `events/agenda`. See [Name your block](blocks.md#name-your-block) |
| `componentType` | The Material 3 component and variant that shows the items |
| `columnSpan` | How many grid columns each item is wide |
| `breakpoints` | Changes from a breakpoint upward |
| `cardMedia` | How a card shows its entry's `image`: `Thumbnail`, a small avatar, or `Image`, the full image |
| `listMedia` | How a list row shows its entry's `image`: `Avatar`, `Image`, a square, or `Video`, a landscape thumbnail |
| `numberOfItemsShown` | How many entries a list or an expandable list shows before its **Show more** button |
| `supportingTextLines` | How many lines of supporting text a card or a list row shows, from `1` to `3`. The text is cut off at that line, and the data keeps all of it |
| `singleOpen` | `true` when an expandable list keeps only one row open at a time |
| `moreText` | The label of the text button that opens each card's `url` or detail view, like "Read more". Without it, the whole card is the link or opens the detail view |
| `url` | A path to a page with all the items |
| `itemListOrder` | `https://schema.org/ItemListOrderAscending` when the order is a sequence, like the steps of a process |
| `entryMode` | Which items the block reads: `static`, its own `itemListElement`, or `dynamic`, the `source`. Without it, `static` |
| `source` | Where the site reads the items from, like `/blog/`, when `entryMode` is `dynamic` |
| `numberOfItems` | How many items the site reads from the `source` |

A block stores no heading or intro. They're the page's own text, written right above the block:

- **Accessible name:** the site names the list for screen readers from the heading above it, with `aria-labelledby`. The blog block follows the same rule
- **No heading:** a block with no heading right above it has no name, which a list doesn't need

[Components](#components) lists each `componentType`, [Grids](../foundations/layout/grids-spacing/grids.md#column-span) describes `columnSpan`, and [Breakpoints](../foundations/layout/breakpoints/overview.md) describes `breakpoints`.

[Blocks](blocks.md#kinds-of-blocks) lists the five kinds of blocks, and which change into one another.

### Components

`componentType` is the component's name for the variant, written like a schema.org type name.

| Component | `componentType` |
| :--- | :--- |
| [Card](../components/card/overview.md) | `ElevatedCard`, `FilledCard`, `OutlinedCard` |
| [Carousel](../components/carousel/overview.md) | `MultiBrowseCarousel`, `UncontainedCarousel`, `UncontainedMultiAspectRatioCarousel`, `HeroCarousel`, `CenterAlignedHeroCarousel`, `FullScreenCarousel` |
| [List](../components/list/overview.md) | `StandardList`, `SegmentedList` |
| [Button group](../components/button-group/overview.md), or one [button](../components/button/overview.md) or [icon button](../components/icon-button/overview.md) | `StandardButtonGroup`, `ConnectedButtonGroup`, or with one entry the entry's own, like `FilledButton` or `StandardIconButton` |
| [Expandable list](../components/expandable-list/overview.md) | `StandardExpandableList`, `SegmentedExpandableList` |
| [Data table](../components/table/overview.md) | `DataTable` |
| [Tabs](../components/tabs/overview.md) | `PrimaryTabs`, `SecondaryTabs` |
| [Navigation rail](../components/navigation-rail/collapsed.md#as-a-block) | `NavigationRail` |
| [Navigation sidebar](../components/navigation-rail/expanded.md#as-a-block) | `NavigationSidebar` |
| [Steps](../components/steps/overview.md) | `Steps` |

- **Insert menu:** the editor offers each component as its own choice
- **Switching:** changing `componentType` keeps every field of every entry. A field the new component doesn't show comes back when you switch back
- **Media:** the insert menu offers one [Media](blocks/media/overview.md) block for images, videos, and other files. How several show is a layout of the block, like cards on the grid with `columnSpan`, or a carousel. See [Media in a card](../components/card/data.md#media-in-a-card)
- **Unnamed variant:** when a component has a variant without a name of its own, its value starts with `Outlined`, like `OutlinedCard`
- **Own component in code:** a variant can have its own component in the code, like the segmented list. It's still a variant, with one value and one page
- **Images:** images are entries too. Cards that show only an image go in the layout grid with `columnSpan`, and changing `componentType` makes them a carousel

### Where each part shows

Each component shows the parts of an entry in its own places. A `-` means the component keeps the part but doesn't show it, so it shows again when you change back.

| Component | Icon | Image or video | Avatar | `name` | `disambiguatingDescription` | `description` | Price | Unit | `url` | Buttons |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| List | Leading icon | Leading media | Leading avatar | Label text | Overline | Supporting text | Trailing text | - | Whole row | Trailing icon button, or a menu |
| Expandable list | Leading icon | Leading media | Leading avatar | Label text | Overline | The folded-out text | - | - | In the folded-out part | In the folded-out part |
| Card | Media | Media | Thumbnail, or full media | Headline | Subhead | Supporting text | Secondary line | With the price | Whole card | Action area, when the card has no `url` |
| Carousel | Media | The item | Thumbnail, or the full item | Brief text | Subhead | Supporting text | - | - | Whole item | Action area, when the item has no `url` |
| Data table | Media column | Media column | Circle in the media column | A column | A column | A column | A column | A column | On the `name` cell | Last column |

### Make a block dynamic

Any block that shows shared data can read its content from the site instead of storing it. An entries block reads entries, like the three newest posts. You choose Dynamic in the block's settings, which sets `entryMode` to `dynamic`, and its `source` points to where the content comes from. The block keeps its `itemListElement`, which it doesn't read while it is dynamic. See [Make a block dynamic](blocks.md#make-a-block-dynamic).

A `FilledCard` block that shows the three newest posts, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b7r2",
  "componentType": "FilledCard",
  "entryMode": "dynamic",
  "source": "/blog/",
  "numberOfItems": 3,
  "itemListOrder": "https://schema.org/ItemListOrderDescending"
}
```

- **An Entries block:** it changes into any Entries component, and its items' parts show as they do on stored entries
- **One look:** a read item has no `ListItem` of its own, so the look is set on the block and is the same for all of them
- **Choosing:** `source` picks the content type, a rule of the `filter` on `keywords` picks a tag, and `numberOfItems` picks how many. See [Make a block dynamic](blocks.md#make-a-block-dynamic)
- **One active:** a block stores both, and `entryMode` says which one it reads. `source`, `filter` and `numberOfItems` are read only when `entryMode` is `dynamic`
- **Never silent:** before you choose Dynamic for a block with stored entries, the editor asks, and the stored entries stay in the data, so choosing Static brings them back
- **What it reads:** a content type, like the blog's posts or an app's recipes, or one of its [collections](content-types.md#collections-categories-and-tags). A block with one is dynamic

## Entries

Every entry in a list is a `ListItem`, whatever component shows it. That holds for every block, including the blocks an app adds, so any block can change into another without losing data. An entry has two parts:

- **`ListItem`:** how the entry looks in the list
- **`item`:** what the content is

| Part | Field | Holds |
| :--- | :--- | :--- |
| `ListItem` | `position` | The entry's place in the list |
| `ListItem` | `icon` | A Material Symbols icon |
| `ListItem` | `containerColor` | The background's Material 3 color role, like `tertiary-container` |
| `ListItem` | `iconColor` | The icon's Material 3 color role, like `tertiary`, when the icon stands out |
| `ListItem` | `divider` | A line above the entry's buttons |
| `item` | `@type` | What the content is |
| `item` | `name` | The headline |
| `item` | `disambiguatingDescription` | The subhead, one short line |
| `item` | `description` | The supporting text, a short summary |
| `item` | `text` | The long text, in Markdown, that a card opens in its detail view |
| `item` | `url` | The page the entry opens |
| `item` | `image` | An image. A card shows it as a thumbnail or a full image, as the block's `cardMedia` says |
| `item` | `video` | A video |
| `item` | `offers` | The price, its currency, and its unit |
| `item` | `potentialAction` | The buttons, each with a `name`, a `target`, and a `componentType` for its kind, like `FilledButton` or `OutlinedButton` |

Every component reads these same fields. A field a component doesn't know is kept and published, but not shown.

[Item types](content-types.md#item-types) lists the types an `item` can have, [Price](content-types.md#price) describes `offers`, [Media](media.md) describes `image` and `video`, and [Color](#color) describes `containerColor` and `iconColor`.

### Color

- **Container color:** `containerColor` is the entry's background, the CSS `background-color`. Its value is one of the container colors in [Color pairs](#color-pairs). Only a filled card uses it. Elevated and outlined cards keep their Material 3 surface colors, and components without a container ignore it
- **Content color:** the CSS `color` of the text and icons isn't stored. It follows from the container color, the way the color roles pair them, so `tertiary-container` gets `on-tertiary-container`. Text stays readable, and the base theme keeps WCAG 2.2 AA contrast
- **Icon color:** `iconColor` is the one exception. An icon that should stand out takes its own color role

### Color pairs

A container color always comes with its content color, the pair Material 3 guarantees to be readable. The value is the container color's role name, so `tertiary-container` is stored and `on-tertiary-container` follows from it. A section's color takes the same values. No other value is allowed, and the site check refuses one.

| Container color | Content color | Quieter content color |
| :--- | :--- | :--- |
| `primary`, `secondary`, `tertiary`, `error` | `on-primary`, `on-secondary`, `on-tertiary`, `on-error` | None |
| `primary-container`, `secondary-container`, `tertiary-container`, `error-container` | `on-primary-container`, `on-secondary-container`, `on-tertiary-container`, `on-error-container` | None |
| `surface-dim`, `surface`, `surface-bright`, `surface-container-lowest`, `surface-container-low`, `surface-container`, `surface-container-high`, `surface-container-highest` | `on-surface` | `on-surface-variant` |
| `inverse-surface` | `inverse-on-surface` | `inverse-primary`, for actions |
| `primary-fixed`, `primary-fixed-dim` | `on-primary-fixed` | `on-primary-fixed-variant` |
| `secondary-fixed`, `secondary-fixed-dim` | `on-secondary-fixed` | `on-secondary-fixed-variant` |
| `tertiary-fixed`, `tertiary-fixed-dim` | `on-tertiary-fixed` | `on-tertiary-fixed-variant` |

- **Readable:** each pair is at least 4.5:1 in light and dark, at every contrast level
- **Roles only:** a color is never mixed or tinted from two roles. A card on a colored section is its own pair, or a surface pair
- **Cards in a section:** a section on a color other than a surface keeps the page's surface pair for the cards inside it, so their text stays readable. A filled card with a color of its own keeps that pair in any section, and its buttons, icons and links read on it. A card whose color equals its section's has no visible edge, so give it another

### References

An entry about a page or post points to it instead of copying it. Its `item` holds only the page's `@id`:

```json
{ "@type": "ListItem", "@id": "e7k2", "item": { "@id": "p8x2k" }, "containerColor": "tertiary-container" }
```

- **Always current:** the site reads the `name`, `description`, featured `image`, and `url` from the page's own row, so the entry always shows the page as it is now
- **Own look:** the `ListItem` keeps its own look, like `containerColor` and `icon`
- **Not about a page:** an entry like "Free delivery" keeps its own `name` and `description`
- **A page that is gone:** a page can't be archived while an entry links to it, so this happens only when something was left behind. The site leaves the entry out, and the site check reports it

## IDs

Everything in the database has an `@id`: each page, post, block, global, and media file, each entry inside a block, and each item in a list inside them, like an action in `potentialAction`, a choice in `valueOptions`, an answer or extra field in `additionalProperty`, and an old address in `previousUrls`. The editor assigns it on creation, and it never changes.

| Field | Holds | Changes |
| :--- | :--- | :--- |
| `@id` | A short ID from the editor, like `p8x2k` | Never |
| `url` | The address, like `/blog/vegan-lasagne/` | When the writer renames the page |

- **References:** they point to the `@id`, so renaming or moving a page never breaks them
- **An installed app:** its install record is a `SoftwareApplication` row, and the database assigns its `@id` when the app is installed or saved. The `@id` never changes, even when the app is updated or restored from a backup. `identifier` holds the Appstore's permanent id, and an app written for one site has none. See [Apps](../develop/apps.md)
- **Entries:** an entry keeps its `@id` when it moves, changes type, or its block changes component. Two writers' changes to the same block find the right entry by it, and [history](#drafts-and-history) shows what changed in each one
- **Published:** the JSON-LD turns each `@id` into the page's full address, so search engines never see the short ID
- **Old addresses:** when a `url` changes, the page keeps the old address in `previousUrls`, and the old address redirects to the new one. Each old address has its own `@id`, like an entry, so you can remove it or hand it to another page on its own:

```json
"previousUrls": [
  { "@id": "r7k2", "url": "/old-pricing/" },
  { "@id": "r8m4", "url": "/plans/" }
]
```

- **Always the final address:** a redirect goes straight to the page's current `url`, with one 301, never through another redirect. When a page moves twice, both old addresses point to where it is now
- **A new page wins:** when a new page takes an old address, that address shows the new page, and the old page drops it from `previousUrls`
- **Deleting a page** removes its redirects too, because they're part of its document

## Values

- **Plain values:** a name is a string, a date is an ISO 8601 date, and a price is a number
- **Addresses:** a path, like `/pricing/`
- **References:** an object with only the `@id` of what it points to, like `"author": { "@id": "u5n2" }` for a person or `"image": { "@id": "m3q7z" }` for an image
- **Status:** `creativeWorkStatus` is `Draft`, `Published`, or `Archived`

### Status

| State | Stored as |
| :--- | :--- |
| Draft | `creativeWorkStatus: Draft`, and the row's `published` column is empty. Not on the site |
| Published | `creativeWorkStatus: Published`, with `datePublished` now or in the past, and the live version in `published` |
| Scheduled | `creativeWorkStatus: Published`, with `datePublished` in the future. The site shows it from that moment |
| Unlisted | Published, with `unlisted: true`. Open at its address, but left out of lists, the sitemap, and the blog |
| Archived | `creativeWorkStatus: Archived`. Off the site and out of every list. Its address answers 410 Gone |

### Archive and delete

Removing anything archives it, whatever it is: a page, a post, an item, media, a block, a template, a layout, a content type, or an app. Nothing is deleted directly, so nothing is lost by mistake.

- **Archive:** the thing, its blocks, its revisions, and its old addresses stay, and **Restore** brings it all back as it was
- **Links first:** a link is anything that points at the thing by address or `@id`: a link in text, an entry's `item`, an `image`, a menu item. Before it archives, the editor opens a dialog that lists every link and every use, and **Archive** stays off until no link is left. A person changes or removes each link first. Clicking a link or a use opens the editor on that page, with that item selected. The MCP server's `archive_content` refuses in the same way and names the links
- **Uses are marked:** a use is where the thing is placed rather than linked to, like an app's block on a page, a copy of a template, or an item that has a layout. Archiving doesn't touch the page. Each block and copy that uses it is marked archived, with `archivedBy` naming the `@id` of what was archived. An archived app's code is left out of the next build, and pages skip the marked uses when they render, so nothing breaks. An item whose layout is archived keeps its `layout` and shows the default layout until the layout is restored. The data stays
- **Restore:** restoring the thing removes the marks, and everything returns in place, because nothing else was changed
- **A new page** can take an archived page's address, as it can an old address. It's a page of its own, with its own `@id`: **Restore** finds an archived page by its `@id` alone, so saving a page never brings one back, whatever its name or address. While another page has the address, Restore is refused until that page moves or is archived
- **Media** works the same way: archiving keeps the file, and a permanent delete removes it from file storage
- **Deleted after a time:** an archived thing is deleted for good after 30 days. The site setting `archiveKeptDays`, on the [`WebSite`](content-types.md#the-site-and-the-business), changes the number for one site, and `0` turns the deletion off. Each archived thing shows the day it will be deleted, and the editor warns the people with the `delete` permission before things are deleted. The task that publishes scheduled pages also runs this.
- **Deleted by hand:** a person with the `delete` permission can delete an archived thing at once, and this is how personal data, like an account or a booking, is erased. The editor first lists every place the thing is marked as a use and asks to confirm. Deleting removes those marked blocks and copies from their pages too, whether it's by hand or after the time. An assistant can archive, and only a person deletes by hand
- **A deleted thing is gone:** its blocks and revisions go with it, and so do its marked uses. Only an archived thing can be deleted

## Rows

Each page, post, block, global, and media record is one row in the site's database. A few columns hold what the site looks up, sorts, and filters by, and `data` holds the whole document as JSON, so a new field needs no change to the table:

| Column | Holds |
| :--- | :--- |
| `id` | The `@id`, which never changes. The primary key |
| `type` | The `@type`, like `WebPage`, `BlogPosting`, or `ItemList` |
| `url` | The address of a page, post, item with a page, or collection page, and unique. Empty for every other row: blocks, globals, settings, people, and messages. A block is reached through its page's address and its `@id`, like `/menu/#b4m9`. A block's own `url` field, like a list's page with all its items, stays in `data`. An archived page gives up its address here when a new page takes it, and `data` keeps it for Restore |
| `status` | `Draft`, `Published`, or `Archived`, from `creativeWorkStatus` |
| `date_published` | `datePublished`, for sorting and scheduling |
| `date_modified` | `dateModified` |
| `data` | The whole document as JSON, as every example on morpheme.dev shows it. The latest saved version, which the editor shows |
| `published` | The version that's live on the site, as JSON. Empty until the first publish |

Lists and references read these rows with SQL. A list reads only the fields it shows, like `json_extract(data, '$.name')`, and filters by the columns, so there's no separate index to keep in step.

- **Indexes:** on `type`, `status`, `date_published`, and `url`, the columns that lists, scheduling, and redirects filter by
- **Fields inside the JSON:** a field like a tag gets an index of its own only when a site's lists are measured as slow
- **Drafts:** a page that was never published has `status` `Draft` and an empty `published`, so no visitor sees it. While you edit a live page, the draft changes in `data`, and the live version stays in `published`
- **Scheduled:** a public read asks for `date_published` up to now. A task on the site runs every few minutes and hands the pages whose time has just come to [`gateway.deploy.update`](apps.md#the-deploy-contract)

### Public and private

Everything is a document with an `@id`, saved and read through the gateway's storage contract: content, globals, the site's settings, an app's settings, accounts, and what visitors create. Some documents and some fields are private, and the gateway's storage contract decides what each reader gets:

| Reader | Gets |
| :--- | :--- |
| A visitor, through the site | Published, public documents, without their private fields |
| A signed-in account | What its `role` allows, private documents and fields included |
| An app | What its [`permissions`](apps.md#permissions) in `app.json` allow |

The `@type` sets what's private:

| `@type` | Private |
| :--- | :--- |
| `Person` | `email`, `role`, and `identifier`, the sign-in provider's user ID |
| `SoftwareApplication` | The whole document: an app's install record and its settings |
| `Message` | The whole document: what a visitor sent through a form |
| An action a visitor creates, like `AgreeAction` for a cookie consent or `ReserveAction` for a booking | The whole document |

- **One rule for every reader:** the site, the editor, the MCP server, apps, and exports all read through the gateway's storage contract, so a private field never reaches the JSON-LD or a page
- **Apps:** an app's `app.json` lists the private types and fields it adds

### Drafts and history

A row keeps two versions, so you can edit a live page without changing the site:

- **Save:** writes `data` only. The site keeps showing `published`
- **Publish:** copies `data` into `published`, with the page's blocks and the media records it uses that were never published in the same transaction, and [`gateway.deploy.update`](apps.md#the-deploy-contract) makes the change show
- **History:** every save also adds a row to the `revisions` table, with its own `id`, the document's `@id` in `row_id`, the time in `saved_at`, who saved it in `saved_by`, an app as `app:` and its id, the whole document in `data`, and, for a scheduled change, the time to publish it in `publish_at`. An index on `row_id` and `saved_at` lists a document's history, newest first. To restore a revision, save it again
- **Only changed rows:** a save adds a revision only for the rows that changed. Blocks are rows of their own, so fixing one card stores that block, not the whole page
- **Scheduled change:** to change a live page from a date, like new prices from 1 January, you schedule a revision instead of publishing it. Its `publish_at` holds the time, and the live page and `data` stay as they are, so you can keep editing. At that time the site publishes the revision, as if you pressed **Publish** then. A page can have several scheduled changes, each with its own time, and a scheduled revision is kept until it's published or cancelled
- **Kept:** the site setting `revisionsKept`, on the [`WebSite`](content-types.md#the-site-and-the-business), says how many revisions of each document are kept. A save deletes older ones, so the people with the `settings` permission decide how much space history takes. The revisions apps saved and those people saved are counted apart, so an app's saves never push out a person's, and a document can hold up to twice the number. When the database passes 80% of its size limit, the editor offers a lower `revisionsKept` that brings it to 50%. See [Space](data.md#operations)
- **Default:** `revisionsKept` is 50 revisions of each document, Morpheme's choice. A block is a row of its own, so a revision stores one block, not a page, and 50 of them stay small. A site that edits one document very often can lower it
- **Everything with a row:** pages, posts, blocks, globals, layouts, and the site's settings in the `site` row each keep history, because each is a row. In the editor, every one of them has a **History** action
- **Not files:** an image or video file isn't versioned. A file is never overwritten: replacing an image uploads a new file and a new media record, so the old file stays until its record is deleted for good
- **Not a backup:** history lives in the same database, so a lost database takes it along. See [Backups](backups.md)

`revisions` is a table in the same database. The site never reads it, so it doesn't slow pages down, and a save and its revision commit together.

### Change sets

A change set groups the drafts of one piece of work, so a person reviews them together and publishes them in one step. An assistant that edits twelve pages saves them into one change set, and the person publishes the twelve or none.

A change set is a document of its own, a schema.org `UpdateAction`, as JSON in the `data` column of its row:

```json
{
  "@type": "UpdateAction",
  "@id": "c4w9",
  "name": "New spring prices",
  "agent": { "@id": "u5n2" },
  "actionStatus": "ActiveActionStatus",
  "startTime": "2026-12-17T09:30:00Z",
  "object": [{ "@id": "p8x2k" }, { "@id": "p3d1n" }]
}
```

- **Fields:** `name` is what a person reads in a list, `agent` is whoever started it, `object` lists the documents in it, and `startTime` is when it started
- **Status:** `ActiveActionStatus` while it's open, and `CompletedActionStatus`, with an `endTime`, once it's published
- **Saving into one:** a `save` can name a `changeSet`. The drafts are saved as usual, each with its own revision, and each document is added to `object`. A document is in one open change set at a time, and a save into another one is refused with the name of the set that holds it
- **Publishing:** `publish` with a change set's `@id` publishes every document in it in one transaction, with their blocks and new media. Either the site shows all of them, or none. It needs the `publish` permission, and the same rights over each document as publishing it alone
- **Discarding:** a person with the rights to publish it, or its `agent`, can discard a set. The gateway's storage code saves each document's revision from before the set as a new revision, archives the documents the set created, and archives the set. Nothing is deleted
- **Not scheduled:** a change set publishes when a person publishes it. A scheduled change belongs to one document, as [Scheduled change](#drafts-and-history) says
- **Reading:** `get` and `list` read a change set like any other document, with `@type` `UpdateAction`. The MCP server's `list_change_sets` and `publish_change_set` are these operations

No new operation: `save`, `publish`, `get`, `list`, and `archive` of the [storage contract](data.md#operations) serve change sets too, so every storage provider already does.

## Published data

The site writes schema.org JSON-LD for each page from the stored data:

- Paths become full addresses, and each `@id` becomes the full address of what it names
- A reference becomes the full object, so `"author": { "@id": "u5n2" }` becomes a `Person`, and an image reference a full `ImageObject`
- `componentType`, `columnSpan`, `breakpoints`, `icon`, `containerColor`, `iconColor`, and `divider` are left out, because they say how a block looks, not what the content is
- `source` is left out. The entries the site read from it are written as `itemListElement`
- A [template](templates.md) copy is published as what it shows: the page's JSON-LD holds the resolved blocks, and `isBasedOn` is left out. The template and the copy have no JSON-LD of their own
- `unlisted` is left out. An unlisted page's JSON-LD is still published on the page itself
- `shareImage` is left out. It's only for the `og:image` tag
- `decorative` is left out. The image is still published, without a description
- `focalPoint` is left out, because it says how an image is cropped, not what it shows
- `seoTitle`, `seoDescription`, `shareTitle`, `shareDescription`, `canonicalUrl`, `noindex`, and `nofollow` are left out. They only fill the page's `title`, `meta`, and `link` tags
- `focusKeyword` and `relatedKeywords` are left out, so search engines never mistake them for the tags in `keywords`
- A field the `item`'s `@type` doesn't take in schema.org, like `offers` on a `Thing`, is left out too. It stays stored
- An Entries block whose items are all plain `Thing`s without a `url`, like a size chart, is left out. It says nothing a search engine can use

## Deviations from schema.org

schema.org describes what content is, not how it looks or how the editor treats it. For that, Morpheme adds seventy-seven fields of its own, named in schema.org's style, uses `additionalProperty` on every type, and uses `video` and `isBasedOn` on more types than schema.org does. None of them is published:

| Field | Value | Why |
| :--- | :--- | :--- |
| `blockType` | On an app's `ItemList` or other block: its name, `<app>/<block>` | schema.org names a kind of thing with a `…Type` field, but has none for the block that shows it |
| `componentType` | Material 3's name for the component and variant | schema.org names a kind of thing with a `…Type` field, like `contactType` or `serviceType`, but `ItemList` has none |
| `columnSpan` | On the `ItemList`: how many of Material 3's grid columns each entry is wide | schema.org has no field for how a list is laid out |
| `cardMedia` | On the `ItemList`: whether a card shows its image as a `Thumbnail` or an `Image`, Material 3's names for the two card elements | schema.org has no field for how a list is laid out |
| `listMedia` | On the `ItemList`: whether a list row leads with an `Avatar`, an `Image`, or a `Video` thumbnail, Material 3's names for a list's leading elements | schema.org has no field for how a list is laid out |
| `numberOfItemsShown` | On the `ItemList`: how many entries show before **Show more** | schema.org's `numberOfItems` is how many the list has, not how many it shows |
| `supportingTextLines` | On the `ItemList`: how many lines of supporting text a card or list row shows before it's cut off, Material 3's "one to three lines" | schema.org has no field for how many lines a text shows |
| `singleOpen` | On the `ItemList`: an expandable list keeps only one row open at a time | schema.org has no field for how a list behaves |
| `moreText` | On the `ItemList`: the label of a card's text button to its `url` or detail view | schema.org has no field for a button's label on a list |
| `breakpoints` | On the `ItemList`, an app bar, and the header, footer, and supporting pane globals: the changes from a Material 3 breakpoint upward | schema.org has no field for screen sizes |
| `nesting` | On the navigation sidebar block: how a page's sub-pages show, `DrillDown` or `FoldOut` | schema.org has no field for how a menu shows its levels |
| `tabs` | On the navigation sidebar block: `Rail`, its top-level items show as tabs at the top of the rail | schema.org has no field for how a menu groups its items |
| `side` | On the navigation sidebar block: `Leading` or `Trailing`, the edge the sidebar sits on | schema.org has no field for the edge a block sits on |
| `sortable` | On the data table `ItemList`: `true` lets a visitor sort its rows by column | schema.org has no field for how a list behaves |
| `scrollEffect` | On a block: how it moves as the page scrolls, `None`, `Reveal`, or `Parallax` | schema.org has no field for how an element moves on scroll |
| `header` | On the `WebSite`: the default header, and on a page or layout: the header it shows instead, as a reference like `{ "@id": "h4m7" }` | schema.org's `WPHeader` is a part of a page, but it has no field that picks one |
| `leading`, `center`, `trailing` | On an app bar: the Markdown of its three areas | schema.org has no fields for the areas of a header |
| `centerAlignment` | On an app bar: where the center's blocks sit, `Leading`, `Center`, or `Trailing` | schema.org has no field for alignment |
| `showLogo`, `showName`, `showSubtitle` | On a Site title block: `false` leaves that part out | schema.org has no field for which parts a block shows |
| `showIcons` | On a Tabs block: `false` leaves the icons off the tabs and submenus | schema.org has no field for which parts a block shows |
| `dropDowns` | On a Tabs block that shows a menu: `true` gives items with sub-pages a submenu | schema.org has no field for how a menu shows its levels |
| `opensInNewTab` | On a menu item: `true` opens its page or address in a new tab | schema.org has no field for how a link opens |
| `readingProgress` | On the header: `true` shows a bar that fills as the page scrolls | schema.org has no field for how the header behaves on scroll |
| `scrollBehavior` | On an app bar: how it behaves when the page scrolls, `Sticky`, `Static`, or `HideOnScroll` | schema.org has no field for how an element behaves on scroll |
| `imageOpensIn` | On the `ItemList`: how an entry's image opens when a visitor chooses it, `none`, `lightbox`, `gallery`, a page of schema.org's `ImageGallery`, or `link`, the entry's `url`. Without it, the theme's default applies, and a way the theme doesn't provide falls back to `gallery` | schema.org has no field for how a list opens its images |
| `supportingPane` | On a layout: `true` when its pages can show the supporting pane | schema.org has no field for where a page may show an aside |
| `entryMode` | On the `ItemList`: which items it reads, `static` or `dynamic` | schema.org has no field for where a list gets its items from |
| `source` | On the `ItemList`: where the site reads the entries from, like `/blog/`, or one document's `@id` | schema.org has no field for filling a list from other content |
| `filter` | On the `ItemList`: the rules that choose which items of the `source` it shows, each a field, a comparison, and a value, and whether all or any must match | schema.org has no field for choosing items by rules |
| `filterBy` | On the `ItemList`: which field its filter chips show, `keywords` or `category`. Without it, the block shows no filter chips | schema.org has no field for filtering a list on the page |
| `openOn` | On a promotion: when it opens, `time`, `scroll`, `exit`, or `button` | schema.org has no field for when an element shows |
| `openAt` | On a promotion: the seconds for `time`, or the percent scrolled for `scroll` | schema.org has no field for when an element shows |
| `valueOptions` | On a form field: a radio button field's choices, each with its own `@id` and its label in `name` | schema.org's `PropertyValueSpecification` has no field for a list of choices |
| `layoutFor` | On a layout: what its pages show, like `BlogPosting`, `Product`, or `CollectionPage` | schema.org has no field for a page that lays out other pages |
| `layout` | On an item with a page: the layout it uses, as a reference like `{ "@id": "l4k8" }`. Without it, the item uses its type's default | schema.org has no field for the layout a page uses |
| `unlisted` | On a page or post: open at its address, but left out of lists and the sitemap | schema.org has no field for hiding a page from lists |
| `shareImage` | On a page or post: the image social media shows | schema.org lists all of a page's images in `image`, without saying which one is for sharing |
| `decorative` | On an image's record or use: the image only decorates, so its alt text is empty | schema.org has no field for it |
| `focalPoint` | On an image's use: the point the site crops around, like `[0.5, 0.2]` | schema.org has no field for cropping |
| `seoTitle` | On a page or post: the title a search result shows, when it differs from `name` | schema.org's `alternativeHeadline` is a secondary title of the work, not the title of its search result |
| `seoDescription` | On a page or post: the snippet a search result shows, when it differs from `description` | schema.org's `abstract` summarizes the work, and isn't the text of its search result |
| `shareTitle` | On a page or post: the title social media shows, when it differs from `name` | schema.org has no field for the title a share shows, like `shareImage` for its image |
| `shareDescription` | On a page or post: the text social media shows, when it differs from `description` | schema.org has no field for the text a share shows, like `shareImage` for its image |
| `canonicalUrl` | On a page or post: a URL, the address search engines keep when the same content is at more than one | schema.org's `url` is where the page is, not which copy search engines keep |
| `noindex` | On a page or post: `true`, a Boolean, asks search engines to leave the page out of their results | schema.org has no field for asking search engines to skip a page |
| `nofollow` | On a page or post: `true`, a Boolean, asks search engines not to follow the page's links | schema.org has no field for asking search engines to skip a page's links |
| `focusKeyword` | On a page or post: the word the SEO check looks for | It's an instruction to the editor, not a fact about the content |
| `relatedKeywords` | On a page or post: more words that link to it from other pages | It's an instruction to the editor, not a fact about the content |
| `containerColor` | On a `ListItem` or an app bar: the background's container color from [Color pairs](#color-pairs), like `tertiary-container` | schema.org's `color` is a product's own color, not a background |
| `iconColor` | On a `ListItem`: the icon's Material 3 color role, like `tertiary` | schema.org's `color` is a product's own color |
| `divider` | On a `ListItem`: a line above the entry's buttons | schema.org has no field for how an entry looks |
| `icon` | On a `ListItem` or a menu item: the name of a [Material Symbols](https://fonts.google.com/icons) icon, like `rocket_launch` | schema.org has no field for an icon |
| `theme` | On the `WebSite`: the id of the site's theme, like `material` | It's an instruction to the CMS, not a fact about the content |
| `previousUrls` | On a page or post: its old addresses, each with its own `@id` and `url`, which redirect to its `url` | It's an instruction to the site, not a fact about the content |
| `revisionsKept` | On the `WebSite`: how many revisions of each document are kept, people's and apps' each | It's an instruction to the CMS, not a fact about the content |
| `backupsKept` | On the `WebSite`: how many encrypted exports a backup destination keeps | It's an instruction to the CMS, not a fact about the content |
| `archiveKeptDays` | On the `WebSite`: how many days an archived thing is kept before it's deleted, 30 by default, and `0` for never | It's an instruction to the CMS, not a fact about the content |
| `archivedBy` | On a block or a copy: the `@id` of the app, template, or other thing whose archiving marked it, so restoring that thing removes the mark | schema.org has no field for it |
| `backupPublicKey` | On the `WebSite`: the public key that encrypts the exports | It's an instruction to the CMS, not a fact about the content |
| `permissions` | On a `Role`: what a person with the role may do, like `publish` | schema.org's `Role` has no field for permissions |
| `tokenHash` | On an automation: the hash of its access token, so the token itself is never stored. Private | schema.org has no field for a credential, and Morpheme keeps only its hash |
| `messagesKeptDays` | On the `WebSite`: how many days a sent form's `Message` is kept | It's an instruction to the CMS, not a fact about the content |
| `additionalProperty` on any type | A field the type doesn't have, each a `PropertyValue`, like a table's extra column, a content type's extra field, or a sent form's answer on a `Message`. Where schema.org lists `additionalProperty`, like on `Product` and `Place`, it's no deviation and is published | schema.org has `additionalProperty` only on some types, like `Product` and `Place`, not on `Thing`, `Message`, or `Recipe` |
| `activeColorScheme` | On the `WebSite`: the color scheme the site uses, as a reference like `{ "@id": "c8m2" }` to a `ColorScheme` row. Morpheme's choice, because `colorScheme` reads as CSS `color-scheme` | It's an instruction to the theme, not a fact about the content |
| `colorSource` | On a `ColorScheme`: the source color its roles are made from, like `#1a73e8` | It's an instruction to the theme, not a fact about the content |
| `variant` | On a `ColorScheme`: the style the roles are made in, `tonalSpot`, `neutral`, `vibrant`, or `expressive`. Without it, `tonalSpot` | It's an instruction to the theme, not a fact about the content |
| `harmony` | On a `ColorScheme`: `custom` when you choose the secondary and tertiary colors yourself. Without it, the `variant` makes them | It's an instruction to the theme, not a fact about the content |
| `secondary`, `tertiary` | On a `ColorScheme` with `harmony` `custom`: the colors, like `#c9bc4d`, the secondary and tertiary roles are made from | It's an instruction to the theme, not a fact about the content |
| `kept` | On a `ColorScheme` with `harmony` `custom`: `["primary"]` keeps the primary color even where it is hard to read on the surfaces | It's an instruction to the theme, not a fact about the content |
| `sourceLocked` | On a `ColorScheme` without `harmony` `custom`: `true` when the source color is locked. Choosing a new source color removes it | It's an instruction to the theme, not a fact about the content |
| `colors` | On a `ColorScheme`: every color role, as `{ "light": { … }, "dark": { … } }`, by the role's camelCase name, like `onPrimaryContainer`, at standard contrast | schema.org's `color` is a product's own color, and a scheme holds a whole set of roles |
| `tokenValues` | On the `WebSite`: design tokens the site changes, by name, like `{ "--mo-sys-shape-corner-large": "24px" }`. Only Material 3 token names are accepted, and each value must fit the token's type | It's an instruction to the theme, not a fact about the content |
| `isBasedOn` on a block | On a block of a [template](templates.md) copy: the template's block that it replaces on that copy | schema.org lists `isBasedOn` on creative works and products, not on an `ItemList` |
| `video` on any `item` | A `VideoObject` | schema.org has `video` only on creative works like `BlogPosting`, not on `Thing` or `Product` |

## Read more

- [Content types](content-types.md), for the type of each page, post, item, global, and `item`, and for prices
- [Media](media.md), for images, videos, and their media records
- [Layout](../foundations/layout/layout-overview/overview.md), for the grid, breakpoints, and how a page's parts are placed
- [Blocks](blocks.md), for each kind of block and how to make one
- [Templates](templates.md), for blocks you save once and reuse
- [ItemList](https://schema.org/ItemList) and [ListItem](https://schema.org/ListItem) on schema.org
- [Style guide](https://m3.material.io/foundations/content-design/style-guide) in Material 3, the writing style of this page

## What's missing

- A check of the default of 50 for `revisionsKept`, by the test of a busy site in [Data](data.md#whats-missing).

## Open questions

- How long before a deletion the editor warns, and who is told when nobody with the `delete` permission signs in.
