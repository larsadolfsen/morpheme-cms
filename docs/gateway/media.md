# Media contract

The site uploads, lists, and deletes files through one contract, wherever the files are kept

## Media providers

A media provider is an app that connects Morpheme's media contract to a place for files, like Dropbox, a bucket, or an image service. An app for R2, a folder on the disk, or S3 is one. It's declared like a [storage provider](storage-providers.md#storage-providers) and runs no code on the site: the gateway makes each request.

| Operation | The provider's request template | Does |
| :--- | :--- | :--- |
| `put` | `put` | Saves a file under a path |
| `delete` | `delete` | Removes the file at a path |
| `list` | `list` | Lists the files under a path, with their sizes |
| `address` | `address` | The address the browser fetches a file from, like a CDN's, for a path. Without one, the site serves the file |
| `transform` | `transform` | Optional. An address for the file at a width and a format |

- **Transform:** a URL template that may use `{path}`, `{width}`, `{height}`, `{format}`, `{quality}`, and `{fit}`, like `https://cdn.example.com/{path}?w={width}&f={format}`. With one, the site asks for the sizes a block needs, from its `columnSpan` and `breakpoints`, in `avif` or `webp`, and writes them as `srcset`. Nothing is stored for them
- **Without a transform:** Morpheme makes the smaller sizes itself when a file is uploaded, as WebP at the widths the layouts use, and saves them next to the original with `put`. The browser never has to downsize a file for the provider
- **Originals stay:** the file a person uploaded is never changed, so nothing in it is lost. The original of an image is private, because it can hold the GPS position where it was taken, and only people with an account on the site can open it
- **Images on the site:** visitors get a full-size copy of the image, and its smaller sizes. None of them holds the GPS position. `contentUrl` is the address of the full-size copy, and a transform reads that copy, never the original
- **Private images:** an image that is private itself, like one sent through a form, gets no public copy. Only people who may open it see it, in any size
- **Permissions at install:** the editor lists the provider's hosts and says it reads and writes all of the site's files, public and private. Morpheme shows the permissions and takes no responsibility for the platform
- **Private files:** a provider with no way to keep a file private isn't offered for a site's private media, and the site serves those itself
- **Credentials:** secret settings, as for a storage provider

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

- How a signed-in person opens an original.

## Open questions

- Does the site's copy of a video leave out the GPS position where it was filmed?
- Does `morpheme export` without `--private` copy the original images?
