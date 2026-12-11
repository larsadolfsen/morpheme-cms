# Card

A card block shows each entry of an `ItemList` as a card, in one of three variants: elevated, filled, or outlined.

## Names and values

Store these names and values exactly. The site, themes, and apps read them by these names, and the storage interface stores them the same way on every service:

| Name | Value | Source |
| :--- | :--- | :--- |
| `type` column | `ItemList` | Morpheme, [Rows](../../foundations/data-model.md#rows) |
| `@type` | `ItemList` | schema.org, [ItemList](https://schema.org/ItemList) |
| `@id` | A short ID from the editor, like `b4m9`. Never changes. The `id` column | JSON-LD, [IDs](../../foundations/data-model.md#ids) |
| `componentType` | `ElevatedCard`, `FilledCard`, or `OutlinedCard` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `itemListElement` | The entries, in order. Each is a `ListItem` with its own `@id`, its `position`, and its `item` | schema.org, [ItemList](https://schema.org/ItemList) |
| `cardMedia` | `Thumbnail`, a small avatar, or `Image`, the full image | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `moreText` | The label of the text button that opens each card's `url`, like `Read more` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `columnSpan` | How many grid columns each card is wide, like `4` or `2`. Without it, `4` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `breakpoints` | The changes from a breakpoint upward, like `{ "expanded": { "cardMedia": "Image" } }` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `source` | Where the site reads the entries from, like `/blog/`, instead of `itemListElement` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `numberOfItems` | How many entries the site reads from `source`, like `3` | schema.org, [ItemList](https://schema.org/ItemList) |
| `icon` | On the `ListItem`: the name of a Material Symbols icon, like `shield` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `iconColor` | On the `ListItem`: a Material 3 color role, like `tertiary` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `containerColor` | On the `ListItem`: a Material 3 color role, like `tertiary-container` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `divider` | On the `ListItem`: a line above the entry's buttons | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `item` | On the `ListItem`: the content, with the most specific `@type` it is, like `Thing`, `Product`, or `BlogPosting`. An entry about a page or post holds only its `@id`, like `{ "@id": "p8x2k" }` | schema.org, [ListItem](https://schema.org/ListItem) |
| `name` | On the `item`: the headline, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `disambiguatingDescription` | On the `item`: the subhead, one short line | schema.org, [Thing](https://schema.org/Thing) |
| `description` | On the `item`: the supporting text, as plain text | schema.org, [Thing](https://schema.org/Thing) |
| `image` | On the `item`: a reference to a media record, like `{ "@id": "m1fa" }` | schema.org, [Thing](https://schema.org/Thing) |
| `video` | On the `item`: a `VideoObject` | Morpheme, [Deviations from schema.org](../../foundations/data-model.md#deviations-from-schemaorg) |
| `url` | On the `item`: a path, like `/speed/` | schema.org, [Thing](https://schema.org/Thing) |
| `potentialAction` | On the `item`: the buttons, each with `name`, `target`, and a button `componentType` | schema.org, [potentialAction](https://schema.org/potentialAction) |

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-block-cards` on the list, and `mo-card` on each card |
| Variant classes | Elevated card: `mo-is-elevated`<br>Filled card: `mo-is-filled`<br>Outlined card: `mo-is-outlined` |
| Tokens | `--mo-comp-elevated-card-*`, `--mo-comp-filled-card-*`, `--mo-comp-outlined-card-*` |

## Example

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
      "item": {
        "@type": "Thing",
        "name": "Fast",
        "description": "Pages are served from the edge.",
        "image": {
          "@id": "m1fa"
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
        "description": "There's no plugin to attack."
      }
    }
  ]
}
```

## Variants

| Variant | `componentType` |
| :--- | :--- |
| [Elevated card](elevated.md) | `ElevatedCard` |
| [Filled card](filled.md) | `FilledCard` |
| [Outlined card](outlined.md) | `OutlinedCard` |

Changing `componentType` between these values changes only how the cards look. A list of posts shows as cards too: each `item` is a `BlogPosting`, or a reference to one by its `@id`.

## Add a card

1. In the editor, open the insert menu and choose **Cards**.
2. In the block's settings, choose a variant.

To add one from code or AI, save a block with one of the `componentType` values above. See [Saving](../../develop/data.md#saving).

## Markup

A card with a `url` is an `a` element, and a card without one is a `div`. A card with an action area is never a link: when the block has `moreText`, the card is a `div`, and a text button at its end opens the `url`. The cards are items of a `ul`, named by the heading right above the block:

```html
<h2 id="features">Features</h2>
<ul class="mo-block-cards" aria-labelledby="features">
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

A card in a block with `moreText` set to "Read more":

```html
<li>
  <div class="mo-card mo-is-outlined mo-block-cards__card">
    <div class="mo-card__body">
      <div class="mo-card__headline">Fast</div>
      <div class="mo-card__supporting">Pages are served from the edge.</div>
    </div>
    <div class="mo-card__actions">
      <a class="mo-button mo-is-text" href="/speed/">Read more</a>
    </div>
  </div>
</li>
```

Each variant page has the full markup and the tokens a theme fills.

## Fields

A card reads the entry's `ListItem` and its `item`, as [Data model](../../foundations/data-model.md) describes:

| Field | On | Shown as |
| :--- | :--- | :--- |
| `name` | `item` | The headline |
| `disambiguatingDescription` | `item` | The subhead |
| `description` | `item` | The supporting text |
| `image` | `item` | The media: a thumbnail or the full image, as the block's `cardMedia` says. See [Breakpoints](../../foundations/layout.md#breakpoints) |
| `video` | `item` | The media |
| `icon`, `iconColor` | `ListItem` | The media: a Material Symbols icon in its color role |
| `url` | `item` | The whole card is a link to it |
| `moreText` | `ItemList` | The label of the text button that opens the `url`. With it, the card isn't a link |
| `potentialAction` | `item` | The buttons in the action area, when the card has no `url` |
| `divider` | `ListItem` | A line above the buttons |
| `containerColor` | `ListItem` | The card's container color. The text and icons take the matching content color |

A card keeps the `item`'s price and doesn't show it. A card with a `url` is one link, and keeps its buttons without showing them. A card without a `url` is a container that shows its buttons. In a block with `moreText`, a card with a `url` shows a text button with that text, which opens the `url`.

Cards sit on the grid. Without `columnSpan`, a card is 4 columns wide: 1 per row at compact, 2 at medium, and 3 at expanded and wider. A card whose `item` has only an `image` or a `video` shows only its media, so cards 2 columns wide make a grid of photos. See [Grid](../../foundations/layout.md#grid).

## Accessibility

- The list of cards is named by the heading right above the block, with `aria-labelledby`. The block stores no name of its own.
- A card with a `url` has the link role and is one tab stop. Enter follows the link.
- In a block with `moreText`, the card has no role, and its text button is the tab stop.
- A card without a `url` has no role and isn't a tab stop. Its buttons are, in order.
- An image's alt text is its `description`. An image marked `decorative` gets an empty `alt`, which screen readers skip. See [Every image is an ImageObject](../../foundations/media.md#every-image-is-an-imageobject).
- The base theme meets WCAG 2.2 AA for the card's container, text, and outline colors. If you make a theme, keep the same contrast and a visible focus indicator on every card with a `url`.

## Deviations from Material 3

| Material 3 | Morpheme | Why | Approved |
| :--- | :--- | :--- | :--- |
| Space or Enter confirms the action of a card ([Accessibility](https://m3.material.io/components/cards/accessibility), Keyboard navigation) | Enter follows a card's link, and Space scrolls the page | A card with a `url` is a native link, which keeps the browser's and the screen reader's own behavior | Owner, 2026-12-11 |

## Read more

- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `componentType`
- [Collections](../../develop/collections.md), for each block and the component that shows it
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/cards/overview), [Specs](https://m3.material.io/components/cards/specs), [Guidelines](https://m3.material.io/components/cards/guidelines), and [Accessibility](https://m3.material.io/components/cards/accessibility) of cards in Material 3

## Notes

- Today a link card draws its "Read more" text and an arrow inside the link (`mo-block-cards__card-more`), as a span, not a text button.
- The code stores a filled card's container color as `color` on the block: `primary`, `secondary`, or `tertiary` (`src/standard/cards/index.tsx:57`).
- The code stores the variant as `design`, where an empty value is outlined, then `filled` and `elevated`, not as `componentType` (`src/standard/cards/index.tsx:45-57`, `theme/blocks/cards/LinkCards.tsx:98`).
- The code stores a card's buttons as `buttons`, not `potentialAction` (`src/standard/cards/index.tsx:144-159`).
- The code's card items use `title`, `text`, and `href`, not `name`, `description`, and `url` (`LinkCardProps` in `src/standard/cards/view.ts`).
- The code doesn't name the list of cards with the heading above it: the `ul` has no `aria-labelledby` (`theme/blocks/cards/LinkCards.tsx`).
- The code has an Image grid block of its own, with a filter by tags and a viewer that opens an image larger (`theme/blocks/imagegrid/View.tsx`). A grid of photos is cards that show only their media. The filter and the viewer are extras for a block that extends Card.
