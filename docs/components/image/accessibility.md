# Image

What an image's markup does for people who use a screen reader or larger text

## Guarantees

- **Name:** an image is a native `img` element, and its alt text is its `description`
- **Decorative:** a `decorative` image has `alt=""`, so a screen reader skips it
- **Missing alt text:** an image without a `description` has `alt=""`, and the site check reports it
- **SVG:** an SVG is read as one image with its alt text. A screen reader doesn't read the text inside it
- **Failed image:** when an image can't load, the browser shows its alt text in the frame
- **Motion:** the skeleton stands still for people who ask for less motion

## Keep it when you extend it

A block or part built on the image keeps these guarantees when it follows these rules:

1. Keep the `alt` attribute, also when it's empty
2. Mark an image as decorative when the text beside it already says the same
3. Write text that people need to read in the page, never only in the image

```html
<span class="mo-image-frame" style="aspect-ratio: 4 / 3">
  <img src="/images/map.svg" width="800" height="600" alt="The bakery is on the corner of Mill Street and Harbor Road" loading="lazy" decoding="async">
</span>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for alt text and what the site check reports

## What's missing

None.

## Open questions

None.
