# Card

Cards show each entry of a list as a card, with its media, text, and actions

- Use a card block to show entries side by side, each on a single subject
- Three variants: elevated, filled, outlined
- Every card reads the same entry data, so you can switch variants without losing content
- A card links to its entry's page, or holds its own buttons
- Cards sit on the grid and adapt to the window size

## Variants

There are three card variants. They read the same data, so switching between them changes only how the cards look.

| Variant | `componentType` |
| :--- | :--- |
| [Elevated card](elevated.md) | `ElevatedCard` |
| [Filled card](filled.md) | `FilledCard` |
| [Outlined card](outlined.md) | `OutlinedCard` |

A list of posts can show as cards too. Each `item` is then a `BlogPosting`, or a reference to one by its `@id`.

## Add a card

1. In the editor, open the insert menu and choose **Cards**
2. In the block's settings, choose a variant

To add cards from code or with AI, save a block with one of the `componentType` values above. See [Saving](../../develop/data.md#saving).

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `componentType`
- [Collections](../../develop/collections.md), for each block and the component that shows it
- [Design tokens](../../foundations/design-tokens.md), for how each `--mo-` token is named
- [Overview](https://m3.material.io/components/cards/overview), [Specs](https://m3.material.io/components/cards/specs), [Guidelines](https://m3.material.io/components/cards/guidelines), and [Accessibility](https://m3.material.io/components/cards/accessibility) of cards in Material 3

## What's missing

None.

## Open questions

- Is a photo grid's filter by tags, and its viewer that opens an image larger, part of the CMS or an app that extends cards?
