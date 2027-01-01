# Card

What a card stores and reads: its names, values, and fields

A card block is one `ItemList` document. This page lists every name it stores and the fields a card reads.

## Block

Store these names and values exactly. The site, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `ElevatedCard`, `FilledCard`, `OutlinedCard`, or `PlainCard` |
| `itemListElement` | List of `ListItem` | One of this or `source` | The entries, in order |
| `source` | Path | One of this or `itemListElement` | Where the site reads the entries from, like `/blog/` |
| `numberOfItems` | Number | No | How many entries the site reads from `source`, like `3` |
| `supportingTextLines` | Number | No | How many lines of supporting text a card shows, `1`, `2`, or `3`. The default is `2`, or all of them on a plain card, and the headline doesn't count toward them |
| `cardMedia` | Text | No | `Thumbnail`, a small avatar, or `Image`, the full image |
| `mediaPlacement` | Text | No | Where a card's image or video sits: `Top`, `Leading`, or `Trailing`. Without it, `Top`. See [Media at the side](#media-at-the-side) |
| `moreText` | Text | No | The label of the text button that opens each card's `url` or detail view, like `Read more` |
| `columnSpan` | Number | No | How many grid columns each card spans. The default is `4` |
| `imageOpensIn` | Text | No | How a card's image opens when a visitor chooses it: `none`, `lightbox`, `gallery`, or `link`. `none` opens nothing, `lightbox` opens it in the [lightbox](../carousel/full-screen.md#lightbox), `gallery` opens a full-screen gallery page, and `link` follows the entry's `url`. Without it, the theme's default applies, and a theme that doesn't provide the chosen way opens the gallery page. See [Themes](../../develop/themes.md#defaults-a-theme-sets). A card with a `url` follows its `url`, or opens its detail view when it has a `text`, instead |
| `breakpoints` | Object | No | What changes from a breakpoint up, like `{ "large": { "cardMedia": "Image" } }` |

The `type` column of the block's row is `ItemList`. See [Rows](../../data/documents-and-ids.md#rows) and [Deviations from schema.org](../../data/schema-org-differences.md#deviations-from-schemaorg).

## Entry

Every entry is a `ListItem` with an `item` that holds its content.

| Name | On | Type | Required | Value |
| :--- | :--- | :--- | :--- | :--- |
| `@type` | `ListItem` | Text | Yes | `ListItem` |
| `@id` | `ListItem` | ID | Yes | A short ID, like `e1a7` |
| `position` | `ListItem` | Number | Yes | The entry's place in the list, starting at `1` |
| `item` | `ListItem` | Object | Yes | The content, with the most specific `@type` it is, like `Thing`, `Product`, or `BlogPosting`. An entry about a page or post holds only its `@id`, like `{ "@id": "p8x2k" }` |
| `icon` | `ListItem` | Text | No | The name of a Material Symbols icon, like `shield` |
| `iconColor` | `ListItem` | Text | No | A Material 3 color role, like `tertiary` |
| `containerColor` | `ListItem` | Text | No | A container color from [Color pairs](../../data/entries-and-item-types.md#color-pairs), like `tertiary-container`. Only the filled card uses it |
| `divider` | `ListItem` | Boolean | No | A line above the entry's buttons |
| `name` | `item` | Text | See below | The headline, as plain text |
| `disambiguatingDescription` | `item` | Text | No | The subhead, one short line |
| `description` | `item` | Text | No | The supporting text, a short summary as plain text |
| `text` | `item` | Text | No | The long text, in Markdown, that the detail view shows |
| `image` | `item` | Reference | See below | A reference to a media record, like `{ "@id": "m1fa" }` |
| `video` | `item` | `VideoObject` | See below | The video of a card that's about something else, like a `Recipe` with a video. When the card is the video itself, the `item` is a `VideoObject` and has no `video`. See [Media](../../develop/media.md#every-video-is-a-videoobject) |
| `url` | `item` | Path | No | A path, like `/speed/` |
| `potentialAction` | `item` | List of actions | No | The buttons, each with `name`, `target`, and a button `componentType` |

An `item` needs at least one of `name`, `image`, or `video`.

## Example

An outlined card block with two entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b4m9",
  "componentType": "OutlinedCard",
  "supportingTextLines": 2,
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1a7",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Fast",
        "description": "Pages are served from the edge.",
        "image": {
          "@id": "m1fa",
          "description": "A runner crossing a finish line"
        },
        "url": "/speed/"
      }
    },
    {
      "@type": "ListItem",
      "@id": "e2c4",
      "position": 2,
      "icon": "shield",
      "item": {
        "@type": "Thing",
        "name": "Safe",
        "description": "There's no plugin to attack.",
        "text": "A site has no plugins to update, so there's nothing for an attacker to find.\n\n## What runs\n\nOnly the pages and the apps you install."
      }
    }
  ]
}
```

## Fields

A card reads the entry's `ListItem` and its `item`. See [Data model](../../data/overview.md).

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | `item` | The headline |
| `disambiguatingDescription` | `item` | The subhead |
| `description` | `item` | The supporting text, cut off after the block's `supportingTextLines` |
| `offers` | `item` | The price, in the secondary line after the subhead, with its currency and unit. An `item` whose type takes no price shows none |
| `text` | `item` | The detail view's content. A card with a `text` opens it |
| `image` | `item` | The media: a thumbnail or the full image, as the block's `cardMedia` says. See [Breakpoints](../../foundations/layout/breakpoints/overview.md#block-breakpoints) |
| `video` | `item` | The media |
| `icon`, `iconColor` | `ListItem` | The media: a Material Symbols icon in its color role |
| `url` | `item` | The whole card links to it |
| `moreText` | `ItemList` | The label of the text button that opens the `url` or the detail view. With it, the card isn't a link and doesn't open |
| `potentialAction` | `item` | The buttons in the action area, when the card has no `url` |
| `divider` | `ListItem` | A line above the buttons |
| `containerColor` | `ListItem` | The filled card's container color. Text and icons take the matching content color. Elevated and outlined cards keep their surface colors, and a plain card has none |

A card never drops data it doesn't show:

- A card with a `url` keeps its buttons without showing them, because the whole card is one link
- In a block with `moreText`, a card with a `url` shows a text button with that label
- The supporting text keeps every line of `description` when it's cut off. Only what shows on the card changes

### Detail view

A card with a `text` opens a detail view when a visitor chooses it. The detail view is a [dialog](../dialog/overview.md) that shows the whole entry. It has no transition of its own: it opens the way any dialog does.

- **Address:** the card is a link to the entry's own `url`, whose page shows the entry's media, headline, subhead, `text`, and buttons. An entry with a `text` and no `url` gets a page of its own, and that page's address is its `url`, so a card has one address for the dialog and for the link
- **With JavaScript:** choosing the card loads the main content of that page and shows it in the dialog instead of leaving the page. This is one request when a visitor opens a card, and it's the only cost: the long text isn't in the page, so the page stays small
- **Without JavaScript:** the link works as it is and opens the entry's page
- **At the compact breakpoint:** a [full-screen dialog](../dialog/full-screen.md)
- **From the medium breakpoint up:** a [basic dialog](../dialog/basic.md) over the page, which scrolls inside when the text is long
- **Content:** the entry's media at full size, its headline and subhead, its `text` as Markdown, and its buttons from `potentialAction`. A card with a `text` shows no buttons of its own, because it's one link, so the buttons sit in the detail view
- **Close:** a close icon button in the dialog's header, and Escape. Focus returns to the card that opened it
- **`moreText`:** in a block with `moreText`, a card with a `text` shows a text button with that label that opens the detail view the same way, and the card itself isn't a link
- **Without a `text`:** an entry with a `url` is a link, an entry with buttons holds them, and an entry with neither is a card that doesn't open

See [Detail view markup](code.md#detail-view-markup).

### Media at the side

`mediaPlacement` puts the full image or the video of each card above or beside its text:

- **`Top`:** the media is above the text
- **`Leading`:** it's before the text: on the left, or on the right in a right-to-left language
- **`Trailing`:** it's after the text: on the right, or on the left in a right-to-left language
- **Narrow windows:** below the expanded breakpoint the media is on top, whatever the value
- **Larger windows:** `breakpoints` can change it from the expanded breakpoint up, like `{ "large": { "mediaPlacement": "Top" } }`
- **In a frame:** on an elevated, filled, or outlined card, the media fills the card's side from edge to edge
- **Not for icons and thumbnails:** they stay where they are

### Cards on the grid

Cards sit on the grid. By default a card spans 4 columns: one card per row on a compact window, two on a medium window, and three on an expanded window or wider.

A card whose `item` has only an `image` or a `video`, or is itself an `ImageObject` or a `VideoObject`, shows only its media. Set `columnSpan` to place it in the layout grid. See [Grid](../../foundations/layout/grids-spacing/grids.md#column-span).

### Media in a card

A [Media](../../develop/blocks/media/overview.md) block is a card block of media, on the grid, that opens each image full size. It builds on the card, so a writer can change it to any other component and back without losing an entry.

- **Entries:** each is a `ListItem` whose `item` is an `ImageObject` or a `VideoObject`, with its `description` as the alt text and `caption` as the line under the image. See [Media](../../develop/media.md)
- **Grid:** the cards keep their image's own proportions and sit in the columns without gaps under the shorter ones. `columnSpan` is `2` in a new block of images, which gives 2 per row at compact and 4 at medium
- **Opening:** `imageOpensIn` says how a chosen image opens, and without it the theme's default applies. In the [lightbox](../carousel/full-screen.md#lightbox), the other images of the block follow in order
- **Logos:** a row of customer or partner logos is the same block with `imageOpensIn` set to `link` and each entry's `url` set to the customer's site
- **Filter:** `filterBy` set to `keywords` adds filter chips above the images, and the lightbox then follows the images that show. See [Layout](../../foundations/layout/grids-spacing/grids.md#column-span)

A Media block of two images, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "g7q2",
  "componentType": "FilledCard",
  "columnSpan": 2,
  "imageOpensIn": "lightbox",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "g7q3",
      "position": 1,
      "item": { "@type": "ImageObject", "@id": "m2k4", "description": "Fishing boats in the old harbor", "caption": "The harbor at dawn", "keywords": ["harbor"] }
    },
    {
      "@type": "ListItem",
      "@id": "g7q5",
      "position": 2,
      "item": { "@type": "ImageObject", "@id": "m2k8", "description": "Stalls on the market square", "caption": "The market square", "keywords": ["market"] }
    }
  ]
}
```

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../data/overview.md), for `ItemList`, `ListItem`, and `componentType`
- [Saving](../../data/reading-and-saving.md#saving), for how a block is saved
- [ItemList](https://schema.org/ItemList) and [ListItem](https://schema.org/ListItem) on schema.org, for the types behind a block and its entries

## What's missing

- The gallery page that `imageOpensIn` set to `gallery` opens
- Whether an image entry that has a `url` opens its `url` or the lightbox when the block's `imageOpensIn` is `lightbox`. It follows its `url`, because a card with a `url` is one link

## Open questions

None.
