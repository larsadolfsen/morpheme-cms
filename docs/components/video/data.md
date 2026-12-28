# Video

What a video stores and reads: its names, values, and fields

## Fields

A video reads these fields of a `VideoObject`. [Media](../../develop/media.md#every-video-is-a-videoobject) lists the rest.

| Field | Type | Required | Holds |
| :--- | :--- | :--- | :--- |
| `embedUrl` | URL | Yes | The address of the video's player on YouTube or Vimeo |
| `name` | Text | Yes | What the video is. It's shown on the image, and it names the player |
| `thumbnailUrl` | Reference | No | The image shown before the video plays. Without one, the site takes the service's own still image |

A video has no `componentType`, because it has no variants.

## Example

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

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Media](../../develop/media.md#embeds), for how a video from another service is stored and loaded

## What's missing

None.

## Open questions

None.
