# Expandable list

An expandable list shows each entry of an `ItemList` as a row that opens to show its text, in one of two variants: standard or segmented

- A block of rows that open to show their text
- Two variants: standard, segmented
- Every row reads the same entry data, so you can switch variants without losing content
- `singleOpen` keeps one row open at a time

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service.

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `ItemList` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `ItemList` | schema.org, [ItemList](https://schema.org/ItemList) |
| `@id` | A short ID from the editor, like `b4m9`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `StandardExpandableList` or `SegmentedExpandableList` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `itemListElement` | The entries, in order. Each is a `ListItem` with its own `@id`, its `position`, and its `item` | schema.org, [ItemList](https://schema.org/ItemList) |
| `listMedia` | `Avatar`, `Image`, a square, or `Video`, a landscape thumbnail | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `numberOfItemsShown` | How many entries show before the **Show more** button, like `3` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `singleOpen` | `true` when only one row is open at a time | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `columnSpan` | How many grid columns each row is wide. Without it, the full width | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `breakpoints` | The changes from a breakpoint upward, like `listMedia` or `numberOfItemsShown` for larger windows | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `source` | Where the site reads the entries from, like `/blog/`, instead of `itemListElement` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `numberOfItems` | How many entries the site reads from `source`, like `3` | schema.org, [ItemList](https://schema.org/ItemList) |
| `icon` | On the `ListItem`: the name of a Material Symbols icon, like `bolt` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `iconColor` | On the `ListItem`: a Material 3 color role, like `tertiary` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `containerColor` | On the `ListItem`: a Material 3 color role, like `tertiary-container` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `item` | On the `ListItem`: the content, with the most specific `@type` it is, like `Question` for a question with its answer in `description` | schema.org, [ListItem](https://schema.org/ListItem) |
| `name` | On the `item`: the label text, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `disambiguatingDescription` | On the `item`: the overline, one short line | schema.org, [Thing](https://schema.org/Thing) |
| `description` | On the `item`: the text that opens, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `image` | On the `item`: a reference to a media record, like `{ "@id": "m3q7z" }` | schema.org, [Thing](https://schema.org/Thing) |
| `video` | On the `item`: a `VideoObject` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `url` | On the `item`: a path, like `/pricing/` | schema.org, [Thing](https://schema.org/Thing) |
| `potentialAction` | On the `item`: the buttons, each with `name`, `target`, and a button `componentType` | schema.org, [potentialAction](https://schema.org/potentialAction) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-list mo-list__expand`, with `mo-block-accordion` on the block |
| Variant classes | Standard expandable list: none<br>Segmented expandable list: `mo-block-accordion__segmented` |
| Tokens | `--mo-comp-list-expand-*` |

## Example

A `StandardExpandableList` block with 2 entries, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "componentType": "StandardExpandableList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "item": {
        "@type": "Question",
        "name": "Can I use my own domain?",
        "description": "Yes. Add it in the site's settings and point its DNS to Morpheme."
      }
    },
    {
      "@type": "ListItem",
      "position": 2,
      "item": {
        "@type": "Question",
        "name": "Is there a free plan?",
        "description": "Yes. One site with a Morpheme address is free.",
        "url": "/pricing/"
      }
    }
  ]
}
```

## Variants

| Variant | `componentType` |
| :--- | :--- |
| Standard. The rows sit on the page with a line between them, and an open row gets a surface of its own | `StandardExpandableList` |
| Segmented. Each row is on its own surface, and the `ul` adds `mo-block-accordion__segmented` | `SegmentedExpandableList` |

## Add an expandable list

1. In the editor, open the insert menu and choose **Expandable list**.
2. In the block's settings, choose a variant.

To add one from code or AI, save a block with one of the `componentType` values above. See [Saving](../../develop/data.md#saving).

## Markup

Each row is a native `details` with a `summary`, in a `ul`. Every `details` has the same `name`, so the browser keeps one row open at a time:

```html
<ul class="mo-list mo-is-not-prose mo-list__expand mo-block-accordion">
  <li>
    <details class="mo-list__item-expand" name="expand-0">
      <summary class="mo-list__item-container mo-list__item-expand-summary">
        <span class="mo-list__item-content">
          <span class="mo-list__item-headline">Can I use my own domain?</span>
        </span>
        <span class="mo-list__item-expand-icon" aria-hidden="true"><svg></svg></span>
      </summary>
      <div class="mo-list__item-expand-body">
        <div class="mo-block-accordion__answer">
          <p>Yes. Add it in the site's settings and point its DNS to Morpheme.</p>
        </div>
      </div>
    </details>
  </li>
  <li>
    <details class="mo-list__item-expand" name="expand-0">
      <summary class="mo-list__item-container mo-list__item-expand-summary">
        <span class="mo-list__item-content">
          <span class="mo-list__item-headline">Is there a free plan?</span>
        </span>
        <span class="mo-list__item-expand-icon" aria-hidden="true"><svg></svg></span>
      </summary>
      <div class="mo-list__item-expand-body">
        <div class="mo-block-accordion__answer">
          <p>Yes. One site with a Morpheme address is free.</p>
        </div>
        <div class="mo-block-accordion__row-links">
          <a class="mo-button mo-is-text" href="/pricing/">Read more</a>
        </div>
      </div>
    </details>
  </li>
</ul>
```

## Fields

An expandable list reads the entry's `ListItem` and its `item`, as [Data model](../../foundations/data-model.md) describes:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `icon`, `iconColor` | `ListItem` | The leading icon |
| `image` | `item` | The leading avatar or leading image, as the block says |
| `video` | `item` | The leading media |
| `disambiguatingDescription` | `item` | The overline |
| `name` | `item` | The label text, in the `summary` |
| `description` | `item` | The text that opens |
| `url` | `item` | A Read more button in the part that opens |
| `potentialAction` | `item` | The buttons, in the part that opens |
| `containerColor` | `ListItem` | The row's container color. The text and icons take the matching content color |

An expandable list keeps the `item`'s price and doesn't show it. The block's `numberOfItemsShown` sets how many rows show at first, and `listMedia` what leads a row with an image. `breakpoints` can change both. When the block's `singleOpen` is `true`, opening a row closes the one that was open. It's the same at every window size.

Rows sit on the grid. Without `columnSpan`, a row is the full width. See [Grid](../../foundations/layout.md#grid).

## Tokens

An expandable list has no tokens of its own. It takes the List - Expand tokens:

```css
.mo-block-accordion {
  border-radius: var(--mo-comp-list-expand-container-shape);
}

.mo-block-accordion .mo-list__item-expand[open] {
  background-color: var(--mo-comp-list-expand-expanded-list-item-container-color);
}

.mo-block-accordion .mo-list__item-expand[open] .mo-list__item-expand-icon {
  background-color: var(--mo-comp-list-expand-expanded-list-item-trailing-icon-container-color);
}
```

## Accessibility

- Each row is a native `details` with a `summary`, so the browser handles the keyboard and the open state without script. Enter or Space opens and closes a row.
- The `summary` text is the `item`'s `name`, so a screen reader announces the name people see. The trailing icon is hidden from screen readers.
- The Read more button in an open row is a native link.
- If you make a theme, keep the `details` and `summary` elements, a visible focus indicator on each `summary` and link, more than a color change between closed and open, a 48 by 48 pixel target for each `summary`, and no motion when a person asks for less.

## Read more

- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `Question`
- [List](../list/overview.md), for rows whose text is always visible
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Overview](https://m3.material.io/components/lists/overview) and [Accessibility](https://m3.material.io/components/lists/accessibility) of lists in Material 3, the part an expandable list is built from

## What's missing

- The example has no `singleOpen`, but its markup gives every `details` the same `name`, which keeps one row open at a time.
- A Deviations from Material 3 section. Material 3 has no expandable list, and `StandardExpandableList` and `SegmentedExpandableList` are Morpheme's own names.

## Open questions

- Should each variant get a page of its own, as the other components have? The two variants share this page, because their markup differs by one class.
