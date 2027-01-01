# Media contract

The site uploads, lists, and deletes files through one contract, wherever the files are kept

This site keeps its files in R2, Cloudflare's file storage, named in `src/site/config.ts`:

```ts
storage: { content: 'd1', media: 'r2' },
```

## Media providers

A media provider is the place a site's files are kept, like R2 on Cloudflare or a folder on the disk. It's built into Morpheme and isn't an app. You choose it when you install the site: `media` is `'r2'`, or `'folder'` for a folder on the disk.

The gateway asks a media provider for six things:

| Operation | Does |
| :--- | :--- |
| `put` | Saves a file under a path |
| `read` | Opens the file at a path, or a part of it, when the site serves it |
| `delete` | Removes the file at a path |
| `list` | Lists the files under a path, with their sizes |
| `address` | The address the browser fetches a file from, like a CDN's, for a path. Without one, the site serves the file |
| `transform` | Optional. An address for the file at a width and a format |

A key the file storage needs is one of the host's secrets or bindings, as for a [database](storage-providers.md#how-a-database-connects).

### Sizes of an image

- **With `transform`:** each size has an address with the size in it, like `https://cdn.example.com/photo.jpg?w=800&f=avif`. The site asks for the sizes a block needs, from its `columnSpan` and `breakpoints`, in `avif` or `webp`, and writes them as `srcset`. Nothing is stored for them
- **Without it:** the editor makes the smaller sizes in the writer's browser when an image is uploaded, as WebP, or as JPEG in a browser that can't make WebP, at the widths the layouts use. Morpheme checks them and saves them next to the image with `put`. An image that an app uploads has no smaller sizes at first

### Personal information in a file

An image or a video can hold more than it shows, like the GPS position where it was made or the name of the person who made it. Morpheme removes that before it saves the file.

- **What's removed:** everything a camera or a program wrote into the file, like the GPS position, the date, names, a copyright notice, and the camera's serial number
- **What stays:** what the image or video shows, and what's needed to show it right, like the colors
- **Smaller sizes:** they hold none of it either
- **One file:** the image or video as you uploaded it isn't kept, so what's removed can't be brought back. Keep your own copy when you need it

### Private files

- **No public address:** an image or a video that is private, like one sent through a form, gets none. Only people who may open it see it, in any size
- **Export:** `morpheme export` copies the public files. The private ones stay out unless you add `--private`, and the command says so. See [CLI](../develop/cli.md)
- **Providers without private files:** a provider with no way to keep a file private isn't offered for a site's private media. The site serves those itself

## Read more

- [Gateway](overview.md), for what the gateway checks on every call

## What's missing

- How a person who may see a private file opens it.
- How a backup reads a file back from the file storage.
- How a site names S3 in `storage`.

## Open questions

- Is personal information also removed from other files, like a PDF or a sound?
