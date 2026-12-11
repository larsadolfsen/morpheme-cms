# Card guidelines

Use a card to display content and actions on a single topic, and choose the variant by style alone.

```block
"@type": ItemList
view: cards
itemListElement:
  - name: Pro plan
    description: A custom domain and priority support.
    url: /products/pro/
```

## For writers

- A card displays content and actions on a single topic.
- A card should be easy to scan for relevant and actionable information.
- Text and images on a card are placed so that they clearly indicate hierarchy.
- A card can be an entry point into deeper levels of detail or navigation, such as a music album or details on an upcoming vacation.
- Cards can be displayed together in a grid, a vertical list or a carousel.
- Do: cards can be shown together.
- Don't: force content into cards when spacing, headlines, or dividers would create a simpler visual hierarchy.

- Placing text or icons on images isn't recommended. If it is necessary, make sure the background image gives enough contrast for the text to meet accessibility standards. A translucent scrim or a bounding shape under the text helps.

- An action shouldn't be placed on an actionable surface.
- Morpheme: a card that is a link (it has a `url`) has no buttons. A card without a `url` can have buttons. See [Accessibility](accessibility.md).

## Collections

- Cards in a collection are coplanar by default. They share the same resting elevation unless they're picked up or dragged.
- A collection can be shown as a grid, a vertical list or a carousel.
- A filter must apply to each card in the collection. Filter and sort options are placed outside the card collection.

- On a compact breakpoint, consider swapping cards for lists, which show images and text in a more compact form. Keep the controls and actions.

- Card content that is taller than the maximum card height can be shown by expanding the card. On a desktop device, card content can expand and scroll within a card.
- Reserve the expanding pattern, a container transform, for hero moments.

Morpheme: a collection is one `ItemList` block. See [Collections](../../develop/collections.md).

## Adaptive layout

- As cards scale to other breakpoints, their position and alignment can change, to left, right or center.
- On a large screen, use several columns, and keep the content the main focus. Avoid stretching cards across the screen. Related cards can be arranged in horizontal rows or carousels.

## For theme makers

- The three variants (elevated, filled and outlined) each give the same legibility and function, so the variant you use depends on style alone.
- Morpheme: a card takes the tokens of its variant. See [Specs](specs.md).
- Every card in a collection has the same elevation until it is picked up or dragged.
- Do: when moving a card, increase its elevation.


## Read more

- [Cards guidelines](https://m3.material.io/components/cards/guidelines) in Material Design 3: usage, anatomy, collections, adaptive design and behavior.
- [Cards accessibility](https://m3.material.io/components/cards/accessibility) in Material Design 3: interaction and style of actionable and non-actionable cards.
- [Accessibility](accessibility.md): why a card with a `url` has no buttons.
- [Specs](specs.md): the variants' tokens that a theme fills.
- [Collections](../../develop/collections.md): how an `ItemList` block holds a collection of cards.
