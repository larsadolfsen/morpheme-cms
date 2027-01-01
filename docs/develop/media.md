# Media

Images, videos, and other files are shown by one Media block, and each use of an image points to its media record by `@id`

A [Media](blocks/media/overview.md) block with 1 image, as JSON in the `data` column of its row:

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
        "description": "Fishing boats in the old harbor",
        "caption": "A morning at the old harbor."
      }
    }
  ]
}
```

## Images and videos

Images, videos, and any other file are shown by one block, the [Media](blocks/media/overview.md) block, an `ItemList` like every other block. There is no separate image, video, or gallery block:

- **Image:** an entry whose `item` is an `ImageObject`
- **Video:** an entry whose `item` is a `VideoObject`, drawn by the same card component as an image. A Media block's `componentType` is a card's, like `FilledCard`, and a card with only a video shows only its media. When a card is about something else that has a video, the video is in the `item`'s `video` instead. See [Card data](../components/card/data.md)
- **One image:** a list of one, like the example at the top of this page. How several show is a layout of the block: cards on the layout grid with `columnSpan`, or a carousel by changing `componentType`
- **Any file:** a sound, a PDF, or another file is a media record too. What it shows isn't decided yet
- **Page text:** holds only words: headings, paragraphs, lists, and simple tables. Images, videos, and other files are in a Media block, and so is a table that's a list of entries

### Every image is an ImageObject

An image is always an `ImageObject`. Each image file has one media record, and every use of the image points to that record by `@id`:

| In the media record | In each use |
| :--- | :--- |
| `contentUrl`, the address of the file, saved without the [personal information](../gateway/media.md#personal-information-in-a-file) in it | `@id`, which record it uses |
| `width` and `height` in pixels, read from the file on upload | `crop`, only in Media blocks and on the featured image |
| `encoding`, the smaller sizes of the image, each with its `contentUrl`, `width` and `height` | `focalPoint`, only in Media blocks |
| `description`, the default alt text, and `decorative` | `description` and `decorative`, copied from the record when you choose the image |
| | `caption`, the text shown under the image, when this use has one |

An image use with its own crop, as JSON in the `item` that shows it:

```json
{ "image": { "@id": "m3q7z", "description": "A slice of vegan lasagne", "crop": [0.1, 0.05, 0.8, 0.75], "focalPoint": [0.5, 0.2] } }
```

- **Each use:** you can crop and describe the same image differently in each place you use it, because alt text describes what an image is for where it appears
- **Media library:** changing the file changes every use. The default alt text is copied to each new use, so changing it never changes a use you already have
- **Reading:** the live loader and the [published JSON-LD](../data/schema-org-differences.md#published-data) give the full `ImageObject`, filled in from the record. Its `description` and `decorative` are always the use's own

The `description` is the alt text. Whether an image is decorative is a separate setting, `decorative`:

| `decorative` | `description` | The site draws |
| :--- | :--- | :--- |
| `true` | Ignored | `alt=""`, which screen readers skip |
| Not set | Has text | `alt="A slice of vegan lasagne"` |
| Not set | Missing or empty | `alt=""`, and the site check reports it |

Like the alt text, `decorative` has a default in the media record, which is copied to each new use.

`width` and `height` give the browser the image's shape before it loads, so the page doesn't jump. The site works out the sizes it serves from the block's [`columnSpan`](../foundations/layout/grids-spacing/grids.md#column-span) and [`breakpoints`](../foundations/layout/breakpoints/overview.md#block-breakpoints), and writes them as the image's `srcset` and `sizes`. Which of them a block uses isn't stored, so they follow when the block changes. `sizes` can only read the window, not a pane, so in a pane narrower than the window the browser may pick a larger image than the block needs.

While an image loads, its box shows Material 3's skeleton loader: a flat `--mo-sys-color-surface-container` fill with a subtle pulse, in the image's own shape, so the page doesn't jump. It shows only when the image hasn't arrived 200 ms after coming into view, which is the shortest wait Material 3 prints for a loading state, so an image that loads faster shows nothing. When the image arrives, it fades in on top. Morpheme stores and makes no blurred preview of an image, and a media provider's [`transform`](../gateway/media.md#media-providers) never has to produce one.

When a Media block or a layout shows an image in a fixed shape, the use's `crop` decides which part shows. In a Media block, where the writer picks the shape, its `focalPoint` does too. A featured image has no focal point, because its shape comes from the layout:

| | `crop` | `focalPoint` |
| :--- | :--- | :--- |
| **Holds** | The part of the image that shows | The point that matters most, like a face |
| **Value** | The part's left edge, top edge, width, and height, each between 0 and 1 of the whole image | A position from the left and from the top, each between 0 and 1 |
| **Setting it** | In the editor, the writer drags the image in its frame, and zooms | In the editor, the writer clicks the point on the image |
| **Without one** | The largest part that fits the shape | The center of the crop, or of the image when it has no crop |

- **One crop:** the writer crops at [compact](../foundations/layout/breakpoints/overview.md), in the shape the image has there. The same crop holds at every larger breakpoint, so it's never in `breakpoints`
- **Another shape:** when the shape changes, like at a larger breakpoint or when the writer picks another one, the new part is large enough to hold the crop, or as large as the image allows. In a Media block, the focal point is as close to its center as the edges of the image allow
- **Always filled:** the part never goes outside the image, so a frame has no empty edges
- **Small images:** avatars and list thumbnails are always cropped around the center

### Every video is a VideoObject

A video is always a `VideoObject`:

| Field | Holds |
| :--- | :--- |
| `contentUrl` | The address of the video file, saved without the [personal information](../gateway/media.md#personal-information-in-a-file) in it |
| `name` | What the video is. Screen readers read it |
| `description` | A short summary |
| `embedUrl` | A video on YouTube or Vimeo, instead of `contentUrl`: the address of its player. See [Embeds](#embeds) |
| `thumbnailUrl` | The image shown before the video plays |
| `caption` | The captions file, a `MediaObject` with `encodingFormat` `text/vtt` |
| `transcript` | The spoken text |

Captions aren't required, so a writer can publish a video without them.

### Embeds

A video that lives on YouTube or Vimeo has an `embedUrl` and no `contentUrl`, and a place on a map has a `hasMap`:

- **Video:** the page shows `thumbnailUrl` with a play button, and loads the outside player only when the visitor presses it, so the page loads no third-party code before then. The site's Content Security Policy lists the video host only on a page that has such a video. Captions work as for any video when the service has them, and `name` still names it for screen readers
- **Privacy:** YouTube plays from its no-cookie player and Vimeo with tracking off, and neither is contacted before the visitor presses play
- **Without JavaScript:** the thumbnail is a link to the video's own page
- **No thumbnail:** the site takes the service's own still image
- **Map:** a `Place` shows its `address` and a button to `hasMap`, which opens the map on the service's own page. A map drawn on the page needs an outside service, so it's a [connector app](../apps/permissions.md#roles), and the Appstore offers one
- **Privacy:** an embed that sets cookies is listed in the app's `cookies`, and the [Cookie banner](../apps/preinstalled/cookie-banner.md) asks before it loads

A YouTube video, as an entry's `item`:

```json
{
  "@type": "VideoObject",
  "@id": "v5n2",
  "name": "How we bake the bread",
  "embedUrl": "https://www.youtube.com/embed/abc123",
  "thumbnailUrl": { "@id": "m4t7" }
}
```

### Featured image

A page or post has one featured image, in its own `image`. It represents the page on cards and in search results. Whether it also shows on the page itself is up to the [layout](../data/pages-and-posts.md#layouts) for posts or pages, which shows it or leaves it out. Other images are in Media blocks.

The writer decides whether to use the same image again on the page, in a Media block. The site never hides an image because it's already shown.

- **One field:** `image` always holds the featured image, so cards, lists, the layout, and the JSON-LD read one field and never look in the blocks
- **Choose it:** in the page's settings, from the media library, or with **Use as featured image** on a Media block. Each one writes the image's reference to the page's `image`
- **First save:** when a page has no `image`, the editor sets it to the first image in the page's Media blocks that isn't marked `decorative`
- **After that:** it stays until you change it, so the image you see in the page's settings is always the one the site uses
- **Deleted image:** when the image it points to is deleted for good, `image` is cleared, and the next save fills it again
- **No images:** a page with no images has no featured image

### Share image

When a page is shared on social media, the image shown is its `shareImage`, a use of a media record like any other image. Each image in this list falls back to the next one:

1. `shareImage`, when the writer chose one
2. The featured image in `image`

The site uses `shareImage` only for the page's `og:image` tag, and leaves it out of the JSON-LD.

## Media in an entry

An entry has at most one media: an `image` or a `video` in its `item`, or an `icon` on the `ListItem`. Whether a card or a carousel shows an image as an avatar is a setting of the block.

## Read more

- [Data model](../data/overview.md), for entries, references, rows, and the [fields Morpheme adds to schema.org](../data/schema-org-differences.md#deviations-from-schemaorg), like `decorative`, `crop`, `focalPoint`, and `shareImage`
- [Grids](../foundations/layout/grids-spacing/grids.md#column-span) and [Breakpoints](../foundations/layout/breakpoints/overview.md#block-breakpoints), for `columnSpan` and `breakpoints`
- [Data model](../data/page-text-and-blocks.md#where-each-part-shows), for where each component shows an entry's image or video
- [Accessibility](../foundations/accessibility.md), for alt text and what the site check reports
- [Data](../data/overview.md#images), for where media files are stored and how images are resized
- [ImageObject](https://schema.org/ImageObject) and [VideoObject](https://schema.org/VideoObject) on schema.org

## What's missing

- What a sound, a PDF, or another file shows in a Media block.
- Later: whether the site check warns about a video without captions.
- Later: credit for an image on its media record, with schema.org's `creator`, `creditText`, `copyrightNotice`, and `license`.

## Open questions

None.
