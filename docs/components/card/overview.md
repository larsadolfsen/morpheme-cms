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
      description: Pages are static and served from the edge.
      image: /media/fast.webp
      url: /speed/
  - "@type": ListItem
    position: 2
    icon: shield
    item:
      "@type": Thing
      name: Safe
      description: There's no database or plugin to attack.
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
| `description` | `item` | The supporting text |
| `image` | `item` | The card's media: an image |
| `video` | `item` | The card's media: a video |
| `icon` | `ListItem` | The card's media: a Material Symbols icon |
| `url` | `item` | The whole card is a link to it |
| `author`, `datePublished` | `item` of type `BlogPosting` | The subhead |
| `containerColor` | `ListItem` | The card's container color |

Each card shows its own entry's media. A card never shows a price: it keeps an `item`'s `offers` and doesn't show them. A card with a `url` is one link and holds no buttons. A card without a `url` is a container, and can hold buttons below its text.

## Markup

A card with a `url` is an `a` element, and a card without one is a `div`. The cards are items of a `ul`:

```html
<ul class="mo-block-cards">
  <li>
    <a class="mo-card mo-is-outlined mo-block-cards__card" href="/speed/">
      <div class="mo-card__body">
        <div class="mo-card__headline">Fast</div>
        <div class="mo-card__supporting">Pages are static and served from the edge.</div>
      </div>
    </a>
  </li>
</ul>
```

Each variant page has the full markup and the tokens a theme fills.

## Accessibility

- A card with a `url` has the link role and is one tab stop. Enter follows the link
- A card without a `url` has no role and isn't a tab stop. Its buttons are, in order
- An image with a `description` in its media record has that text as its alt text. An image without one is hidden from screen readers. See [Data](../../develop/data.md)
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

- The code stores the container color as `color` on the block, for filled cards only, with `primary`, `secondary`, or `tertiary` (`src/standard/cards/index.tsx:57`), not as `containerColor` on each item
- The code stores the variant as `design`, where an empty value is outlined, then `filled` and `elevated`, not as `componentType` (`src/standard/cards/index.tsx:45-57`, `theme/blocks/cards/LinkCards.tsx:98`)
- The code stores one media choice for the whole block, so every card shows an icon, an image, a video, or nothing (`src/standard/cards/view.ts`), not each item's own media
- The code stores a card's buttons as `buttons` and the line above them as `divider` on the item (`src/standard/cards/index.tsx:144-159`). Neither is a schema.org field on `ListItem`
- The code's card items use `title`, `text`, and `href`, not `name`, `description`, and `url` (`LinkCardProps` in `src/standard/cards/view.ts`)
