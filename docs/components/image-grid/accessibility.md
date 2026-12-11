# Image grid accessibility

An image grid is a list of figures, so people reach its links with Tab and hear each image's text, and a theme must keep the focus indicator and the contrast.

```block
"@type": ItemList
view: image-grid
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
<ul class="mo-image-grid" role="list" aria-label="Our work">
  <li>
    <a href="/work/harbor/">
      <figure>
        <img src="/media/harbor.webp" alt="Boats in the old harbor at sunrise." width="1200" height="800" />
        <figcaption>
          <strong>Harbor</strong>
          <span>A morning at the old harbor.</span>
        </figcaption>
      </figure>
    </a>
  </li>
  <li>
    <figure>
      <img src="/media/studio.webp" alt="" width="1200" height="800" />
      <figcaption>
        <strong>Studio</strong>
      </figcaption>
    </figure>
  </li>
</ul>
<a href="/work/">Show all</a>
```

The tabs print no HTML, so this example is inferred from them and from the HTML elements: Morpheme's own markup.

Material 3 has no Image grid, so the sections below take the Material 3 parts from the [Accessibility tab for Cards](https://m3.material.io/components/cards/accessibility), and take the behavior from the HTML element the grid is. Each section says which it uses. A statement marked Morpheme is Morpheme's own, not the tab's.

## What people must be able to do

From **Use cases**: people should be able to use assistive technology to navigate to a card and the elements within a card, and to get appropriate feedback based on input type documented under Interaction & style.

Morpheme: people reach the grid, each image and each link in it, and follow a link.

## Actionable or not

From **Interaction & style**: a card can be a non-actionable container, or it can be directly actionable without any buttons or links. This avoids stacking actionable elements.

Morpheme: an item with a `url` is directly actionable, and the whole `figure` is inside the link. An item without a `url` is not actionable, and it has no link and no button. The grid draws no buttons, so no action sits on an actionable surface.

## Keyboard

The Accessibility tab, **Keyboard** and **Keyboard navigation**, prints: "A person can Tab to navigate between actionable elements of the cards", and "Directly actionable cards: Move to next card container". Space or Enter confirms an action.

Morpheme, taking the behavior from the element, a list of links:

| Key | What it does |
| :--- | :--- |
| Tab | Moves focus to the next link in the grid, and then to the "Show all" link |
| Shift + Tab | Moves focus to the previous link |
| Enter | Follows the focused link |

- An item without a `url` is not a tab stop, as the tab says of non-actionable cards.
- The grid has no arrow-key navigation.
- The Accessibility tab, **Interaction & style**, **Keyboard**, prints: "A focus indicator appears around actionable elements when tabbing through cards."
- A native link follows on Enter, and Space scrolls the page, as browsers do. That is the element's own behavior and Morpheme's own statement, not the tab's. The tab says Space or Enter confirms an action, and the grid draws no button.

## Focus

From **Focus**: all interactive elements of cards need a tab stop so they can be focused. Directly actionable cards are tab stops.

Morpheme: the focus indicator is on the link. Its color, thickness and offset are the Filled card's `focus-indicator` tokens, mapped to the grid (inferred). See [Specs](specs.md#tokens).

## Screen readers

From **Labeling elements**:

- The informative contents of a card are verbalized when navigating to them with a screen reader.
- If an image in a card is purely decorative, hide it from screen readers.
- "Directly actionable cards can have the button or link role, depending on how they're used. Non-actionable cards are purely containers, so they don't need a role."

Morpheme:

- The grid is a `ul` with `role="list"`, so a screen reader announces a list and its number of items. Modern Web Guidance says Safari removes list semantics from a `ul` outside `nav` when `list-style: none` or `display: grid` is applied, and that `role="list"` restores them. The [List page](../list/accessibility.md) does the same. The `ItemList`'s `name` is its accessible name (`aria-label`). A grid without a `name` has no label.
- Each item is an `li` with a `figure`. The `figcaption` is the figure's caption, and it is the link's name together with the image's alt text when the item is a link.
- An item with a `url` is an `a`, so it has the `link` role. An item without one has no role.
- The image's alt text is the `description` of its media record. An image without one is decorative, and the markup gives it `alt=""`. See [Data](../../develop/data.md#references).
- An image that carries information needs a `description` in its media record. Otherwise a link whose caption is empty has no name.
- The reading order is the order of the items.

## Pointer

From **Interaction & style**, "Touch" and "Cursor":

- When a directly actionable card is tapped, a touch ripple appears across it. When it is hovered, the hover state provides a visual cue that it is interactive. When it is clicked, a ripple appears.
- Non-actionable cards don't ripple and have no hover state.

Morpheme: a linked item has these. An item without a `url` has none.

## What the base theme guarantees

Morpheme's own guarantees, from [Accessibility](../../foundations/accessibility.md), not from the tab:

- The base theme meets WCAG 2.2 AA, so the caption text meets the contrast minimums in every color scheme.
- Every link works with a keyboard and shows a visible focus indicator.
- Targets are at least 24 by 24 CSS pixels.

## What a theme must keep

Morpheme's own rules:

- The `ul` with `role="list"`, and the `li`, `figure` and `figcaption` elements, so assistive technology announces a list of figures.
- The `ItemList`'s `name` as the grid's `aria-label`.
- A focus indicator on every link, with the contrast of the base theme.
- No text or icon on an image, because the Guidelines tab for Cards says it isn't recommended. When a theme does it, the text keeps a contrast that meets WCAG 2.2 AA.
- No arrow-key navigation, and no keyboard trap.
