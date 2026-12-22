# Blog

The Blog app adds posts, the blog page, the post layout, and the feed, and every new site has it installed, though you can remove it

```json
{
  "name": "Blog",
  "publisher": "Morpheme",
  "license": "MIT",
  "version": "1.0.0",
  "morpheme": "^1.0.0",
  "icon": "newspaper",
  "description": "Adds posts, the blog page, and the blog block.",
  "role": "plugin",
  "job": "blog",
  "contentTypes": [{ "type": "BlogPosting", "path": "/blog/" }]
}
```

## What it adds

| Part | What it is |
| :--- | :--- |
| Content type | Posts, each a `BlogPosting` with `datePublished` and `author`, at an address under `/blog/` |
| Layouts | The post layout and the blog page, a `CollectionPage` with the `Blog` as its `mainEntity` |
| Block | The blog block, which shows the newest posts and is required on the blog page |
| Feed | The posts as an RSS feed at `/rss.xml`, linked from the `head` of every page |
| Menu | **Blog** in the editor, with All posts, Layouts, and Collections |

Posts use what every content type shares: tags in `keywords`, collections, layouts, search, and old addresses that redirect. See [Content types from apps](../develop/apps.md#content-types-from-apps).

## The post layout

The post layout is a page like any other, so a writer can change every part of it. A new site's layout places these parts in this order:

| Part | Stored as | Shown by |
| :--- | :--- | :--- |
| Byline | `author`, `datePublished`, `timeRequired`, and `keywords` | The author's avatar and name, the date, the reading time like "4 min read", and a [filter chip](../components/chip/filter.md) for each tag |
| Share row | A button group block of icon buttons | [Button group](../components/button-group/overview.md) |
| Text | The post's `text` | The page's prose |
| Related posts | An `ItemList` block with `source` set to `page:related` | [Card](../components/card/overview.md) |

- **Reading time:** `timeRequired` is an ISO 8601 duration like `PT4M`. The CMS counts the words in `text` when it saves, at 200 words a minute, and a writer can set another value. A post under a minute says "1 min read"
- **Share row:** each button is an entry whose `url` holds a placeholder, `{url}` for the post's full address and `{title}` for its `name`, which the site fills in and encodes. A new site has Facebook, LinkedIn, and a **Copy link** button, which copies the address and shows "Link copied" in a [snackbar](../components/snackbar/overview.md). An icon button's `aria-label` names the network: "Share on LinkedIn"
- **Native share:** where the browser has the share sheet, the first button is **Share**, which opens it with the post's `name`, `description`, and address. The network buttons stay after it
- **Related posts:** `page:related` reads the posts that share a tag or collection with this one, never this post, with the most shared first and the newest first among equals. See [Make a block dynamic](../develop/blocks.md#make-a-block-dynamic). A post without any shows no block, and no empty heading

A share row with two buttons, as JSON in the `data` column of its row:

```json
{
  "@type": "ItemList",
  "@id": "s3k8",
  "componentType": "StandardButtonGroup",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "s3k9",
      "position": 1,
      "icon": "share",
      "item": { "@type": "Thing", "name": "Share on LinkedIn", "url": "https://www.linkedin.com/sharing/share-offsite/?url={url}" }
    },
    {
      "@type": "ListItem",
      "@id": "s3m2",
      "position": 2,
      "icon": "link",
      "item": { "@type": "Thing", "name": "Copy link", "url": "{url}" }
    }
  ]
}
```

## Pages of posts

The blog page and each collection page show `numberOfItemsShown` posts, 10 by default, and link to the rest as numbered pages:

- **Addresses:** page 2 of `/blog/` is `/blog/page/2/`, and page 1 stays `/blog/`. Each is a `CollectionPage` that links to its neighbours with `rel="prev"` and `rel="next"`
- **Page links:** a row of text buttons under the posts, in a `nav` with `aria-label="Pagination"`: the previous page, up to five page numbers around the current one, and the next page. The current number is a filled tonal button with `aria-current="page"`
- **Short lists:** a block that isn't a page of posts, like the 3 newest posts on the home page, shows no page links. A list that folds out rows shows **Show more** instead. See [List](../components/list/overview.md)

## The feed

`/rss.xml` is an RSS 2.0 feed of the 20 newest published posts, each with `title`, `link`, `guid`, `pubDate`, `description` from the post's `description`, and `category` for each tag. Every page's `head` has `<link rel="alternate" type="application/rss+xml" title="Blog" href="/rss.xml">`, so a reader finds it. A draft or an archived post isn't in the feed.

## Comments

The CMS has no comments, because they bring spam and a visitor's data, and most sites don't need them. A comments app adds them with these rules:

- **Content type:** `Comment`, from schema.org, with `about` naming the post, `text`, `dateCreated`, and `author` as a name and no account
- **Moderation:** a new comment is `Draft` in `creativeWorkStatus` until a person with the right role publishes it
- **Showing it:** a list block with `source` set to `page:comments`, and the post's `commentCount`
- **Form:** the comment form is a [form](../components/form/overview.md) block, whose spam check is the app's own

## Replace it

The Blog app's job is `blog`, and one app does it at a time. Another blog app can take over without losing a post:

- **Same type:** it names `BlogPosting` in `contentTypes`, so it uses the posts that are there
- **Same address:** it keeps `/blog/`, or the old addresses redirect
- **Its own parts:** it brings its own blocks and layouts. The posts' text, tags, and collections stay as they are

Removing the Blog app without another one archives the posts, and installing it again brings them back. Links to a post or to the blog must be handled first, as [Archive and delete](../develop/data-model.md#archive-and-delete) says.

## Read more

- [Apps](../develop/apps.md), for how an app is built, installed, and replaced
- [Content types](../develop/content-types.md), for layouts, collections, categories, and tags
- [BlogPosting](https://schema.org/BlogPosting) and [Blog](https://schema.org/Blog) on schema.org

## What's missing

None.

## Open questions

None.
