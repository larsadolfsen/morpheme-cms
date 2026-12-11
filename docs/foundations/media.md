# Media

Images and videos are blocks of their own, and each use of an image points to its media record by `@id`.

An image block with 1 image, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "b2n5",
  "componentType": "FilledCard",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e5h8",
      "position": 1,
      "item": {
        "@type": "ImageObject",
        "@id": "m3q7z",
        "caption": "A morning at the old harbor."
      }
    }
  ]
}
```

## Images and videos

An image or a video is a block of its own, an `ItemList` like every other block. Each image is an entry whose `item` is an `ImageObject`. Each video is an entry whose `item` is a `VideoObject`.

- One image is a list of one, like the example at the top of this page. More images in the same block make a grid of photos, and changing `componentType` makes them a carousel
- The page's text holds only words: headings, paragraphs, and lists. Images, videos, and tables are blocks

### Every image is an ImageObject

An image is always an `ImageObject`. Each image file has one media record, and every use of the image points to it by `@id`:

| In the media record | In each use |
| :--- | :--- |
| `contentUrl`, the file | `@id`, which record it uses |
| `width` and `height` in pixels, read from the file on upload | `focalPoint`, only in image blocks and on the featured image |
| `description`, the default alt text, and `decorative` | `description` and `decorative`, only when this use needs different ones |

An image use with its own crop, as JSON in the `item` that shows it:

```json
{ "image": { "@id": "m3q7z", "focalPoint": [0.5, 0.2] } }
```

- The same image can be cropped and described differently in each place it's used. Alt text describes an image's purpose where it is
- Changing the file or the default alt text in the media library changes every use that doesn't have its own
- The [index](data-model.md#index) and the [published JSON-LD](data-model.md#published-data) hold the full `ImageObject`, filled in from the record and the use

The `description` is the alt text. Whether an image is decorative is a setting of its own, `decorative`:

| `decorative` | `description` | The site draws |
| :--- | :--- | :--- |
| `true` | Ignored | `alt=""`, which screen readers skip |
| Not set | Has text | `alt="A slice of vegan lasagne"` |
| Not set | Missing or empty | `alt=""`, and the site check reports it |

Like the alt text, `decorative` has a default in the media record, which a use can change.

`width` and `height` give the browser the image's shape before it loads, so the page doesn't jump. The site works out the sizes it serves from the block's [`columnSpan`](layout.md#grid) and [`breakpoints`](layout.md#breakpoints). It writes them as the image's `srcset` and `sizes`. Nothing about those sizes is stored, so they follow when the block changes.

When an image block or a template shows an image in a fixed shape, the site crops it around the use's `focalPoint`. That's a position from the left and from the top, each between 0 and 1. The writer sets it by clicking on the image in the editor. Without one, the site crops around the center. Small images, like avatars and list thumbnails, are always cropped around the center.

### Every video is a VideoObject

A video is always a `VideoObject`:

| Field | Holds |
| :--- | :--- |
| `contentUrl` | The video file |
| `name` | What the video is. Screen readers read it |
| `description` | A short summary |
| `thumbnailUrl` | The image shown before the video plays |
| `caption` | The captions file, a `MediaObject` with `encodingFormat` `text/vtt` |
| `transcript` | The spoken text |

Captions aren't required. A writer can publish a video without them.

### Featured image

A page or post has one featured image, in its own `image`. It represents the page on cards and in search results. Whether it also shows on the page itself is part of the design. The template for posts or pages shows it or leaves it out. Other images are in image blocks.

The writer decides whether to use the same image again on the page, in an image block. The site never hides an image because it's already shown.

- When the writer chooses an image, `image` holds it
- When the writer hasn't, the featured image is the first image in the page's image blocks that isn't marked `decorative`. That holds on cards, in the template, in the share image's fallback, and in the JSON-LD. `image` is left out of the stored page. The editor works out the image on every save and puts it in the [index](data-model.md#index), so it follows the content
- A page with no images has no featured image

### Share image

The image social media shows when a page is shared is its `shareImage`, a use of a media record like any other image. Each image falls back to the next one:

1. `shareImage`, when the writer chose one
2. The featured image in `image`
3. The first image in the page's image blocks that isn't marked `decorative`

`shareImage` is used only for the page's `og:image` tag and is left out of the JSON-LD.

## Media in an entry

An entry has at most one media: an `image` or a `video` in its `item`, or an `icon` on the `ListItem`. Whether a card or carousel shows an image as an avatar is a setting of the block.

## Read more

- [Data model](data-model.md), for entries, references, rows, and the [fields Morpheme adds to schema.org](data-model.md#deviations-from-schemaorg), like `decorative`, `focalPoint`, and `shareImage`
- [Layout](layout.md), for `columnSpan`, `breakpoints`, and where each component shows an entry's image or video
- [Accessibility](accessibility.md), for alt text and what the site check reports
- [Data](../develop/data.md#images), for where media files are stored and how images are resized
- [ImageObject](https://schema.org/ImageObject) and [VideoObject](https://schema.org/VideoObject) on schema.org

## Notes

- The code stores a post's featured image as a path in `image`, with its alt text in `imageAlt` and the setting in `imageDecorative` (`site/content.config.ts`), not as an `ImageObject` with `description` and `decorative`
- The post layout skips the featured image when the text already has it (`heroImage` in `theme/layouts/PostLayout.astro:35`). The rule above replaces that
- The image block's `caption` sits on the `item`, and the media record table doesn't list it. Whether a caption belongs to the record or to each use isn't decided
- Later: whether the site check warns about a video without captions
- Later: credit for an image on its media record, with schema.org's `creator`, `creditText`, `copyrightNotice`, and `license`
