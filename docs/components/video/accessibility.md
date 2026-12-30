# Video

What a video's markup and keys do for people who use a screen reader, a keyboard, or larger text

## Guarantees

- **Link:** a video is one native link with one tab stop. Its title is its text, so a screen reader reads what the video is
- **Keys:** Enter plays the video
- **Focus:** the focus moves to the player when it opens, so the next key goes to the video
- **Player:** the player is an `iframe` named by the video's `name`
- **Image:** the image's alt text is empty unless the writer adds one, because the title already says what the video is
- **Without JavaScript:** the link opens the video's own page

## Keep it when you extend it

A block or part built on the video keeps these guarantees when it follows these rules:

1. Keep the `href`, so the video can be opened without the script
2. Keep the title as text in the link. The play button is only an icon
3. Put no other link or button inside the link
4. Give every video a `name` that says what it is

```html
<span class="mo-video">
  <a class="mo-video__link" href="https://vimeo.com/123456" data-video="https://player.vimeo.com/video/123456?dnt=1&amp;autoplay=1" data-title="A tour of the bakery">
    <span class="mo-icon-button mo-icon-button--filled mo-video__play"><svg aria-hidden="true">…</svg></span>
    <span class="mo-video__title">A tour of the bakery</span>
  </a>
</span>
```

Contrast and focus indicators are covered by [Accessibility](../../foundations/accessibility.md).

## Read more

- [Overview](overview.md), [Data](data.md), and [Code](code.md), the other tabs of this page
- [Accessibility](../../foundations/accessibility.md), for contrast, focus indicators, and the rest of what every component meets

## What's missing

None.

## Open questions

None.
