# Video

The markup, classes, and tokens of a video, and how to use and extend them in an app or a theme

## Names

Its names in the markup and the theme:

| Name | Value |
| :--- | :--- |
| Class | `mo-video` |
| Parts | `mo-video__link`, `mo-video__image`, `mo-video__play`, `mo-video__title`, `mo-video__player` |
| Title drawn by the part around it | `mo-visually-hidden` instead of `mo-video__title`, so the link keeps its name |
| Tokens | None of its own. It uses the system tokens, and the play button uses the [icon button](../icon-button/code.md)'s |

## Markup

Before it plays, a video is a link to its own page on YouTube or Vimeo. `data-video` holds the address of the player, and `data-title` its name:

```html
<span class="mo-video">
  <a class="mo-video__link" href="https://www.youtube.com/watch?v=abc123" data-video="https://www.youtube-nocookie.com/embed/abc123?autoplay=1" data-title="How we bake the bread">
    <span class="mo-image-frame mo-video__image"><img src="/images/bread.webp" alt="" loading="lazy"></span>
    <span class="mo-icon-button mo-icon-button--filled mo-video__play"><svg aria-hidden="true">…</svg></span>
    <span class="mo-video__title">How we bake the bread</span>
  </a>
</span>
```

When the visitor presses it, the site's script puts the player in the link's place, in the same box. A video that is a plain item of a carousel opens in the [lightbox](../carousel/full-screen.md#lightbox) instead:

```html
<span class="mo-video">
  <iframe class="mo-video__player" src="https://www.youtube-nocookie.com/embed/abc123?autoplay=1" title="How we bake the bread" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
</span>
```

## Use a video in an app

An app draws with the theme's components and reads only design tokens. It uses no utility classes. See [Apps](../../apps/overview.md#what-an-app-adds).

1. Read `embedUrl`, `name`, and `thumbnailUrl` on the entry's `item`. See [Data](data.md)
2. Render the link with its image, play button, and title, as shown in the markup
3. Place it with a grid or a width. The video sets its own height from its 16:9 shape
4. Add no script. The site's own script plays every `a` element with `data-video`

## Build a block on the video

A new block can reuse the video, so every theme styles it. A recipe block is an app block that shows a video above its steps.

1. Create the app's block folder, `src/apps/recipes/blocks/recipe/`
2. Store the video as the entry's `item`, a `VideoObject`:

```json
{
  "@type": "VideoObject",
  "name": "How we bake the bread",
  "embedUrl": "https://www.youtube.com/embed/abc123"
}
```

3. Render the video's markup above the steps, and place it with the block's own class:

```css
.mo-block-recipe__video {
  max-inline-size: var(--mo-comp-block-text-measure-max);
}
```

## Use a video in a theme

A theme changes a video through the system tokens in its `styles/global.css`, such as the corner it has in a page's text:

```css
:root {
  --mo-sys-shape-corner-large: 16px;
}
```

## Read more

- [Overview](overview.md), [Data](data.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Media](../../develop/media.md#embeds), for the security policy and the privacy of an outside player

## What's missing

None.

## Open questions

None.
