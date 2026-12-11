# Editor

The editor is where a site's writers make and publish pages, posts and products, at `/editor/` on the site itself.

```text
https://example.com/editor/
```

## Sign in

- You sign in with GitHub. The site's Worker holds the session, and the browser never sees a GitHub token.
- Each person who can write to the site's repository can sign in.

## Write

- The editor shows a page as the site does, with the site's theme, and you type in place.
- The insert menu adds a block. Each [collection](collections.md) view is its own choice, such as Cards or Table.
- A block's text is typed in place. Its other fields, such as an image, a link or a date, are in the block's settings.
- Images are uploaded to `public/media/`, and the editor asks for alt text when you add one.

## Save and publish

- Each save is one commit to the site's repository.
- A new page is a `Draft` until you publish it. See [Status](../foundations/data-model.md#status).
- Publish puts it on the site. Cloudflare builds and deploys the site after each commit.
- A published page with a future `datePublished` appears at that time.

## Make it yours

- The start screen has widgets. Each person places, orders and sets up their own.
- The editor uses the site's theme. Each person can choose another theme for the editor, for themselves only.
- Apps add pages, widgets and settings to the editor. See [Apps](apps.md).

## Read more

- [Data](data.md): how pages, posts and products are stored, and what `Draft` and `Published` mean.
- [Collections](collections.md): the views the insert menu offers.
- [Themes](themes.md): how the site's theme and the editor's theme are chosen.
- [Apps](apps.md): how an app adds pages, widgets and settings to the editor.
