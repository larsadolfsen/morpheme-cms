# Carousel

The markup, classes, and tokens of a carousel, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-carousel` |
| Variant classes | Multi-browse carousel: `mo-carousel--contained mo-carousel--multi-browse`<br>Uncontained carousel: none<br>Uncontained multi-aspect ratio carousel: `mo-carousel--multi-aspect`<br>Hero carousel: `mo-carousel--contained mo-carousel--hero`<br>Center-aligned hero carousel: `mo-carousel--contained mo-carousel--hero mo-carousel__center`<br>Full-screen carousel: `mo-carousel--contained mo-carousel--full-screen` |
| Tokens | `--mo-comp-carousel-item-*` |

## Markup

The carousel is a region with a name. Its items are a `ul`, each item a slide, and an item with a `url` is an `a`. The markup leaves out the images and the Show all button's content:

```html
<div class="mo-carousel mo-carousel--contained" role="region" aria-roledescription="carousel" aria-label="Features">
  <ul class="mo-carousel__items" aria-label="Features">
    <li class="mo-carousel__item" aria-roledescription="slide" aria-label="1 of 2">
      <div class="mo-carousel__item-mask">
        <a class="mo-carousel-item" href="/speed/">
          <span class="mo-carousel-item__label">
            <span class="mo-carousel-item__title">Fast</span>
            <span class="mo-carousel-item__text">Pages are served from the edge.</span>
          </span>
        </a>
      </div>
    </li>
  </ul>
</div>
<div class="mo-carousel__show-all">…</div>
```

The track scrolls natively and snaps to its slides with CSS scroll snap on its scrolling axis, with `overscroll-behavior-x: contain`, so a swipe at an end stays on the carousel. The previous and next controls and one marker for each slide are `button` elements, named by their destination, and they scroll the track. After the scrolling settles, a polite status region says which slide is shown, whether it came from a control, a marker, or a swipe. When a control that has focus is disabled at an end, the focus moves to the other control.

Each layout page has the full markup and the tokens a theme fills.

## Use a carousel in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Read the block's `componentType` and each entry. See [Data](data.md)
2. Render a `div` with `mo-carousel`, the variant's classes, `role="region"`, and `aria-roledescription="carousel"`, named by the heading right above the block with `aria-label`
3. Render the items in a `ul` with `mo-carousel__items`, each an `li` with `mo-carousel__item`, `aria-roledescription="slide"`, and a label like "1 of 2"
4. Render an item with a `url` as an `a`
5. Add a Show all button after the carousel that opens every item in a grid
6. Turn off the size change and the parallax when the visitor prefers reduced motion

## Use a carousel in a theme

A theme changes a carousel by setting its tokens. A token it leaves out keeps the base theme's value. See [Themes](../../develop/themes.md#make-a-theme).

1. Open `src/themes/<id>/styles/global.css`
2. Set the tokens of the carousel, from the variant page's token list
3. Save the theme. The site shows the change within seconds

```css
:root {
  --mo-comp-carousel-item-container-shape: var(--mo-sys-shape-corner-extra-large);
}
```

## Build a block on the carousel

A new block can reuse the carousel's classes, so every theme styles it. A team members block shows each person as one item.

1. Create the app's block folder, `src/apps/shop/blocks/team/`
2. Store the block as an `ItemList` whose entries are `Person` items:

```json
{
  "@type": "ItemList",
  "@id": "t5m2",
  "componentType": "MultiBrowseCarousel",
  "itemListElement": [
    { "@type": "ListItem", "@id": "e1a3", "position": 1,
      "item": { "@type": "Person", "name": "Mette", "description": "Head baker", "image": { "@id": "m3pe", "description": "Mette in the bakery" } } }
  ]
}
```

3. Render each entry with the carousel's classes, and a class of the block's own for anything extra:

```html
<div class="mo-carousel mo-carousel--contained mo-carousel--multi-browse mo-block-team" role="region" aria-roledescription="carousel" aria-label="Team">
  <ul class="mo-carousel__items" aria-label="Team">
    <li class="mo-carousel__item" aria-roledescription="slide" aria-label="1 of 1">
      <div class="mo-carousel__item-mask">…</div>
    </li>
  </ul>
</div>
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Specs](https://m3.material.io/components/carousel/specs) of carousels in Material 3

## What's missing

None.

## Open questions

None.
