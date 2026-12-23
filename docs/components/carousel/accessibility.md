# Carousel

What a carousel's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Region:** the carousel is a region with the `carousel` role description and a name. Tab places focus on the first item, then Tab or the arrow keys move between items. Up and Down move focus out of the carousel
- **Links:** an item with a `url` is a native link. Enter follows it, and Space scrolls the page: a native link keeps the browser's and the screen reader's own behavior
- **Show all:** a native `button` after the carousel opens every item in a grid, so people reach every item without scrolling sideways
- **Reduced motion:** with it on, items don't change size as they scroll and have no parallax

## Keep it when you extend it

A block or part built on the carousel keeps these guarantees when it follows these rules:

1. Name the region with the heading right above the block, and give each slide a label like "1 of 2"
2. Use a native `a` for an item with a `url`
3. Keep a Show all button after the carousel
4. Turn off size changes and parallax with `prefers-reduced-motion`
5. Keep the DOM order as the reading order

```html
<div class="mo-carousel mo-carousel--contained" role="region" aria-roledescription="carousel" aria-label="Features">
  <ul class="mo-carousel__items" aria-label="Features">
    <li class="mo-carousel__item" aria-roledescription="slide" aria-label="1 of 2">
      <div class="mo-carousel__item-mask">
        <a class="mo-block-carousel__item" href="/speed/">
          <span class="mo-block-carousel__item-label">
            <span class="mo-block-carousel__item-title">Fast</span>
            <span class="mo-block-carousel__item-text">Pages are served from the edge.</span>
          </span>
        </a>
      </div>
    </li>
  </ul>
</div>
<div class="mo-block-carousel__show-all">…</div>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets
- [Accessibility](https://m3.material.io/components/carousel/accessibility) of carousels in Material 3

## What's missing

None.

## Open questions

None.
