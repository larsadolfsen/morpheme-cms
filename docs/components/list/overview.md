# List

A list block shows each entry of an `ItemList` as a row, in one of two styles: standard or segmented.

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service:

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `ItemList` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `ItemList` | schema.org, [ItemList](https://schema.org/ItemList) |
| `@id` | A short ID from the editor, like `b7k3`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `StandardList` or `SegmentedList` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `itemListElement` | The entries, in order. Each is a `ListItem` with its own `@id`, its `position`, and its `item` | schema.org, [ItemList](https://schema.org/ItemList) |
| `listMedia` | `Avatar`, `Image`, a square, or `Video`, a landscape thumbnail | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `numberOfItemsShown` | How many entries show before the **Show more** button, like `3` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `columnSpan` | How many grid columns each row is wide. Without it, the full width | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `breakpoints` | The changes from a breakpoint upward, like `listMedia` or `numberOfItemsShown` for larger windows | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `source` | Where the site reads the entries from, like `/blog/`, instead of `itemListElement` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `numberOfItems` | How many entries the site reads from `source`, like `3` | schema.org, [ItemList](https://schema.org/ItemList) |
| `icon` | On the `ListItem`: the name of a Material Symbols icon, like `bolt` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `iconColor` | On the `ListItem`: a Material 3 color role, like `tertiary` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `containerColor` | On the `ListItem`: a Material 3 color role, like `tertiary-container` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `item` | On the `ListItem`: the content, with the most specific `@type` it is, like `Thing`, `Product`, or `BlogPosting`. An entry about a page or post holds only its `@id`, like `{ "@id": "p8x2k" }` | schema.org, [ListItem](https://schema.org/ListItem) |
| `name` | On the `item`: the label text, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `disambiguatingDescription` | On the `item`: the overline, one short line | schema.org, [Thing](https://schema.org/Thing) |
| `description` | On the `item`: the supporting text, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `image` | On the `item`: a reference to a media record, like `{ "@id": "m3q7z" }` | schema.org, [Thing](https://schema.org/Thing) |
| `video` | On the `item`: a `VideoObject` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `offers` | On the `item`: the price: `price`, a number like `19`, `priceCurrency`, an ISO 4217 code like `EUR`, and `priceSpecification.unitText`, like `per month` | schema.org, [Product](https://schema.org/Product) |
| `url` | On the `item`: a path, like `/speed/` | schema.org, [Thing](https://schema.org/Thing) |
| `potentialAction` | On the `item`: the buttons, each with `name`, `target`, and a button `componentType` | schema.org, [potentialAction](https://schema.org/potentialAction) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-list`, with `mo-block-list` on the block |
| Variant classes | Standard list: none<br>Segmented list: `mo-list__segmented` |
| Tokens | `--mo-comp-list-*` |

## Example

A `StandardList` block with 2 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b7k3",
  "componentType": "StandardList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e1a7",
      "position": 1,
      "icon": "bolt",
      "item": {
        "@type": "Thing",
        "name": "Fast",
        "description": "Pages are served from the edge.",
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
        "url": "/security/"
      }
    }
  ]
}
```

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Standard list](standard.md) | `StandardList` |
| [Segmented list](segmented.md) | `SegmentedList` |

The two values are the two styles of the expressive list. The styles are a visual choice: changing `componentType` between them changes only how the rows look.

## Add a list

1. In the editor, open the insert menu and choose **List**.
2. In the block's settings, choose a variant.

To add one from code or AI, save a block with one of the `componentType` values above. See [Saving](../../develop/data.md#saving).

## Markup

A list is a `ul`, named by the heading right above the block. A row with a `url` is an `a`, and a row without one is a `div`:

```html
<h2 id="features">Features</h2>
<ul class="mo-list mo-is-not-prose mo-block-list" aria-labelledby="features">
  <li>
    <a class="mo-list__item-container mo-list__item-two-line" href="/speed/">
      <span class="mo-list__item-leading mo-list__item-leading-icon">…</span>
      <span class="mo-list__item-content">
        <span class="mo-list__item-headline">Fast</span>
        <span class="mo-list__item-supporting">Pages are served from the edge.</span>
      </span>
    </a>
  </li>
</ul>
```

Each variant page has the full markup and the tokens a theme fills.

## Fields

A list reads the entry's `ListItem` and its `item`, as [Data model](../../foundations/data-model.md) describes:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `icon`, `iconColor` | `ListItem` | The leading icon |
| `image` | `item` | The leading avatar, image, or video thumbnail, as the block's `listMedia` says |
| `video` | `item` | The leading media |
| `disambiguatingDescription` | `item` | The overline |
| `name` | `item` | The label text |
| `description` | `item` | The supporting text |
| `offers` | `item` | The trailing text: the price |
| `url` | `item` | The whole row is a link to it |
| `potentialAction` | `item` | One trailing icon button, or a menu when there are several |
| `containerColor` | `ListItem` | The row's container color. The text and icons take the matching content color |

The block's `listMedia` sets what leads a row with an image: `Avatar`, `Image`, a square, or `Video`, a landscape thumbnail. `breakpoints` can change it for larger windows. The block's `numberOfItemsShown` sets how many rows show before a **Show more** button, and `breakpoints` can change it, like 3 rows on a phone and 6 on a computer.

Rows sit on the grid. Without `columnSpan`, a row is the full width. See [Grid](../../foundations/layout.md#grid).

## Accessibility

- A list is a native `ul`, named by the heading right above the block with `aria-labelledby`. The block stores no name of its own.
- A row with a `url` is a native link. Tab moves to each link in turn, and Enter follows it.
- A list without links isn't interactive and has no key handling. A list draws no selection, so it has no list box or option roles.
- A row's label and supporting text sit inside its link, so together they name the link. Rows that link to different pages need different names.
- Icons are hidden from screen readers. A leading image's alt text is its `description`, and an image marked `decorative` gets an empty `alt`.
- The focus indicator uses `--mo-comp-list-focus-indicator-color`. If you make a theme, keep it visible.

## Deviations from Material 3

| Material 3 | Morpheme | Why | Approved |
| :--- | :--- | :--- | :--- |
| All list items can be activated with Space or Enter ([Accessibility](https://m3.material.io/components/lists/accessibility), Focus) | Enter follows a row's link, and Space scrolls the page | A row with a `url` is a native link, which keeps the browser's and the screen reader's own behavior | Owner, 2026-12-11 |

## Read more

- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `componentType`
- [Expandable list](../expandable-list/overview.md), for rows that open to show more
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/lists/overview), [Specs](https://m3.material.io/components/lists/specs), [Guidelines](https://m3.material.io/components/lists/guidelines), and [Accessibility](https://m3.material.io/components/lists/accessibility) of lists in Material 3

## Notes

- The code stores the style as `design`, where `segmented` is the segmented list and an empty value the standard list, not as `componentType` (`src/standard/list/view.ts`, `ListView`).
- The code's rows use `title`, `text`, and `href`, not `name`, `description`, and `url` in an `item` (`ListRow` in `src/standard/list/view.ts:17`).
- The code's rows have no overline, no trailing price, and no leading video (`ListRow` in `src/standard/list/view.ts:17`).
- The code stores a row's buttons as `buttons`, not `potentialAction` (`ListRow` in `src/standard/list/view.ts:17`).
- The code doesn't name the list with the heading above it: the `ul` has no `aria-labelledby` (`theme/blocks/list/`).
