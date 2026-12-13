# Deviations from Material 3

Morpheme builds on Material 3 but is its own design. This file records, for the people who build Morpheme, each place where a component differs from what m3.material.io prints, with its reason. It isn't published: morpheme.dev describes Morpheme on its own terms.

## Banner

Page: `docs/components/banner/overview.md`

- Material 3 has no banner. Banner is Morpheme's own name. It's built only from Material 3 parts and their tokens.

## Button group

Page: `docs/components/button-group/overview.md`

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| Space or Enter activates a focused button ([Accessibility](https://m3.material.io/components/button-groups/accessibility), Keyboard navigation) | Enter follows a button's link, and Space scrolls the page | Each button is a native link, which keeps the browser's and the screen reader's own behavior |

## Card

Page: `docs/components/card/overview.md`

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| Space or Enter confirms the action of a card ([Accessibility](https://m3.material.io/components/cards/accessibility), Keyboard navigation) | Enter follows a card's link, and Space scrolls the page | A card with a `url` is a native link, which keeps the browser's and the screen reader's own behavior |

## Carousel

Page: `docs/components/carousel/overview.md`

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| Space or Enter activates the focused carousel item ([Accessibility](https://m3.material.io/components/carousel/accessibility), Keyboard navigation) | Enter follows an item's link, and Space scrolls the page | An item with a `url` is a native link, which keeps the browser's and the screen reader's own behavior |

## Footer

Page: `docs/components/footer/overview.md`

- Material 3 has no footer. Footer is Morpheme's own name. It's built only from Material 3 parts and their tokens.

## List

Page: `docs/components/list/overview.md`

| Material 3 | Morpheme | Why |
| :--- | :--- | :--- |
| All list items can be activated with Space or Enter ([Accessibility](https://m3.material.io/components/lists/accessibility), Focus) | Enter follows a row's link, and Space scrolls the page | A row with a `url` is a native link, which keeps the browser's and the screen reader's own behavior |

## Navigation drawer

Page: `docs/components/navigation-drawer/overview.md`

- Material 3 no longer recommends the navigation drawer in the Expressive update, and points to the expanded navigation rail instead. The site keeps the modal drawer for its menu.
