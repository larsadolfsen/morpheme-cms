# Video

A video shows an image with a play button, and plays a video from YouTube or Vimeo when you press it

- Use a video to show something that text or an image can't
- Nothing loads from YouTube or Vimeo until the visitor presses play, so the page stays fast and private
- The same video is used on a page, in a card, and in a carousel
- Without JavaScript, it's a link to the video's own page

## When to use a video

1. Use a video for a recording on YouTube or Vimeo
2. Use a [card](../card/overview.md) when the video needs a heading, text, and buttons of its own
3. Use a [carousel](../carousel/overview.md) for several videos and images in a row

## Anatomy

A video is one link with three parts, and each reads one field of the `VideoObject`.

| Part | Field | Shown as |
| :--- | :--- | :--- |
| Container | `embedUrl` | A 16:9 box. In a card or a carousel, it takes the shape of the place it stands in |
| Image | `thumbnailUrl` | Fills the box, with a scrim under the title. Without one, the site shows the service's own still image |
| Play button | None | A filled [icon button](../icon-button/overview.md) in the middle |
| Title | `name` | Two lines at most, at the bottom. In a carousel, the item's own label shows the title instead |

The play button has a shape of its own and the title has a scrim, so both can be read on any image. A video with no image at all shows its title on a plain surface.

## Example

A video on YouTube, as an entry's `item`:

```json
{
  "@type": "VideoObject",
  "@id": "v5n2",
  "name": "How we bake the bread",
  "embedUrl": "https://www.youtube.com/embed/abc123",
  "thumbnailUrl": { "@id": "m4t7" }
}
```

## Read more

- [Data](data.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Media](../../develop/media.md#every-video-is-a-videoobject), for every field of a video, and what loads when
- [Cards guidelines](https://m3.material.io/components/cards/guidelines) in Material 3, for text and icons on images

## What's missing

- The player for a video from the media library, which has a `contentUrl`

## Open questions

None.
