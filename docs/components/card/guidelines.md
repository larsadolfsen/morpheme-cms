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

The Do and Don't items below are from the [Guidelines tab on m3.material.io](https://m3.material.io/components/cards/guidelines).

## For writers

- **Do:** Use a card for one subject. A card can lead to deeper detail, such as an album or a trip.
- **Do:** Put the most important text first. A card's text and image show a clear hierarchy: headline, then subhead, then supporting text.
- **Do:** Show related cards together, in a grid, a vertical list or a carousel.
- **Don't:** Force content into cards when spacing, headlines or dividers make a simpler hierarchy.
- **Don't:** Put text or icons on an image. If you must, make sure the image has enough contrast for the text, for example with a scrim.
- **Don't:** Put a button on a card that is a link. Per the Accessibility tab, an action shouldn't sit on an actionable surface.

## Collections

Several cards in one `ItemList` are a collection.

- Cards in a collection share the same resting elevation.
- A collection can be a grid, a list or a carousel. On a compact screen, consider a list instead of cards, which shows images and text in a more compact form. Keep the controls and actions.
- Place filter and sort controls outside the collection. A filter applies to every card in it.
- Card text that is taller than the card's maximum height is truncated, not scrolled.

## Adaptive layout

- On a larger screen, use several columns, and keep content the main focus.
- A card's position and alignment can change with the screen size.

## For theme makers

- Pick one variant for the site. The three variants offer the same legibility and function.
- Fill the tokens of the variant you pick. See [Specs](specs.md).
- Every card in a collection has the same elevation until it is picked up.
