# Media contract

The site uploads, lists, and deletes files through one contract, wherever the files are kept

## Media providers

A media provider is the place a site's files are kept, like R2 on Cloudflare or a folder on the disk. It's built into Morpheme and isn't an app. You choose it when you install the site, in `src/site/config.ts`:

```ts
storage: { content: 'd1', media: 'r2' },
```

`media` is `'r2'` for Cloudflare's file storage, or `'folder'` for a folder on the disk.

The gateway asks a media provider for five things:

| Operation | Does |
| :--- | :--- |
| `put` | Saves a file under a path |
| `delete` | Removes the file at a path |
| `list` | Lists the files under a path, with their sizes |
| `address` | The address the browser fetches a file from, like a CDN's, for a path. Without one, the site serves the file |
| `transform` | Optional. An address for the file at a width and a format |

- **Transform:** an address with the size in it, like `https://cdn.example.com/photo.jpg?w=800&f=avif`. With one, the site asks for the sizes a block needs, from its `columnSpan` and `breakpoints`, in `avif` or `webp`, and writes them as `srcset`. Nothing is stored for them
- **Without a transform:** Morpheme makes the smaller sizes itself when a file is uploaded, as WebP at the widths the layouts use, and saves them next to the original with `put`. The browser never has to downsize a file for the provider
- **Originals stay:** the file a person uploaded is never changed, so nothing in it is lost. The original of an image or a video is private, because it can hold personal information, like the GPS position where it was made or the name of the person who made it, and only people with an account on the site can open it
- **Images and videos on the site:** visitors get a full-size copy, and for an image its smaller sizes. None of them holds the personal information in the file: a copy leaves out everything a camera or a program wrote into the file, like the GPS position, the date, names, a copyright notice, and the camera's serial number, and keeps only what's needed to show it right, like its colors. What the image or video shows is the same. `contentUrl` is the address of the full-size copy, and a transform reads that copy, never the original
- **Private files:** an image or a video that is private itself, like one sent through a form, gets no public copy. Only people who may open it see it, in any size
- **Export:** `morpheme export` copies the files visitors get. The originals stay out unless you add `--private`, and the command says so. See [CLI](../develop/cli.md)
- **Keys:** a key the file storage needs is one of the host's secrets or bindings, as for a [database](storage-providers.md#how-a-database-connects)
- **Providers without private files:** a provider with no way to keep a file private isn't offered for a site's private media, and the site serves those itself

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

- How a signed-in person opens an original.
- How a backup reads a file back from the file storage.
- How a site names S3 in `storage`.

## Open questions

- Do visitors also get a copy without personal information of other files, like a PDF or a sound?
