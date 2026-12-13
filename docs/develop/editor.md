# Editor

The editor is where a site's writers make and publish pages, posts and products, at `/editor/` on the site itself

```text
https://example.com/editor/
```

## Sign in

- **Sign-in:** a proven sign-in provider handles it, and Morpheme never keeps passwords of its own
- **Accounts and roles:** Morpheme has its own, and they decide who can write on the site. Your account is your [`Person`](../foundations/content-types.md#people), and your email and role are private. See [Public and private](../foundations/data-model.md#public-and-private)

## Write

- **In place:** the editor shows a page as the site does, with the site's theme, and you type right on it
- **Insert menu:** adds a block. Each [component](collections.md#components) is its own choice, such as Filled card or Data table
- **Block settings:** a block's text is typed in place, and its other fields, such as an image, a link or a date, are in its settings
- **Images:** an uploaded image goes to the host's file storage and gets a media record. The editor asks for its alt text, or for you to mark it as decorative. See [Every image is an ImageObject](../foundations/media.md#every-image-is-an-imageobject)

## Save and publish

- **Save:** keeps your changes, and a revision of them, without changing the live page. See [Saving](data.md#saving)
- **Someone else saved too:** when another writer saved the same page while you worked on it, the editor shows both versions and merges what it can, entry by entry. You choose only when you both changed the same entry
- **Delete:** archives a page, so it leaves the site. Restore brings it back with its blocks and history. Only an archived page can be deleted for good
- **Draft:** a new page is a `Draft` until you publish it. See [Status](../foundations/data-model.md#status)
- **Publish:** puts your latest version on the site, and the change shows within seconds
- **History:** lists a page's recent saves, and you can restore any of them. How many it keeps is a site setting
- **Scheduled:** a published page with a future `datePublished` appears at that time

## Make it yours

- **Start screen:** has widgets, and each person places, orders and sets up their own
- **Theme:** the editor uses the site's theme, and each person can choose another theme for the editor, for themselves only
- **Apps:** add pages, widgets and settings to the editor. See [Apps](apps.md)

## Read more

- [Data](data.md), for how pages, posts and products are stored and saved
- [Data model](../foundations/data-model.md), for every field, and what `Draft`, `Published`, and `Archived` mean
- [Collections](collections.md), for the components the insert menu offers
- [Themes](themes.md), for how the site's theme and the editor's theme are chosen
- [Apps](apps.md), for how an app adds pages, widgets and settings to the editor

## What's missing

- Live teamwork, planned after 1.0: you see who's editing the page, and the block or paragraph someone is editing is locked with their name until they leave it.
- The roles, and what each role may do.

## Open questions

- Which sign-in provider does Morpheme use, and does it work on every cloud?
- Which roles does Morpheme have?
