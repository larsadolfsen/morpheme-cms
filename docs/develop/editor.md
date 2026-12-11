# Editor

The editor is where a site's writers make and publish pages, posts and products, at `/editor/` on the site itself.

```text
https://example.com/editor/
```

## Sign in

- A proven sign-in provider handles sign-in. Morpheme never keeps passwords of its own.
- Morpheme has its own accounts and roles, which decide who can write on the site.

## Write

- The editor shows a page as the site does, with the site's theme, and you type in place.
- The insert menu adds a block. Each [component](collections.md#components) is its own choice, such as Filled card or Data table.
- A block's text is typed in place. Its other fields, such as an image, a link or a date, are in the block's settings.
- An uploaded image goes to the host's file storage and gets a media record. The editor asks for its alt text, or for the image to be marked as decorative. See [Every image is an ImageObject](../foundations/media.md#every-image-is-an-imageobject).

## Save and publish

- A save writes the entry and its summary in the collection's index in one transaction, then clears the changed pages from the cache. The change shows on the site within seconds. See [Saving](data.md#saving).
- A new page is a `Draft` until you publish it. See [Status](../foundations/data-model.md#status).
- Publish puts it on the site.
- A published page with a future `datePublished` appears at that time.

## Make it yours

- The start screen has widgets. Each person places, orders and sets up their own.
- The editor uses the site's theme. Each person can choose another theme for the editor, for themselves only.
- Apps add pages, widgets and settings to the editor. See [Apps](apps.md).

## Read more

- [Data](data.md): how pages, posts and products are stored and saved.
- [Data model](../foundations/data-model.md): every field, and what `Draft` and `Published` mean.
- [Collections](collections.md): the components the insert menu offers.
- [Themes](themes.md): how the site's theme and the editor's theme are chosen.
- [Apps](apps.md): how an app adds pages, widgets and settings to the editor.

## Notes

- Which sign-in provider Morpheme uses, and which roles it has, isn't decided yet.
- Today you sign in with GitHub, and each person who can write to the site's repository can sign in (`src/github.ts`, `worker/oauth.js`).
- Today each save is one commit to the site's repository (`src/github.ts`), and Cloudflare builds and deploys the site after each commit.
- Today uploaded images are stored in the site's repository, in `public/images/uploads/` (`scripts/responsive-images.mjs`).
- Today each person picks only light, dark or automatic colors for the editor, not another theme (`src/theme.ts`).
