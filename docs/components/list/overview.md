# List

A list shows each entry of an `ItemList` as a row of a Material 3 list, in one of two styles: standard or segmented.

```block
"@type": ItemList
componentType: StandardList
itemListElement:
  - "@type": ListItem
    position: 1
    icon: bolt
    item:
      "@type": Thing
      name: Fast
      description: Pages are static and served from the edge.
      url: /speed/
  - "@type": ListItem
    position: 2
    icon: shield
    item:
      "@type": Thing
      name: Safe
      description: There's no database or plugin to attack.
      url: /security/
```

## Component types

| `componentType` | Page |
| :--- | :--- |
| `StandardList` | [Standard list](standard.md) |
| `SegmentedList` | [Segmented list](segmented.md) |

Morpheme uses Material 3's expressive list, and the two values are its two styles. The styles are a visual choice: changing `componentType` between them changes only how the rows look.

## Fields

A list reads the entry's `ListItem` and its `item`, as [Data model](../../foundations/data-model.md) describes:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `icon`, `iconColor` | `ListItem` | The leading icon |
| `image` | `item` | The leading avatar or leading image, as the block says |
| `video` | `item` | The leading media |
| `disambiguatingDescription` | `item` | The overline |
| `name` | `item` | The label text |
| `description` | `item` | The supporting text |
| `offers` | `item` | The trailing text: the price |
| `url` | `item` | The whole row is a link to it |
| `potentialAction` | `item` | One trailing icon button, or a menu when there are several |
| `containerColor` | `ListItem` | The row's container color. The text and icons take the matching content color |

The block sets what leads a row with an image: an avatar, a square image, or a landscape image. It can also limit how many rows show, with the rest behind a Show more button.

Rows sit on the grid. Without `columnSpan`, a row is the full width. See [Grid](../../foundations/data-model.md#grid).

## Markup

A list is a `ul`. A row with a `url` is an `a`, and a row without one is a `div`:

```html
<ul class="mo-list mo-is-not-prose mo-block-list">
  <li>
    <a class="mo-list__item-container mo-list__item-two-line" href="/speed/">
      <span class="mo-list__item-leading mo-list__item-leading-icon">…</span>
      <span class="mo-list__item-content">
        <span class="mo-list__item-headline">Fast</span>
        <span class="mo-list__item-supporting">Pages are static and served from the edge.</span>
      </span>
    </a>
  </li>
</ul>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A list is a native `ul`, and a row with a `url` is a native link. Tab moves to each link in turn, and Enter follows it
- A list without links isn't interactive and has no key handling. A list draws no selection, so it has no list box or option roles
- A row's label and supporting text sit inside its link, so together they name the link. Rows that link to different pages need different names
- Icons are hidden from screen readers. A leading image has an empty `alt` unless its media record has a `description`
- The focus indicator uses `--mo-comp-list-focus-indicator-color`, and a theme must keep it visible

## Deviations from Material 3

| Material 3 | Morpheme | Why | Approved |
| :--- | :--- | :--- | :--- |
| All list items can be activated with Space or Enter ([Accessibility](https://m3.material.io/components/lists/accessibility), Focus) | Enter follows a row's link, and Space scrolls the page | A row with a `url` is a native link, which keeps the browser's and the screen reader's own behavior | Owner, 2026-12-11 |

## Read more

- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `componentType`
- [Expandable list](../expandable-list/overview.md), for rows that open to show more
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Overview](https://m3.material.io/components/lists/overview), [Specs](https://m3.material.io/components/lists/specs), [Guidelines](https://m3.material.io/components/lists/guidelines), and [Accessibility](https://m3.material.io/components/lists/accessibility) of lists in Material 3

## Notes

- The code stores the style as `design`, where `segmented` is the segmented list and an empty value the standard list, not as `componentType` (`src/standard/list/view.ts`, `ListView`)
- The code's rows use `title`, `text`, and `href`, not `name`, `description`, and `url` in an `item` (`ListRow` in `src/standard/list/view.ts:17`)
- The code's rows have no overline, no trailing price, and no leading video (`ListRow` in `src/standard/list/view.ts:17`)
- The code stores a row's buttons as `buttons`, not `potentialAction` (`ListRow` in `src/standard/list/view.ts:17`)
