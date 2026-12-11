# Card accessibility

A card is either a container that holds actions, or one actionable surface, and never both.

```html
<a class="mo-card mo-is-elevated mo-block-cards__card" href="/speed/">
  <div class="mo-card__body">
    <div class="mo-card__headline">Fast</div>
    <div class="mo-card__supporting">Static pages served from the edge.</div>
  </div>
</a>
```

## Actionable or not

- A card can be a non-actionable container that holds actions like buttons and links, or it can be directly actionable without any buttons or links. This avoids stacking actionable elements. An action shouldn't be placed on an actionable surface.

Morpheme: an item with a `url` is a directly actionable card, and the whole card is the link. An item without a `url` is a container, and it can hold the item's `buttons` (a list of buttons) and a `divider` above them. A card with a `url` has no buttons, so an action is never placed on an actionable surface.

## Keyboard

- A focus indicator appears around actionable elements when tabbing through cards.
- Directly actionable cards are tab stops. Tab moves to the next card container.
- A non-actionable card is not a tab stop. Every actionable element in it is, and all of them are visited before focus moves to the next card.
- Tab navigates directly to the actionable buttons or links within the cards.
- Space or Enter: Confirm action.

Morpheme: a link is followed with Enter only. Space scrolls the page, as it does on any link. This differs from the tab and is a deviation approved by the owner on 2026-12-11: see [Deviations from Material 3](specs.md#deviations-from-material-3).

## Screen readers

- The informative contents of a card are verbalized when navigating to them with a screen reader.
- An image that is purely decorative is hidden from screen readers.
- All actionable elements must receive both screen reader and keyboard focus.
- Directly actionable cards can have the button or link role, depending on how they're used. Non-actionable cards are purely containers, so they don't need a role.
- A card reads in this order: heading, image, body text, primary button, secondary button.

Morpheme: a card with a `url` is an `a` element, so it has the `link` role. A card without a `url` is an `article` and has no role. An image with a `description` in its media record has that text as its alt text, and an image without one is hidden from screen readers. See [Data](../../develop/data.md).

## Pointer

- A directly actionable card shows a touch ripple when tapped, a hover state when hovered and a ripple when clicked.
- A non-actionable card has no ripple and no hover state.

- Any dragging or swiping needs a single-pointer alternative, such as the same actions in a menu.
- Caution: ensure that the menu doesn't cover the card.

## What the base theme guarantees

Guarantees from [Accessibility](../../foundations/accessibility.md):

- The base theme meets WCAG 2.2 AA, so the container, text and outline colors of a card meet the contrast minimums in every color scheme.
- Every control works with a keyboard and shows a visible focus indicator.
- Targets are at least 24 by 24 CSS pixels.

## What a theme must keep

Morpheme's choice:

- The same contrast of text, focus indicator and outline as the base theme.
- A focus indicator on every directly actionable card.
- The container color and the text color as a pair, so text on a card stays readable.

## Read more

- [Cards accessibility](https://m3.material.io/components/cards/accessibility) in Material Design 3: interaction, keyboard navigation and labeling of cards.
- [Accessibility](../../foundations/accessibility.md): what the base theme guarantees.
- [Data](../../develop/data.md): how a media record's `description` becomes alt text.
- [Specs](specs.md): the deviation from Material 3 on the key that follows a card's link.
