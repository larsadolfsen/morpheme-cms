# Image grid accessibility

An image grid is a list of cards that link to their images, so people reach each card with Tab and hear each image's text.

```block
"@type": ItemList
view: image-grid
variant: filled
name: Our work
url: /work/
itemListElement:
  - name: Harbor
    description: A morning at the old harbor.
    image: /media/harbor.webp
    url: /work/harbor/
  - name: Studio
    image: /media/studio.webp
```

```html
<div class="mo-block-imagegrid mo-is-not-prose mo-is-in-text" data-imagegrid data-open>
  <ul class="mo-staggered-grid mo-block-imagegrid__grid">
    <li data-tags="" data-index="0" data-caption="A morning at the old harbor.">
      <a class="mo-card mo-is-filled mo-has-media" href="/media/harbor.webp" data-image>
        <div class="mo-card__media-slot">
          <span class="mo-card__media" style="aspect-ratio: 1.5">
            <picture>
              <img src="/media/harbor.webp" width="1200" height="800" alt="Boats in the old harbor at sunrise." loading="eager" decoding="async" fetchpriority="high" />
            </picture>
          </span>
        </div>
      </a>
    </li>
    <li data-tags="" data-index="1">
      <a class="mo-card mo-is-filled mo-has-media" href="/media/studio.webp" data-image aria-label="Image">
        <div class="mo-card__media-slot">
          <span class="mo-card__media" style="aspect-ratio: 1.5">
            <picture>
              <img src="/media/studio.webp" width="1200" height="800" alt="" loading="eager" decoding="async" />
            </picture>
          </span>
        </div>
      </a>
    </li>
  </ul>
</div>
```

Material 3 has no HTML for Cards, so this example is inferred from the Card and from the HTML elements. The markup is Morpheme's choice. The example shows the filled card kind with no caption, and leaves out the filter, the viewer, the `srcset` of each image and its blurred preview.

Material 3 has no Image grid, so the sections below take the Material 3 parts from the Material 3 accessibility guidance for Cards, and take the behavior from the HTML elements the grid is made of, a list of links. A statement marked Morpheme's choice is a decision Morpheme made.

## What people must be able to do

People should be able to use assistive technology to navigate to a card and the elements within a card, and to get appropriate feedback based on input type.

Morpheme's choice: people reach each card, follow its link, and use the tag filter when the grid has one.

## Actionable or not

A card can be a non-actionable container, or it can be directly actionable without any buttons or links. This avoids stacking actionable elements.

Morpheme's choice: a card is directly actionable when a tap opens the image bigger. The whole card is the link to its image, and it holds no button. When a writer turns that off, a card is not actionable, and it has no link and no button. The grid draws no buttons on its cards, so no action sits on an actionable surface.

## Keyboard

A person can Tab to navigate between actionable elements of the cards. On directly actionable cards, Tab moves to the next card container. Space or Enter confirms an action.

Morpheme's choice, taking the behavior from the elements, links and buttons:

| Key | What it does |
| :--- | :--- |
| Tab | Moves focus to the next card, and to each filter chip and the clear button when the grid has them |
| Shift + Tab | Moves focus to the previous one |
| Enter | Follows the focused card's link, which opens the image bigger |
| Space or Enter | Turns the focused filter chip on or off, or clears the chosen tags |

- A card that is not a link is not a tab stop, as with non-actionable cards.
- The grid has no arrow-key navigation.
- A focus indicator appears around actionable elements when tabbing through cards.
- A native link follows on Enter, and Space scrolls the page, as browsers do. That is native link behavior. Material 3 says Space or Enter confirms an action, and a card is a link, not a button.
- After a person clears the tags, focus moves to the first filter chip.

## Focus

All interactive elements of cards need a tab stop so they can be focused. Directly actionable cards are tab stops.

Morpheme's choice: the focus indicator is on the card link, and the card's state layer shows too. The focus indicator is the outline every focusable element has, and it follows the card's corners. The Filled card's `focus-indicator` tokens are mapped to the grid (inferred). See [Specs](specs.md#tokens).

## Screen readers

About labeling elements:

- The informative contents of a card are verbalized when navigating to them with a screen reader.
- If an image in a card is purely decorative, hide it from screen readers.
- "Directly actionable cards can have the button or link role, depending on how they're used. Non-actionable cards are purely containers, so they don't need a role."

Morpheme's choice:

- The grid is a `ul` of `li`, one card each.
- A card that is a link has the `link` role, and its name comes from its image's alt text and from its caption when it shows one. A card that is not a link has no role.
- The image's alt text is the `description` of its media record. An image without one is decorative, and the markup gives it `alt=""`. See [Data](../../develop/data.md#references).
- An image with no alt text and a card with no caption would leave the link without a name. The link then gets the image's caption from its record, or else the site's text for "Image", as its `aria-label`.
- An image that carries information needs a `description` in its media record.
- The filter's chips are buttons that say whether they are pressed, and a chip that would leave no image is disabled. After each choice, a count of the shown images is announced.
- The viewer is a modal dialog with a name. Its close, previous and next buttons have names, and the position, such as "2 of 5", is announced.
- The reading order is the order of the items.

## Pointer

About touch and cursor:

- When a directly actionable card is tapped, a touch ripple appears across it. When it is hovered, the hover state provides a visual cue that it is interactive. When it is clicked, a ripple appears.
- Non-actionable cards don't ripple and have no hover state.

Morpheme's choice: a linked item has these. An item without a `url` has none.

## What the image grid keeps

Morpheme's choice:

- Each card is an `li` in a `ul`, and a card that opens the image is a link.
- A focus indicator on every card link and every filter chip.
- No text or icon on an image, because it isn't recommended for Cards.
- No arrow-key navigation in the grid, and no keyboard trap in the grid.

## Read more

- [Card accessibility](https://m3.material.io/components/cards/accessibility) in Material Design 3: use cases, keyboard, focus, labeling and pointer states for cards.
- [Card guidelines](https://m3.material.io/components/cards/guidelines) in Material Design 3: why text and icons on images are not recommended.
