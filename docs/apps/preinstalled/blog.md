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

Posts also have what every content type has: tags in `keywords`, collections, layouts, search, and old addresses that redirect. See [Content types from apps](../content-types.md).

## The post layout

The post layout is a page like any other, so a writer can change every part of it. A new site's layout places these parts in this order:

| Part | Stored as | Shown by |
| :--- | :--- | :--- |
| Byline | `author`, `datePublished`, `timeRequired`, and `keywords` | The author's avatar and name, the date, the reading time like "4 min read", and a [filter chip](../../components/chip/filter.md) for each tag |
| Share row | A button group block of icon buttons | [Button group](../../components/button-group/overview.md) |
| Text | The post's `text` | The page's prose |
| Related posts | An `ItemList` block with `source` set to `page:related` | [Card](../../components/card/overview.md) |

### Reading time

`timeRequired` is an ISO 8601 duration: `PT4M` is 4 minutes. The CMS sets it when it saves the post, by counting the words in `text` at 200 words a minute. A writer can set another value. A post under a minute says "1 min read".

### Related posts

`page:related` reads the posts that share a tag or a collection with this post, never the post itself. The posts that share the most come first, and among equals the newest. See [Make a block dynamic](../../develop/blocks.md#make-a-block-dynamic). A post with no related posts shows no block and no empty heading.

### Share row

- **Addresses:** each button is an entry, and its `url` holds placeholders: `{url}` for the post's full address, and `{title}` for its `name`. The site fills them in and encodes them
- **On a new site:** Facebook, LinkedIn, and **Copy link**, which copies the address and shows "Link copied" in a [snackbar](../../components/snackbar/overview.md)
- **Labels:** an icon button's `aria-label` names the network: "Share on LinkedIn"
- **The browser's own share sheet:** where the browser has one, the first button is **Share**. It opens the sheet with the post's `name`, `description`, and address. The network buttons stay after it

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

- **Addresses:** page 1 is `/blog/`, and page 2 is `/blog/page/2/`. Each page is a `CollectionPage` that links to the pages before and after it with `rel="prev"` and `rel="next"`
- **Page links:** a row of text buttons under the posts, in a `nav` with `aria-label="Pagination"`. It shows the previous page, up to five page numbers around the current one, and the next page. The current number is a filled tonal button with `aria-current="page"`
- **Other blocks:** a block that isn't a page of posts, like the 3 newest posts on the home page, shows no page links. A list that folds out rows shows **Show more** instead. See [List](../../components/list/overview.md)

## The feed

`/rss.xml` is an RSS 2.0 feed of the 20 newest published posts. A draft or an archived post isn't in it.

- **Each post has:** `title`, `link`, `guid`, `pubDate`, `description` from the post's `description`, and `category` for each tag
- **How a feed reader finds it:** every page has this line in its `head`:

```html
<link rel="alternate" type="application/rss+xml" title="Blog" href="/rss.xml">
```

## Comments

The CMS has no comments, because they bring spam and a visitor's data, and most sites don't need them. A comments app can add them, and follows these rules:

- **Content type:** `Comment`, from schema.org, with `about` naming the post, `text`, `dateCreated`, and `author` as a name and no account
- **Moderation:** a new comment is `Draft` in `creativeWorkStatus` until a person with the right role publishes it
- **Showing it:** a list block with `source` set to `page:comments`, and the post's `commentCount`
- **Form:** the comment form is a [form](../../components/form/overview.md) block, whose spam check is the app's own

## Replace it

The Blog app's job is `blog`. One app does it at a time, and another blog app can take over without losing a post:

- **Same type:** it names `BlogPosting` in `contentTypes`, so it uses the posts that are there
- **Same address:** it keeps `/blog/`, or the old addresses redirect
- **Its own parts:** it brings its own blocks and layouts. The posts' text, tags, and collections stay as they are

If you remove the Blog app and no other app takes over, the posts are archived. Installing it again brings them back. Handle the links to a post or to the blog first, as [Archive and delete](../../data/archive-and-delete.md) says.

## Read more

- [Apps](../overview.md), for how an app is built, installed, and replaced
- [Content types](../../data/pages-and-posts.md), for layouts, collections, categories, and tags
- [BlogPosting](https://schema.org/BlogPosting) and [Blog](https://schema.org/Blog) on schema.org

## What's missing

None.

## Open questions

None.
