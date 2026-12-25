# Templates

A template is one or more blocks you save once and reuse on many pages, and each copy stays linked to its template until you unlink it

A template with a heading, a line of text, and a buttons block, as JSON in the `data` column of its row. Its blocks are rows of their own, and the text places them like a page's text does:

```json
{
  "@type": "CreativeWork",
  "@id": "t4k8",
  "name": "Call to action",
  "text": "## Ready to start?\n\nTry it free for 14 days.\n\n::block{#b9d2}"
}
```

A page places a copy of it with a `::template` line. The copy is a row of its own, so the page's text names the copy, and the copy names the template:

```json
{
  "@type": "WebPage",
  "@id": "p3k9w",
  "url": "/pricing/",
  "name": "Pricing",
  "text": "## Plans\n\nPick the plan that fits.\n\n::template{#u7r2}"
}
```

```json
{
  "@type": "WebPageElement",
  "@id": "u7r2",
  "isBasedOn": { "@id": "t4k8" }
}
```

- **One or more blocks:** a template holds any number of blocks, with the text between them
- **Linked copies:** a change to the template shows on every page that has a copy
- **Three ways to edit a copy:** only here, everywhere, or unlink it into plain blocks
- **One format:** a template stores Markdown `text` with `::block{#id}` lines, like a page

## What is what

