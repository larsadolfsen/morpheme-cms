# Carousel accessibility

A carousel must let people reach every item with a keyboard or assistive technology, and a theme must keep the focus indicator, the contrast and the reduced-motion behavior.

```block
"@type": ItemList
view: carousel
name: Features
url: /features/
itemListElement:
  - name: Fast
    description: Static pages served from the edge.
    image: /media/fast.webp
    url: /speed/
  - name: Safe
    description: No database and no plugins to patch.
    image: /media/safe.webp
    url: /security/
```

```html
<div class="mo-carousel mo-is-contained mo-is-multi-browse" role="region" aria-roledescription="carousel" aria-label="Features">
  <ul class="mo-carousel__items" tabindex="0" aria-label="Features">
    <li class="mo-carousel__item" aria-roledescription="slide" aria-label="1 of 2">
      <div class="mo-carousel__item-mask">
        <a class="mo-block-carousel__item" href="/speed/">
          <span class="mo-block-carousel__item-label">
            <span class="mo-block-carousel__item-title">Fast</span>
          </span>
        </a>
      </div>
      <span class="mo-carousel__item-ring" aria-hidden="true"></span>
    </li>
    <li class="mo-carousel__item" aria-roledescription="slide" aria-label="2 of 2">
      <div class="mo-carousel__item-mask">
        <a class="mo-block-carousel__item" href="/security/">
          <span class="mo-block-carousel__item-label">
            <span class="mo-block-carousel__item-title">Safe</span>
          </span>
        </a>
      </div>
      <span class="mo-carousel__item-ring" aria-hidden="true"></span>
    </li>
  </ul>
</div>
```

The example is Morpheme's mapping onto native elements. It is inferred. The `aria-label` is the `ItemList`'s `name`. It is Morpheme's choice.

A statement marked Morpheme is Morpheme's choice.

## What people must be able to do

People should be able to use assistive technology to:

- Navigate to the carousel container.
- Navigate between different carousel items.
- Activate a carousel item.
- Skip over the carousel items.

## Reaching every item

- On vertically scrolling pages, carousels require an accessible way to view all the items without horizontally scrolling. This doesn't apply to full-screen carousels.
- Material recommends a Show all button below the carousel, which opens a dedicated vertically scrolling page of all carousel items. The button has a padding of 4dp.
- If the carousel has a header, an arrow icon button can replace the Show all button. Place the arrow directly next to the header or in the same row. The header is also displayed on the page of all items. Headers align with the leading edge, and the arrow icon has a size of 48dp.
- Avoid customizing the solution when possible. If a product needs an alternative, add a Show all button in nearby navigation, or add alternative control buttons close to the carousel.
- Avoid adding buttons into the carousel container or beside it, and place any buttons above or below the carousel. Don't cover the carousel with buttons or other UI.

Morpheme's choice:

- The block draws a Show all button after the carousel (`theme/blocks/carousel/View.tsx:247-251`). A script opens a page of its own with every item in a grid, and its back arrow returns (`theme/blocks/carousel/script.ts:62-65`).
- When the carousel has a `header` setting, the block draws the header with an arrow icon button next to it instead of the Show all button (`View.tsx:207-217`). The page of all items then has the header as its title.
- Both are native `button` elements, not links. The `ItemList`'s `url` is not what they open. How the data model's `header` and the collection's `url` relate is not checked on this page.

## Keyboard

- When navigating to a carousel using assistive technology, Tab places initial focus on the first carousel item. Then Tab or the arrow keys navigate the items.
- The up and down arrow keys leave the carousel and focus the next element on the page, like the Show all button.
- Do: set initial focus on the first carousel item, and use arrows to navigate items.
- Don't: avoid focusing on the carousel container.

| Key | Action |
| :--- | :--- |
| Tab or arrows | Moves to the previous or next carousel item |
| Space or Enter | Activates the focused carousel item |

Morpheme: a carousel item with a link follows it with Enter only. Space scrolls the page, as it does on any link. This differs from Material 3 and is a deviation approved by the owner on 2026-12-11: see [Deviations from Material 3](specs.md#deviations-from-material-3). The other keys are the target for a theme. How the base theme handles them today isn't stated on this page.

## Screen readers

- The carousel container has the container role, and is labelled appropriately.
- Each carousel may have a different number of items, so the label reads out the total number of items and the current item in focus.

Morpheme: the container is a `div` with `role="region"`, `aria-roledescription="carousel"` and an `aria-label`. The label is the carousel's `name`, else its `header`, else the word "carousel" (`theme/blocks/carousel/View.tsx:222`). Material 3 gives no HTML for its "container role", so the choice of `region` is inferred. Inside it, a `ul` that the keyboard can reach has the same `aria-label`, and each item is an `li` with `aria-roledescription="slide"` and the label "N of M": its place and the total (`theme/ui/Carousel.tsx:124-141`). That label names the item's place, not the item in focus, and how a screen reader reads it is not checked.

## Pointer

- Tapping a carousel item changes the shape slightly and creates a touch ripple.
- The hover state provides a visual cue that the item is interactive.
- Clicking an item creates a ripple.

## Reduced motion

- When reduced motion settings are on, the parallax effect should be removed and carousel items should no longer expand as they come into view. All items are the same size.
- Carousels with reduced motion reach the edges of the window to avoid clipping visuals.
- For hero carousels with reduced motion, the small carousel item is only partially shown on screen.

## What a theme must keep

Morpheme's choice, except the way to reach every item and the reduced-motion behavior, which Material 3 requires.

- The same contrast of the focus indicator and of the item text as the base theme.
- A focus indicator on every item that has a `url`.
- A way to reach every item without horizontal scrolling on a vertically scrolling page.
- The DOM order as the reading order. Don't reorder items with CSS.
- Reduced-motion behavior as in [Reduced motion](#reduced-motion).

## Read more

- [Carousel accessibility](https://m3.material.io/components/carousel/accessibility) in Material Design 3: use cases, scrolling-page requirements, focus, keys, labels and reduced motion.
- [Carousel specs](specs.md#deviations-from-material-3): the approved deviation on the key that follows an item's link.
