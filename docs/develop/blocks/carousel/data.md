# Carousel block

What the carousel block stores and reads: its names, values, and fields

## Block

Store these names and values exactly. The frontend, themes, and apps read them by these names, and the gateway's storage contract stores them the same way on every service.

| Name | Type | Required | Value |
| :--- | :--- | :--- | :--- |
| `@type` | Text | Yes | `ItemList` |
| `@id` | ID | Yes | A short ID from the editor, like `b4m9`. It never changes, and it's also the `id` column |
| `componentType` | Text | Yes | `MultiBrowseCarousel`, `UncontainedCarousel`, `UncontainedMultiAspectRatioCarousel`, `HeroCarousel`, `CenterAlignedHeroCarousel`, `FullScreenCarousel` |
| `itemListElement` | List of `ListItem` | When `entryMode` is `static` | The entries, in order |
| `entryMode` | Text | No | `static` reads `itemListElement`, `dynamic` reads `source`. Without it, `static` |
| `source` | Path | When `entryMode` is `dynamic` | Where the frontend reads the entries from, like `/blog/`. See [Make a block dynamic](../../blocks.md#make-a-block-dynamic) |
| `numberOfItems` | Number | No | How many entries the frontend reads from `source`, like `3` |
| `imageOpensIn` | Text | No | How an item's image opens: `none`, `lightbox`, `gallery`, or `link`. Without it, the theme's default applies |
| `url` | Path | No | A path to a page with all the entries |
| `breakpoints` | Object | No | The changes from a breakpoint upward, like another `componentType` on wider screens |

The `type` column of the block's row is `ItemList`. See [Rows](../../../data/documents-and-ids.md#rows).

## Entries

Each entry is a `ListItem` with an `item`, as the [Carousel data](../../../components/carousel/data.md) tab lists.

## Example

```json
{
  "@type": "ItemList",
  "@id": "b3c8",
  "componentType": "MultiBrowseCarousel",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1d2",
      "position": 1,
      "item": {
        "@type": "Thing",
        "name": "Harbor",
        "image": {
          "@id": "m1fa",
          "description": "Fishing boats in the old harbor"
        }
      }
    },
    {
      "@type": "ListItem",
      "@id": "e2d5",
      "position": 2,
      "item": {
        "@type": "Thing",
        "name": "Market",
        "image": {
          "@id": "m2kb",
          "description": "Stalls on the market square"
        }
      }
    }
  ]
}
```

## Dynamic

The three newest posts as a hero carousel, as JSON in the `data` column of its row. A dynamic block reads `source`, and keeps its own entries for when it is static again:

```json
{
  "@type": "ItemList",
  "@id": "b3c9",
  "componentType": "HeroCarousel",
  "entryMode": "dynamic",
  "source": "/blog/",
  "numberOfItems": 3,
  "itemListOrder": "https://schema.org/ItemListOrderDescending"
}
```

## What it reads

- Each entry's own fields, as the [Carousel data](../../../components/carousel/data.md) tab lists them
- A content type, a collection, or a `page:` or `site:` source

## Read more

- [Overview](overview.md), [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the tabs of this block
- [Blocks](../../blocks.md), for the kinds of blocks and how to make one
- [Make a block dynamic](../../blocks.md#make-a-block-dynamic), for `entryMode`, `source`, and `filter`

## What's missing

- The gallery page that `imageOpensIn` set to `gallery` opens

## Open questions

None.