| Name | What it is | Stored |
| :--- | :--- | :--- |
| Block | One piece of content on a page | A row of its own, placed by a `::block` line |
| Dynamic | A setting of a block, not a block of its own: the site fills the block from data, like the three newest posts. See [Make a block dynamic](blocks.md#make-a-block-dynamic) | `source` on the block's `ItemList` |
| Template | One or more blocks saved to reuse | A `CreativeWork` row with `text` |
| Layout | A page you build once for every page of one kind, like every post. See [Layouts](../data/pages-and-posts.md#layouts) | A `WebPage` row with `layoutFor` |

A template is something you place inside a page. A layout is the page that holds the page's own content. A template can sit in a layout, and a block in a template can be dynamic.

## The template

| Field | Holds |
| :--- | :--- |
| `@type` | `CreativeWork`. schema.org has no type for a reusable group of blocks, and the exact type keeps a template apart from pages, posts, and items, which all have a more specific one |
| `@id` | A short ID that never changes, like `t4k8` |
| `name` | What a person reads in a list, like "Call to action" |
| `text` | Markdown, with the blocks on lines of their own as `::block{#b9d2}`. See [Page text](../data/page-text-and-blocks.md#page-text) |

- **Owner:** a template owns its blocks, as a page owns its own. A block that a save leaves out of a template's `text` is archived
- **No address of its own:** a template has no `url`, isn't in the sitemap, and has no JSON-LD. A visitor only sees the pages that have a copy
- **Drafts and publishing:** a template has a draft and a published version, like a page. Publishing it changes every page that has a copy at once, through [`gateway.deploy.update`](../gateway/deploy.md#the-deploy-contract)
- **History:** every save of a template is a revision, like a page's
- **Blocks that fit:** a template may hold only blocks that may go on the pages that show it, so the editor offers a template only where every block in it may go. See [Where a block may go](blocks.md#where-a-block-may-go)
- **No template in a template:** a template holds blocks and text, never a copy of another template. This is Morpheme's choice, so no template can ever contain itself
- **Who:** only a role with the `globals` permission makes a template or changes it everywhere, because it changes every page that has a copy. See [Roles](../data/people-and-roles.md#roles)

## Place a copy

`::template{#u7r2}` on a line of its own places a copy. It's the same directive syntax as `::block`, so a tool that doesn't know it shows a plain line.

| Field of the copy | Holds |
| :--- | :--- |
| `@type` | `WebPageElement` |
| `@id` | A short ID of the copy, which the page's `::template` line names |
| `isBasedOn` | The template, as a reference like `{ "@id": "t4k8" }` |
| `hasPart` | The local parts: blocks and text that replace the template's own on this copy, each a reference. Without any, every part follows the template |

- **Where:** any text that places blocks can place a copy: a page, a post, an item, a layout, and the header, footer, and supporting pane
- **Owner:** a copy belongs to the text that places it, and is archived with it. When a save leaves out a copy's line, the copy is archived too
- **Several copies:** a page can have more than one copy, even of the same template, each with its own changes
- **Who:** anyone who may edit the page may place a copy, change it only here, reset it, and unlink it

The site shows a copy in four steps:

1. It splits the template's `text` at each `::block{#id}` line. The text right above a block is that block's text, and the text after the last block is the template's end text
2. For each block, it shows the copy's local text for it, if it has one, and otherwise the template's text above it
3. Then it shows the copy's local block for it, if it has one, and otherwise the template's own block
4. A local part that names a block the template no longer has shows nothing, and the site check reports it

Nothing of the template is copied into the copy, so a new block in the template shows on every copy, and so does a changed block that the copy hasn't changed.

## Edit a copy

When you edit a copy, you choose how far the change goes:

| Choice | What it does | Stored |
| :--- | :--- | :--- |
| Only here | Changes the part on this copy alone. The part is marked, and you can reset it | A local override on the copy |
| Everywhere | Changes the template, and every linked copy shows it | The template's draft |
| Unlink | Turns the copy into plain text and blocks of the page. It no longer follows the template | The copy's parts written into the page |

### Only here

The parts of a copy are the text above each block, the end text, and each block. A part follows the template until you change it only here:

- **A block:** the change saves a block of its own on the copy, a copy of the template's block with the change and an `isBasedOn` that names the template's block. The copy lists it in `hasPart`
- **Text:** the change saves a `WebPageElement` with the new `text` and an `isBasedOn` that names the block it sits above. For the end text, `isBasedOn` names the template. The copy lists it in `hasPart`
- **The rest follows:** every part you haven't changed still follows the template. Change another block or its text in the template later, and the copy shows it
- **Reset:** removing a local part from `hasPart` and archiving it makes that part follow the template again. The local version stays in history, so a reset can be undone

A copy with a local text and a local block, as JSON:

```json
{
  "@type": "WebPageElement",
  "@id": "u7r2",
  "isBasedOn": { "@id": "t4k8" },
  "hasPart": [{ "@id": "x5q1" }, { "@id": "x3m7" }]
}
```

```json
{
  "@type": "WebPageElement",
  "@id": "x5q1",
  "isBasedOn": { "@id": "b9d2" },
  "text": "## Ready for the harbor?\n\nTry it free for 14 days."
}
```

```json
{
  "@type": "ItemList",
  "@id": "x3m7",
  "isBasedOn": { "@id": "b9d2" },
  "componentType": "FilledButton",
  "itemListElement": [
    {
      "@type": "ListItem",
      "@id": "e4d1",
      "item": { "@type": "Thing", "name": "Book a table", "url": "/book/" }
    }
  ]
}
```

The page's text still holds only `::template{#u7r2}`. The site shows `x5q1` and `x3m7` where the template has the text above `b9d2` and `b9d2` itself, and every other part still follows the template.

### Everywhere

A change everywhere is a change to the template, saved as its draft. Every copy shows it once the template is published, except the parts a copy has changed only here.

### Unlink

Unlinking writes what the copy shows into the page:

1. What the copy shows, text and blocks in order, replaces the page's `::template` line
2. A block that followed the template is copied into a new row with a new `@id`, so the page owns it and the template keeps its own
3. A local block keeps its row and loses its `isBasedOn`, and a local text is written into the page's text
4. The copy and its local text parts are archived

The page then has plain blocks. A later change to the template doesn't reach it.

## Delete and archive

- **Archive:** archiving a template marks its copies archived, and they show nothing until it's restored. The archive dialog lists the pages that have a copy. To keep the blocks, unlink the copies first. See [Archive and delete](../data/archive-and-delete.md)
- **Archived page:** a page's copies are archived with it. When the page is restored, the copies are restored and still follow the template
- **Permanent delete:** an archived template is deleted for good by a person, or after 30 days. Its marked copies go with it

## Languages

A template is translated like a page. See [Languages](languages.md). A copy on a translated page is based on the template's translation in that language when there is one, and otherwise on the template itself, so the copy shows the original's text until someone translates it. The content checks report that as a missing translation.

## From an app or a theme

An app or a theme can ship templates, and the site gets them when it's installed. They're ordinary templates afterwards, and removing the app archives them with it. The copies of an app's template, and the app's blocks inside any template, are marked archived and show nothing until the app is restored. The app's page lists them. A theme's templates are the site's own, and removing the theme leaves them. See [Templates from an app](../apps/templates.md) and [Templates from a theme](themes.md#templates-from-a-theme).

## With an assistant

An assistant reads and changes templates through the same MCP tools as every other document, and has two more for what a person does by selecting a block. See [Build with AI](../get-started/build-with-ai.md#the-sites-mcp-server).

| Tool | What it does for templates |
| :--- | :--- |
| `list_content` | Lists the templates, with the number of copies each has |
| `read_content` | Reads a template, or a page with its copies' parts and which of them are changed here |
| `save_content` | Saves a template as a draft, which is a change everywhere. With `copy` set to a copy's `@id`, it saves the change only on that copy |
| `place_template` | Places a copy of a template on a page, before or after a block or a line of text |
| `unlink_template` | Unlinks a copy from its template, as **Unlink** does |
| `archive_content` | On a local block of a copy, resets that part to follow the template again |

The assistant's role decides what it may do, as for a person.

## Read more

- [Blocks](blocks.md), for what a block is, the Dynamic setting, and where a block may go
- [Data model](../data/page-text-and-blocks.md#page-text), for page text and the `::block` and `::template` lines
- [Apps](../apps/templates.md) and [Themes](themes.md#templates-from-a-theme), for the templates they ship
- [Content types](../data/pages-and-posts.md#layouts), for layouts, the pages a template can sit in
- [Languages](languages.md), for how a template and its copies are translated
- [Build with AI](../get-started/build-with-ai.md), for the tools an assistant uses
- [CreativeWork](https://schema.org/CreativeWork), [WebPageElement](https://schema.org/WebPageElement), and [isBasedOn](https://schema.org/isBasedOn) on schema.org

## What's missing

- A way to see every page that has a copy of a template, for an assistant that isn't reading the pages one by one

## Open questions

None.
