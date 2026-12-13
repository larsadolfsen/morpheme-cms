# Blog

The Blog app adds posts, the blog page, and the blog block, and every new site has it installed, though you can remove it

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
| Templates | The post template and the blog page, a `CollectionPage` with the `Blog` as its `mainEntity` |
| Block | The blog block, which shows the newest posts and is required on the blog page |
| Menu | **Blog** in the editor, with All posts, Templates, and Collections |

Posts use what every content type shares: tags in `keywords`, collections, templates, search, and old addresses that redirect. See [Content types from apps](../develop/apps.md#content-types-from-apps).

## Replace it

The Blog app's job is `blog`, and one app does it at a time. Another blog app can take over without losing a post:

- **Same type:** it names `BlogPosting` in `contentTypes`, so it uses the posts that are there
- **Same address:** it keeps `/blog/`, or the old addresses redirect
- **Its own parts:** it brings its own blocks and templates. The posts' text, tags, and collections stay as they are

Removing the Blog app without another one archives the posts, and installing it again brings them back.

## Read more

- [Apps](../develop/apps.md), for how an app is built, installed, and replaced
- [Content types](../foundations/content-types.md), for templates, collections, categories, and tags
- [BlogPosting](https://schema.org/BlogPosting) and [Blog](https://schema.org/Blog) on schema.org

## What's missing

None.

## Open questions

None.
