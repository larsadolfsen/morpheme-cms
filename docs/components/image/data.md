# Image

What an image stores and reads: its names, values, and fields

## Fields

An image reads these fields of an `ImageObject`. [Media](../../develop/media.md#every-image-is-an-imageobject) says which are in the media record, and which are the use's own.

| Field | Type | Required | Holds |
| :--- | :--- | :--- | :--- |
| `contentUrl` | URL | Yes | The address of the image file |
| `width`, `height` | Number | No | The size of the file in pixels. The frame takes its shape from them |
| `encoding` | List of `ImageObject` | No | The smaller sizes of the image, for the browser to choose from |
| `description` | Text | No | The alt text |
| `decorative` | Boolean | No | `true` for an image that only decorates. Its alt text is empty |
| `crop` | List of 4 numbers | No | The part of the image that shows in a fixed shape: left, top, width, and height |
| `focalPoint` | List of 2 numbers | No | The point that stays as close to the center as possible when the shape changes |

An image has no `componentType`, because it has no variants.

## Example

The media record of an image, with one smaller size:

```json
{
  "@type": "ImageObject",
  "@id": "m3q7z",
  "contentUrl": "/images/bread.webp",
  "width": 1600,
  "height": 1067,
  "encoding": [{ "@type": "ImageObject", "contentUrl": "/images/bread-800.webp", "width": 800, "height": 533 }],
  "description": "Six loaves cooling on a wooden shelf"
}
```

## Read more

- [Overview](overview.md), [Code](code.md), and [Accessibility](accessibility.md), the other tabs of this page
- [Media](../../develop/media.md#every-image-is-an-imageobject), for the media record and each use of it

## What's missing

None.

## Open questions

None.
