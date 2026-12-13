# Carousel

The markup, classes, and tokens of a carousel

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-carousel` |
| Variant classes | Multi-browse carousel: `mo-is-contained mo-is-multi-browse`<br>Uncontained carousel: none<br>Uncontained multi-aspect ratio carousel: `mo-is-multi-aspect`<br>Hero carousel: `mo-is-contained mo-is-hero`<br>Center-aligned hero carousel: `mo-is-contained mo-is-hero mo-carousel__center`<br>Full-screen carousel: `mo-is-contained mo-is-full-screen` |
| Tokens | `--mo-comp-carousel-item-*` |

## Markup

The carousel is a region with a name. Its items are a `ul`, each item a slide, and an item with a `url` is an `a`. The markup leaves out the images and the Show all button's content:

```html
<div class="mo-carousel mo-is-contained" role="region" aria-roledescription="carousel" aria-label="Features">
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

Each layout page has the full markup and the tokens a theme fills.

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Specs](https://m3.material.io/components/carousel/specs) of carousels in Material 3

## What's missing

None.

## Open questions

None.
