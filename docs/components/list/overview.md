# List

A list block shows each entry of an `ItemList` as a row, in one of two styles: standard or segmented.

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

Code and AI add one by saving a block with one of the `componentType` values above. See [Saving](../../develop/data.md#saving).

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

- A list is a native `ul`, named by the heading right above the block with `aria-labelledby`. The block stores no name of its own
- A row with a `url` is a native link. Tab moves to each link in turn, and Enter follows it
- A list without links isn't interactive and has no key handling. A list draws no selection, so it has no list box or option roles
- A row's label and supporting text sit inside its link, so together they name the link. Rows that link to different pages need different names
- Icons are hidden from screen readers. A leading image's alt text is its `description`, and an image marked `decorative` gets an empty `alt`
- The focus indicator uses `--mo-comp-list-focus-indicator-color`, and a theme must keep it visible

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

- The code stores the style as `design`, where `segmented` is the segmented list and an empty value the standard list, not as `componentType` (`src/standard/list/view.ts`, `ListView`)
- The code's rows use `title`, `text`, and `href`, not `name`, `description`, and `url` in an `item` (`ListRow` in `src/standard/list/view.ts:17`)
- The code's rows have no overline, no trailing price, and no leading video (`ListRow` in `src/standard/list/view.ts:17`)
- The code stores a row's buttons as `buttons`, not `potentialAction` (`ListRow` in `src/standard/list/view.ts:17`)
- The code doesn't name the list with the heading above it: the `ul` has no `aria-labelledby` (`theme/blocks/list/`)
