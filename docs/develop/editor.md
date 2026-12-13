# Editor

The editor is where a site's writers make and publish pages, posts and products, at `/editor/` on the site itself.

```text
https://example.com/editor/
```

## Sign in

- A proven sign-in provider handles sign-in. Morpheme never keeps passwords of its own.
- Morpheme has its own accounts and roles, which decide who can write on the site. Your account is your [`Person`](../foundations/content-types.md#people), and your email and role are private. See [Public and private](../foundations/data-model.md#public-and-private).

## Write

- The editor shows a page as the site does, with the site's theme, and you type in place.
- The insert menu adds a block. Each [component](collections.md#components) is its own choice, such as Filled card or Data table.
- A block's text is typed in place. Its other fields, such as an image, a link or a date, are in the block's settings.
- An uploaded image goes to the host's file storage and gets a media record. The editor asks for its alt text, or for the image to be marked as decorative. See [Every image is an ImageObject](../foundations/media.md#every-image-is-an-imageobject).

## Save and publish

- A save keeps your changes, and a revision of them, without changing the live page. See [Saving](data.md#saving).
- When someone else saved the same page while you worked on it, the editor shows both versions and merges what it can, entry by entry. You only choose when you both changed the same entry.
- Delete archives a page: it leaves the site, and Restore brings it back with its blocks and history. Only an archived page can be deleted for good.
- A new page is a `Draft` until you publish it. See [Status](../foundations/data-model.md#status).
- Publish puts your latest version on the site, and the change shows within seconds.
- History lists a page's recent saves, and you can restore any of them. How many it keeps is a site setting.
- A published page with a future `datePublished` appears at that time.

## Make it yours

- The start screen has widgets. Each person places, orders and sets up their own.
- The editor uses the site's theme. Each person can choose another theme for the editor, for themselves only.
- Apps add pages, widgets and settings to the editor. See [Apps](apps.md).

## Read more

- [Data](data.md): how pages, posts and products are stored and saved.
- [Data model](../foundations/data-model.md): every field, and what `Draft`, `Published`, and `Archived` mean.
- [Collections](collections.md): the components the insert menu offers.
- [Themes](themes.md): how the site's theme and the editor's theme are chosen.
- [Apps](apps.md): how an app adds pages, widgets and settings to the editor.

## What's missing

- Live teamwork, planned after 1.0: you see who's editing the page, and the block or paragraph someone is editing is locked with their name until they leave it.
- The roles, and what each role may do.

## Open questions

- Which sign-in provider does Morpheme use, and does it work on every cloud?
- Which roles does Morpheme have?
