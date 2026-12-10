# Card accessibility

A card is either a container that holds actions, or one actionable surface, and never both.

```html
<article class="mo-elevated-card">
  <h3>Fast</h3>
  <p>Static pages served from the edge.</p>
  <a href="/speed/">Read about speed</a>
</article>
```

Everything under Material 3 below is from the [Accessibility tab on m3.material.io](https://m3.material.io/components/cards/accessibility).

## Actionable or not

- **Material 3:** A card is a non-actionable container with buttons or links in it, or it is directly actionable with no buttons or links. An action shouldn't sit on an actionable surface.
- **Morpheme:** An item with a `url` is a directly actionable card, and the whole card is the link. An item without a `url` is a container, and its action is a button the item carries.

## Keyboard

| Card | Tab | Space or Enter |
| :--- | :--- | :--- |
| Directly actionable | Moves to the next card. The card is one tab stop. | Follows the link. |
| Non-actionable | Skips the card and goes to each button or link in it, in order, before the next card. | Presses the button or follows the link. |

A focus indicator appears around every actionable element.

## Screen readers

- A directly actionable card is a link, so it has the `link` role. A non-actionable card is a container, so it has no role.
- The card's text is read in this order: headline, image, supporting text, then the buttons.
- An image that is purely decorative is hidden from screen readers. An image with a `description` in its media record has that text as its alt text. See [Data](../../develop/data.md).

## Pointer

- A directly actionable card shows a hover state and a ripple when pressed. A non-actionable card has neither.
- A drag or a swipe needs a single-pointer alternative, such as a menu with the same actions. A card doesn't cover its own menu.

## What the base theme guarantees

- The container, text and outline colors meet WCAG 2.2 AA contrast in every color scheme.
- Every actionable card and every button in a card has a visible focus indicator.
- Targets are at least 24 by 24 CSS pixels.

## What a theme must keep

- The same text, focus and outline contrast as the base theme.
- A focus indicator on every directly actionable card.
- The container color and the text color as a pair, so text on a card stays readable.
