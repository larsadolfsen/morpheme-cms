# Image

An image shows a photo, a drawing, or an SVG in a frame that keeps its place on the page while it loads

- Every image on a site is drawn the same way: in a card, a carousel, a post, and a popup
- The page never jumps, because the frame has the image's shape before the image arrives
- The browser gets the size that fits the screen, and loads an image only when it comes near the window
- An SVG is shown as an image, so nothing inside it can run

## When to use an image

1. Use an image to show something that words can't
2. Use a [card](../card/overview.md) when the image needs a heading, text, and buttons of its own
3. Use a [carousel](../carousel/overview.md) for several images in a row
4. Use a [video](../video/overview.md) for a recording. It shows its own image before it plays
5. Use an [icon](../../styles/icons.md) for a symbol in a button or beside a text

## Anatomy

An image has two parts, and each reads fields of the `ImageObject`.

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Frame | `width`, `height` | A box in the image's own shape, or in the shape of the place it stands in. It shows a skeleton while the image loads |
| Image | `contentUrl`, `encoding` | Fills the frame, and fades in when it arrives |

The skeleton shows only when the image hasn't arrived 200 ms after it came into view.

## Example

An image as an entry's `item`:

```json
{
  "@type": "ImageObject",
  "@id": "m3q7z",
  "description": "Six loaves cooling on a wooden shelf"
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Media](../../develop/media.md#every-image-is-an-imageobject), for every field of an image, and how an image is cropped
- [Security](../../develop/security.md#content-from-people), for which SVG files a site can have
- [Transition patterns](https://m3.material.io/styles/motion/transitions/transition-patterns) in Material 3, for the skeleton loader

## What's missing

None.

## Open questions

None.
