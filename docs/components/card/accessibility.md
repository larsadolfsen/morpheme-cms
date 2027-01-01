# Card

What a card's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Name:** the heading right above the block names the list of cards, with `aria-labelledby`. The block doesn't store a name of its own
- **Actionable card:** a card with a `url` has the link role. It's one tab stop, Enter follows the link, and Space scrolls the page: a native link keeps the browser's and the screen reader's own behavior
- **Non-actionable card:** a card without a `url` or a `text` is purely a container, so it has no role and isn't a tab stop. Every button in it is a tab stop, in order
- **Detail view:** a card with a `text` has the link role, with `aria-haspopup="dialog"`. It's one tab stop, and Enter opens the detail view. Without JavaScript it follows the link to the entry's `url`
- **Detail dialog:** the dialog is modal and named by its headline. Escape closes it, and focus returns to the card. The browser makes the page behind it inert
- **Cut-off text:** the supporting text that a card cuts off is still in the page, so a screen reader reads all of it. Only what shows on the screen changes
- **Action area:** in a block with `moreText`, the card has no role. Its text button is the tab stop, and it opens the `url` or the detail view
- **Selectable card:** while its list is selecting, a card with a `selection` has the checkbox role and `aria-checked`. The checkbox drawn in its corner isn't a tab stop, so the card has to be a `button`, which makes it one tab stop. See [Let people select cards](code.md#let-people-select-cards)
- **Images:** the alt text of an image is its `description`. A decorative image gets an empty `alt`, so screen readers skip it. See [Every image is an ImageObject](../../develop/media.md#every-image-is-an-imageobject)
- **Forced colors:** under `forced-colors: active`, a card keeps its edge with `CanvasText`, because its container color is gone, and a card that's a link shows its focus ring in `Highlight`

## Keep it when you extend it

A block built on the card keeps these guarantees when it follows these rules:

1. Use the card's classes and markup, so the roles and tab stops come with them
2. Name the list with the heading right above the block
3. Put a link on the whole card or buttons inside it, never both
4. Give every image its alt text, or mark it decorative. See [Every image is an ImageObject](../../develop/media.md#every-image-is-an-imageobject)
5. Make a card that opens a detail view a link to the entry's `url`, so it still works without JavaScript, and give the dialog a heading and a close button

```html
<li>
  <div class="mo-card mo-card--filled mo-block-cards__card">
    <div class="mo-card__body">
      <div class="mo-card__headline">Ada Lovelace</div>
    </div>
    <div class="mo-card__actions">
      <a class="mo-button mo-button--text" href="/team/ada/">Read more</a>
    </div>
  </div>
</li>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](https://m3.material.io/components/cards/accessibility) of cards in Material 3

## What's missing

None.

## Open questions

None.
