# Carousel

A carousel shows each entry of an `ItemList` as an item in one scrolling row, in one of six layouts

- A block of entries in one scrolling row
- Six variants: multi-browse, uncontained, uncontained multi-aspect ratio, hero, center-aligned hero, full-screen
- Every carousel reads the same entry data, so you can switch variants without losing content

## Variants

A carousel's variants are called layouts.

| Variant | `componentType` |
| :--- | :--- |
| [Multi-browse carousel](multi-browse.md) | `MultiBrowseCarousel` |
| [Uncontained carousel](uncontained.md) | `UncontainedCarousel` |
| [Uncontained multi-aspect ratio carousel](uncontained-multi-aspect-ratio.md) | `UncontainedMultiAspectRatioCarousel` |
| [Hero carousel](hero.md) | `HeroCarousel` |
| [Center-aligned hero carousel](center-aligned-hero.md) | `CenterAlignedHeroCarousel` |
| [Full-screen carousel](full-screen.md) | `FullScreenCarousel` |

## Add a carousel

1. In the editor, open the insert menu and choose **Carousel**.
2. In the block's settings, choose a variant.

To add one from code or AI, save a block with one of the `componentType` values above. See [Saving](../../develop/data.md#saving).

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Data model](../../foundations/data-model.md), for `ItemList`, `ListItem`, and `componentType`
- [Card](../card/overview.md), for items with more text
- [Design tokens](../../foundations/design-tokens.md), for how a Material 3 token name becomes a `--mo-` token
- [Overview](https://m3.material.io/components/carousel/overview), [Specs](https://m3.material.io/components/carousel/specs), [Guidelines](https://m3.material.io/components/carousel/guidelines), and [Accessibility](https://m3.material.io/components/carousel/accessibility) of carousels in Material 3

## What's missing

None.

## Open questions

None.
