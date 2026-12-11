# Card

A card shows content and actions about a single subject, and comes in three variants: elevated, filled and outlined.

```block
"@type": ItemList
view: cards
itemListElement:
  - name: Fast
    description: Static pages served from the edge.
    image: /media/fast.webp
    url: /speed/
  - name: Safe
    description: No database and no plugins to patch.
    icon: shield
```

## What it is

A card:

- Contains related elements.
- Can contain anything from images to headlines, supporting text, buttons and lists, and can contain other components.
- Has a flexible layout and size, based on its contents.

## When to use it

Use a card to display content and actions on a single topic. A card can be an entry point into deeper levels of detail or navigation. Cards can be shown together in a grid, a vertical list or a carousel. See [Guidelines](guidelines.md).

## Views

A card is not a block of its own. An [`ItemList`](../../develop/collections.md) block draws its items as cards in these views:

| `view` | Items | What is different |
| :--- | :--- | :--- |
| `cards` | `ListItem` | One card per item. |
| `posts` | none stored; the site's latest published `BlogPosting`s | One card per post, newest first. |

Switching between these views never drops data. A view that doesn't show a field keeps it.

## Availability and changes from Material 2

- Material 3 lists the Web status of the card as Unavailable.
- Differences from Material 2: color, elevation and variants. Elevation is lower, with no shadow by default.

## Variants

A card has three variants.

| Variant | Page | Container |
| :--- | :--- | :--- |
| Elevated card | [Elevated](elevated.md) | A drop shadow, which separates it from the background more than a filled card does and less than an outlined card does. |
| Filled card | [Filled](filled.md) | Subtle separation from the background, with less emphasis than elevated or outlined cards. |
| Outlined card | [Outlined](outlined.md) | A visual boundary around the container, which can provide greater emphasis than the other variants. |

The variants offer the same legibility and function, so the variant is a matter of style alone. Morpheme: the stored `variant` is `outlined`, `filled` or `elevated`, and a card with no `variant` is outlined. A filled card also takes a `color`: `primary`, `secondary` or `tertiary`, else the surface color.

## Read next

- [Specs](specs.md): anatomy, states, measurements and the fields a card reads.
- [Guidelines](guidelines.md): when to use a card, and how to lay out a collection of them.
- [Accessibility](accessibility.md): what the base theme guarantees.

## Read more

- [Cards](https://m3.material.io/components/cards/overview) in Material Design 3: what a card is and its variants.
- [Cards guidelines](https://m3.material.io/components/cards/guidelines) in Material Design 3: when to use a card and how to lay out a collection.
- [Collections](../../develop/collections.md): how an `ItemList` block draws its items as cards.

## Notes

- The documented `variant` is stored as `design` in the code: `''` is outlined, then `filled` and `elevated` (`src/standard/cards/index.tsx:45-57`, `theme/blocks/cards/LinkCards.tsx:98`). The `color` of a filled card is stored as `color` (`index.tsx:57`).
- The documented item `buttons` and `divider` are stored on a card item as `buttons` and `divider`, and only on a card without a link (`src/standard/cards/index.tsx:144-159`, `src/standard/cards/load.ts:14,21`).
