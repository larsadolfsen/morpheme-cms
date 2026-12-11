# Expandable list

An expandable list shows each entry of an `ItemList` as a row that opens to show its text, in one of two variants: standard or segmented.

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

Code and AI add one by saving a block with one of the `componentType` values above. See [Saving](../../develop/data.md#saving).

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

An expandable list keeps the `item`'s price and doesn't show it. The block sets how many rows show at first, whether only one row stays open at a time, and what leads a row with an image.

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

- Each row is a native `details` with a `summary`, so the browser handles the keyboard and the open state without script. Enter or Space opens and closes a row
- The `summary` text is the `item`'s `name`, so a screen reader announces the name people see. The trailing icon is hidden from screen readers
- The Read more button in an open row is a native link
- A theme must keep the `details` and `summary` elements, a visible focus indicator on each `summary` and link, more than a color change between closed and open, a 48 by 48 pixel target for each `summary`, and no motion when a person asks for less

## Deviations from Material 3

Material 3 has no expandable list component. Morpheme builds one from Lists, with the List - Expand tokens. `StandardExpandableList` and `SegmentedExpandableList` are names of Morpheme's own, approved by the owner.

## Read more

- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `Question`
- [List](../list/overview.md), for rows whose text is always visible
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Overview](https://m3.material.io/components/lists/overview) and [Accessibility](https://m3.material.io/components/lists/accessibility) of lists in Material 3, the part an expandable list is built from

## Notes

- The two variants share this page, because their markup differs by one class. The docs skill asks for one page per variant
- The code stores the variant as `design`, where `segmented` is the segmented variant, not as `componentType`
- The code's rows use `title`, `text`, and `href`, not `name`, `description`, and `url` in an `item`, and have no overline (`ListRow` in `src/standard/list/view.ts:17`)
