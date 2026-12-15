# Build with AI

Morpheme gives an AI its docs, the site's content and names it already knows, so you can build a site by telling your AI what you want

```text
Read https://morpheme.dev/llms.txt and the pages it links that you need.
Then add a page to my Morpheme site that lists our three plans as cards.
```

## The docs

The docs are for people and AI alike. Each page is plain Markdown on one topic, and it opens with a one-sentence summary and a working example.

| Where | What an AI finds there |
| :--- | :--- |
| [morpheme.dev/llms.txt](https://morpheme.dev/llms.txt) | The index: one line per page, with its link and summary, in the [llms.txt](https://llmstxt.org) format |
| `node_modules/@morphemecms/cms/docs/` | The same docs for the version the site has installed |

An AI reads the index first, then only the pages it needs. In a site's folder, the installed docs always match the code the site runs.

A new site has an `AGENTS.md` in its folder, and a `CLAUDE.md` that points to it, so an AI that opens the folder finds these rules without being told:

- **The docs:** the installed docs' index, `node_modules/@morphemecms/cms/docs/llms.txt`
- **Content:** saved through the editor or the MCP server, never written into files
- **A new block or feature:** an app in `src/apps/<id>/`
- **The site's look:** colors and tokens are settings, and anything more is the site's own theme in `src/themes/<id>/`
- **Morpheme itself:** never edited in `node_modules`

## The site's MCP server

Every site has an MCP server at `/mcp`, so an assistant such as Claude can read and change your site.

1. In the editor, open **Settings** › **Assistants** and copy the address, such as `https://example.com/mcp`
2. Add it to your assistant as a custom connector
3. Sign in when the assistant asks

You sign in as you do in the editor, and the assistant works as you: it can do only what your [role](../foundations/content-types.md#roles) allows. It stops working when you lose access to the site.

| Tool | Gives |
| :--- | :--- |
| `site_info` | The site's name, language, theme and address, its content types, and how many pages, posts, items of each content type, and apps it has |
| `list_content` | The documents of one content type, like pages, posts, or recipes, with their title, address, status and language. It also lists templates, collections, and saved blocks, and takes a collection's `filter` |
| `read_content` | One document, like a page, post, recipe, template, collection, or saved block: its fields, its text and its blocks |
| `list_apps` | The installed apps, with their name, version and whether they're on |
| `read_app_settings` | One app's settings, without its secrets |
| `save_content` | Saves a document or a block as a draft, so the live site doesn't change: a page, a post, an item of any content type, a template, a collection, or a saved block |
| `publish_content` | Publishes a draft, so the site shows it |
| `archive_content` | Archives a document, so the site no longer shows it |
| `restore_content` | Brings back an archived document |
| `upload_media` | Uploads an image or a video, and gives back its media record |
| `save_app` | Sends an app, like one with a new kind of block, and deploys it to a preview of the site |
| `save_theme` | Sends a theme, or changes to the site's own theme, and deploys it to a preview of the site |

The write tools save through the storage interface, like the editor:

- **Your role decides:** a Writer's assistant saves drafts of its own pages, only a role that may publish can publish, and only a role with the `globals` permission changes a template
- **Nothing is lost:** every save is a revision, so you can undo any change in the editor's history
- **No deleting for good:** an assistant can archive, but only a person in the editor deletes for good

See [Saving](../develop/data.md#saving).

An app or a theme is code, so `save_app` and `save_theme` never change the live site:

1. Morpheme checks the code, like any app or theme: an app against the app contract, a theme for its accessibility rating
2. It deploys the site with the new code to a preview through the [deploy interface](../develop/apps.md#the-deploy-interface), and the assistant gives you the preview's address
3. A person with the `apps` permission, an Admin by default, publishes it in the editor or through the assistant, and the site is deployed again

Only a role with the `apps` permission can use these two tools. The site's colors and token values aren't code: they're site settings, so `save_content` changes them, within your role. See [Apps](../develop/apps.md) and [Themes](../develop/themes.md).

**Settings** › **Assistants** lists the connected assistants, and **Disconnect** removes one.

## Published data

Every page publishes its content as schema.org JSON-LD, so search engines and AI answers read what the page is, not only its text. See [Published data](../foundations/data-model.md#published-data).

## Names an AI already knows

Morpheme uses the names of the standards it follows, so an AI that knows those standards writes the right names without guessing.

| For | Names from |
| :--- | :--- |
| Content and its fields | [schema.org](https://schema.org), such as `BlogPosting`, `name` and `datePublished` |
| Components and their variants | Material 3, such as `FilledCard` and `SegmentedList` |
| Design tokens | Material 3's tokens, with the prefix `--mo-` |

## Read more

- [Your first site](first-site.md), for a site to build on
- [Data model](../foundations/data-model.md), for every type and field a site stores
- [Data](../develop/data.md), for how a site, theme, or app reads and saves content
- [llms.txt](https://llmstxt.org), for the format of the docs' index
- [Model Context Protocol](https://modelcontextprotocol.io), for the protocol behind the site's MCP server

## What's missing

- Recordings of the features that need one.

## Open questions

- Which features get a recording?
