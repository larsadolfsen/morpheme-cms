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
- **Originals stay:** the file a person uploaded is never changed, so nothing in it is lost. The original of an image or a video is private, because it can hold personal information, like the GPS position where it was made or the name of the person who made it, and only people with an account on the site can open it
- **Images and videos on the site:** visitors get a full-size copy, and for an image its smaller sizes. None of them holds the personal information in the file: a copy leaves out everything a camera or a program wrote into the file, like the GPS position, the date, names, a copyright notice, and the camera's serial number, and keeps only what's needed to show it right, like its colors. What the image or video shows is the same. `contentUrl` is the address of the full-size copy, and a transform reads that copy, never the original
- **Private files:** an image or a video that is private itself, like one sent through a form, gets no public copy. Only people who may open it see it, in any size
- **Permissions at install:** the editor lists the provider's hosts and says it reads and writes all of the site's files, public and private. Morpheme shows the permissions and takes no responsibility for the platform
- **Export:** `morpheme export` copies the files visitors get. The originals stay out unless you add `--private`, and the command says so. See [CLI](../develop/cli.md)
- **Providers without private files:** a provider with no way to keep a file private isn't offered for a site's private media, and the site serves those itself
- **Credentials:** secret settings, as for a storage provider

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

- How a signed-in person opens an original.

## Open questions

- Do visitors also get a copy without personal information of other files, like a PDF or a sound?
