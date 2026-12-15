# Card

Cards display the entries of a list, with their media, text, and actions

- Use cards to show related entries side by side
- Three variants: elevated, filled, outlined
- Every variant reads the same entry data
- A card with a `url` is a link, and a card without one holds its own buttons
- Cards sit on the grid and adapt to the window size

## Variants

There are three card variants. Each reads the same data, so the variant you use depends on style alone.

| Variant | `componentType` |
| :--- | :--- |
| [Elevated card](elevated.md) | `ElevatedCard` |
| [Filled card](filled.md) | `FilledCard` |
| [Outlined card](outlined.md) | `OutlinedCard` |

Cards can also display a list of posts. Each `item` is then a `BlogPosting`, or a reference to one by its `@id`.

## Implement a card

A card has three parts: its data, its markup, and its tokens.

- **Data:** a card block is an `ItemList` whose `componentType` is one of the values above. Each entry of `itemListElement` is a card, and the `item` of an entry holds its content: `name` is the headline, `description` is the supporting text, `image` is the media, and `url` is the link. See [Data](data.md) and [Saving](../../develop/data.md#saving)
- **Markup:** a card with a `url` is an `a` element, and a card without one is a `div` that holds its own buttons. The classes and the HTML are in [Code](code.md)
- **Tokens:** each variant reads its own `--mo-comp-*-card-*` tokens, so a theme changes a card by setting them. See each variant page
- **Accessibility:** the markup carries the roles and tab stops. See [Accessibility](accessibility.md)

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `componentType`
- [Blocks](../../develop/blocks.md), for each block and the component that shows it
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/cards/overview), [Specs](https://m3.material.io/components/cards/specs), [Guidelines](https://m3.material.io/components/cards/guidelines), and [Accessibility](https://m3.material.io/components/cards/accessibility) of cards in Material 3

## What's missing

None.

## Open questions

None.
