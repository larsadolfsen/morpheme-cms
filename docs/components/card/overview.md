# Card

A card shows each item of an `ItemList` as a Material 3 card, in one of three variants: elevated, filled, or outlined.

```block
"@type": ItemList
componentType: OutlinedCard
itemListElement:
  - "@type": ListItem
    position: 1
    item:
      "@type": Thing
      name: Fast
      description: Pages are served from the edge.
      image: { "@id": m1fa }
      url: /speed/
  - "@type": ListItem
    position: 2
    icon: shield
    item:
      "@type": Thing
      name: Safe
      description: There's no plugin to attack.
```

## Component types

| `componentType` | Page |
| :--- | :--- |
| `ElevatedCard` | [Elevated card](elevated.md) |
| `FilledCard` | [Filled card](filled.md) |
| `OutlinedCard` | [Outlined card](outlined.md) |

Changing `componentType` between these values changes only how the cards look. A list of posts shows as cards too: each `item` is a `BlogPosting`.

## Fields

A card reads the entry's `ListItem` and its `item`, as [Data model](../../foundations/data-model.md) describes:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | `item` | The headline |
| `disambiguatingDescription` | `item` | The subhead |
| `description` | `item` | The supporting text |
| `image` | `item` | The media, or an avatar when the block says so |
| `video` | `item` | The media |
| `icon`, `iconColor` | `ListItem` | The media: a Material Symbols icon in its color role |
| `url` | `item` | The whole card is a link to it |
| `potentialAction` | `item` | The buttons in the action area, when the card has no `url` |
| `divider` | `ListItem` | A line above the buttons |
| `containerColor` | `ListItem` | The card's container color. The text and icons take the matching content color |

A card keeps the `item`'s price and doesn't show it. A card with a `url` is one link, and keeps its buttons without showing them. A card without a `url` is a container that shows its buttons.

Cards sit on the grid. Without `columnSpan`, a card is 4 columns wide: 1 per row at compact, 2 at medium, and 3 at expanded and wider. A card whose `item` has only an `image` or a `video` shows only its media, so cards 2 columns wide make a grid of photos. See [Grid](../../foundations/data-model.md#grid).

## Markup

A card with a `url` is an `a` element, and a card without one is a `div`. The cards are items of a `ul`:

```html
<ul class="mo-block-cards">
  <li>
    <a class="mo-card mo-is-outlined mo-block-cards__card" href="/speed/">
      <div class="mo-card__body">
        <div class="mo-card__headline">Fast</div>
        <div class="mo-card__supporting">Pages are served from the edge.</div>
      </div>
    </a>
  </li>
</ul>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A card with a `url` has the link role and is one tab stop. Enter follows the link
- A card without a `url` has no role and isn't a tab stop. Its buttons are, in order
- An image's alt text is its `description`. An image marked `decorative` gets an empty `alt`, which screen readers skip. See [Every image is an ImageObject](../../foundations/data-model.md#every-image-is-an-imageobject)
- The base theme meets WCAG 2.2 AA for the card's container, text, and outline colors. A theme must keep the same contrast and a visible focus indicator on every card with a `url`

## Deviations from Material 3

| Material 3 | Morpheme | Why | Approved |
| :--- | :--- | :--- | :--- |
| Space or Enter confirms the action of a card ([Accessibility](https://m3.material.io/components/cards/accessibility), Keyboard navigation) | Enter follows a card's link, and Space scrolls the page | A card with a `url` is a native link, which keeps the browser's and the screen reader's own behavior | Owner, 2026-12-11 |

## Read more

- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `componentType`
- [Collections](../../develop/collections.md), for each block and the component that shows it
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Overview](https://m3.material.io/components/cards/overview), [Specs](https://m3.material.io/components/cards/specs), [Guidelines](https://m3.material.io/components/cards/guidelines), and [Accessibility](https://m3.material.io/components/cards/accessibility) of cards in Material 3

## Notes

- The code stores a filled card's container color as `color` on the block: `primary`, `secondary`, or `tertiary` (`src/standard/cards/index.tsx:57`)
- The code stores the variant as `design`, where an empty value is outlined, then `filled` and `elevated`, not as `componentType` (`src/standard/cards/index.tsx:45-57`, `theme/blocks/cards/LinkCards.tsx:98`)
- The code stores a card's buttons as `buttons`, not `potentialAction` (`src/standard/cards/index.tsx:144-159`)
- The code's card items use `title`, `text`, and `href`, not `name`, `description`, and `url` (`LinkCardProps` in `src/standard/cards/view.ts`)
- The code has an Image grid block of its own, with a filter by tags and a viewer that opens an image larger (`theme/blocks/imagegrid/View.tsx`). A grid of photos is cards that show only their media. The filter and the viewer are extras for a block that extends Card
