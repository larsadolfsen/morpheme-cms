# Files

The Files app keeps a site's images, videos, and other files, and every site has it, because it's required

```json
{
  "name": "Files",
  "publisher": "Morpheme",
  "license": "MIT",
  "version": "1.0.0",
  "morpheme": "^1.0.0",
  "icon": "folder",
  "description": "Keeps the site's images, videos, and other files.",
  "role": "plugin",
  "job": "files"
}
```

## What it adds

- **Content › Files:** every file, with a search, and where each image is used
- **Upload:** a file goes to the site's file storage through the storage interface's `upload`, and gets a media record. The editor asks for an image's alt text, or for you to mark it as decorative
- **Private files:** a file a visitor sends, like one from a form, is private media that only people allowed to read its message can open
- **Data:** each file is an `ImageObject`, a `VideoObject`, or a `MediaObject`. See [Media](../foundations/media.md)

## Replace it

The job is `files`, and it's required: a site always has an app doing it.

- **Same records:** another files app, like one for a digital asset manager, saves the same media records through the storage interface, so every use of an image keeps working
- **Fallback:** the Files app can't be removed. When another files app is active, Files is turned off, and when that app fails or is removed, Files takes over again with every media record as it was

## Read more

- [Apps](../develop/apps.md), for required and optional jobs
- [Media](../foundations/media.md), for media records and their fields
- [Data](../develop/data.md), for the storage interface's `upload`

## What's missing

None.

## Open questions

None.
