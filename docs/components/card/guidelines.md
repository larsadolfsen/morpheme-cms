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

Each section says which section of the [Guidelines tab on m3.material.io](https://m3.material.io/components/cards/guidelines) it comes from. A statement marked Morpheme is Morpheme's own, not the tab's.

## For writers

From **Usage** on the Guidelines tab:

- A card displays content and actions on a single topic.
- A card should be easy to scan for relevant and actionable information.
- Text and images on a card are placed so that they clearly indicate hierarchy.
- A card can be an entry point into deeper levels of detail or navigation, such as a music album or details on an upcoming vacation.
- Cards can be displayed together in a grid, a vertical list or a carousel.
- **Do** (callout): "Cards can be shown together".
- **Don't** (callout): "Don't force content into cards when spacing, headlines, or dividers would create a simpler visual hierarchy".

From **Anatomy**, "Layering text, icons, and images":

- Placing text or icons on images isn't recommended. If it is necessary, make sure the background image gives enough contrast for the text to meet accessibility standards. A translucent scrim or a bounding shape under the text helps.

From **Accessibility** ([Accessibility tab](https://m3.material.io/components/cards/accessibility), "Interaction & style"):

- An action shouldn't be placed on an actionable surface.
- Morpheme: a card that is a link (it has a `url`) has no buttons. See [Accessibility](accessibility.md).

## Collections

From **Cards in a collection** on the Guidelines tab:

- Cards in a collection are coplanar by default. They share the same resting elevation unless they're picked up or dragged.
- A collection can be shown as a grid, a vertical list or a carousel.
- A filter must apply to each card in the collection. Filter and sort options are placed outside the card collection.

From **Adaptive design**, "Small screens":

- On a compact breakpoint, consider swapping cards for lists, which show images and text in a more compact form. Keep the controls and actions.

From **Behavior**, "Scrolling":

- Card content that is taller than the maximum card height is truncated and doesn't scroll, but can be shown by expanding the card.

Morpheme: a collection is one `ItemList` block. See [Collections](../../develop/collections.md).

## Adaptive layout

From **Adaptive design** on the Guidelines tab:

- As cards scale to other breakpoints, their position and alignment can change, to left, right or center.
- On a large screen, use several columns, and keep the content the main focus. Avoid stretching cards across the screen. Related cards can be arranged in horizontal rows or carousels.

## For theme makers

- From **Usage** on the Guidelines tab: the three variants (elevated, filled and outlined) each give the same legibility and function, so the variant you use depends on style alone.
- Morpheme: a theme picks one variant for every card on the site, and fills that variant's tokens. See [Specs](specs.md).
- From **Cards in a collection** on the Guidelines tab: every card in a collection has the same elevation until it is picked up or dragged.
- From **Behavior**, "Pick up & move", the Do callout: "When moving a card, increase its elevation".
