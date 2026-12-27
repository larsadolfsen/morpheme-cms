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
- **A new block or feature:** an app in `src/apps/<app>/`. For a block, `.claude/skills/build-block/SKILL.md` has the steps in order
- **The site's look:** colors and tokens are settings, and anything more is the site's own theme in `src/themes/<id>/`
- **Morpheme itself:** never edited in `node_modules`

## The site's MCP server

Every site has an MCP server at `/mcp`, so an assistant such as Claude can read and change your site.

1. In the editor, open **Settings** › **Assistants** and copy the address, such as `https://example.com/mcp`
2. Add it to your assistant as a custom connector
3. Sign in when the assistant asks

You sign in as you do in the editor, and the assistant works as you: it can do only what your [role](../data/people-and-roles.md#roles) allows. It stops working when you lose access to the site.

| Tool | Gives |
| :--- | :--- |
| `site_info` | The site's name, language, theme and address, its content types, and how many pages, posts, items of each content type, and apps it has |
| `list_content` | The documents of one content type, like pages, posts, or recipes, with their title, address, status and language. It also lists layouts, templates, collections, and takes a collection's `filter` and an `inLanguage` |
| `read_content` | One document, like a page, post, recipe, layout, template, or collection: its fields, its text and its blocks. For a page with template copies, it also gives each copy's parts and which are changed there |
| `list_apps` | The installed apps, with their name, version and whether they're on |
| `read_app_settings` | One app's settings, without its secrets |
| `save_content` | Saves a document or a block as a draft, so the live site doesn't change: a page, a post, an item of any content type, a layout, a template, or a collection. It can name a `changeSet`, a `copy` to change a template only on that copy of it, and a `translationOfWork` and `inLanguage` for a translation |
| `place_template` | Places a copy of a [template](../develop/templates.md) on a page, before or after a block or a line of text |
| `unlink_template` | Turns a template's copy on a page into plain text and blocks, so it no longer follows the template |
| `publish_content` | Publishes a draft, so the site shows it |
| `unpublish_content` | Takes a page off the site and makes it a draft again. It can name a page to [send visitors to](../data/status-and-history.md#redirect) |
| `schedule_content` | Sets, moves, or cancels the time a page is [published or unpublished](../data/status-and-history.md#schedule) |
| `list_change_sets` | The open change sets, with their name, who started them, and the documents in each |
| `publish_change_set` | Publishes every document of a change set at once |
| `discard_change_set` | Puts every document of a change set back as it was, and closes the set |
| `check_content` | The findings of the content checks for a site, a type, or one document, like a missing description, alt text, or translation, or a broken link |
| `archive_content` | Archives a document, so the site no longer shows it. It refuses and names the links that point at the document |
| `restore_content` | Brings back an archived document |
| `upload_media` | Uploads an image or a video, and gives back its media record |
| `save_app` | Sends an app, like one with a new kind of block, and deploys it to a preview of the site |
| `save_theme` | Sends a theme, or changes to the site's own theme, and deploys it to a preview of the site |

The write tools save through the gateway's storage contract, like the editor:

- **Your role decides:** a Writer's assistant saves drafts of its own pages, only a role that may publish can publish, and only a role with the `globals` permission changes a layout, or a template everywhere
- **Nothing is lost:** every save is a revision, so you can undo any change in the editor's history
- **No deleting for good:** an assistant can archive, but only a person in the editor deletes for good, or the archive does after 30 days

See [Saving](../data/reading-and-saving.md#saving).

An app or a theme is code, so `save_app` and `save_theme` never change the live site:

1. Morpheme checks the code, like any app or theme: an app against the app contract, a theme for its accessibility rating
2. It deploys the site with the new code to a preview through the [deploy contract](../gateway/deploy.md#the-deploy-contract), and the assistant gives you the preview's address
3. A person with the `apps` permission, an Admin by default, publishes it in the editor or through the assistant, and the site is deployed again

Only a role with the `apps` permission can use these two tools. The site's colors and token values aren't code: they're site settings, so `save_content` changes them, within your role. See [Apps](../apps/overview.md) and [Themes](../develop/themes.md).

**Settings** › **Assistants** lists the connected assistants, and **Disconnect** removes one.

### Review before it goes live

An assistant that changes many pages saves them into one [change set](../data/status-and-history.md#change-sets), so you review the work as a whole and publish it in one step.

1. The assistant saves each page with `save_content` and the same `changeSet`, and nothing on the live site changes
2. It gives you the change set's name and the preview address of each page, which shows the draft on the site itself, signed in as you
3. In an assistant that shows MCP apps, like Claude and ChatGPT, a card in the conversation lists the changed pages with a **Publish** button. Where it doesn't, the assistant offers the preview addresses and the editor's list of change sets
4. You publish the set, or the assistant does when you ask and your role may publish. Either the site shows every page of the set, or none
5. To undo it, ask the assistant to discard the set, or restore a page from its history. Nothing is deleted

- **Role:** a Writer's assistant saves a change set, and only a role with the `publish` permission publishes it
- **No half-way:** a document is in one open change set at a time, so two pieces of work never publish each other's pages by accident
- **The same in the editor:** the editor lists the open change sets and their documents, and a person publishes or discards one there

### Automations

A script, a scheduled job, or a no-code tool can use the MCP server without a person signing in, with an [automation](../data/automations.md) of its own.

1. In **Settings** › **Assistants**, an Admin or anyone with the `accounts` permission adds an automation, and chooses its name, its role, and when it expires
2. Morpheme shows its access token once. Copy it, because Morpheme keeps only its hash
3. The automation sends the token as `Authorization: Bearer` to the site's `/mcp`
4. Its changes show in the history under its name, and an expired or deleted token stops working at once

An automation can't hold the permissions that change who may sign in or what code runs: `accounts`, `apps`, `backups`, `settings`, and `delete`. A token works on its own site only.

### Build from a picture

An assistant that can see an image can turn it into blocks. Give it a screenshot of a layout you like, a photo of a menu, or a page of a brochure, and ask for the page.

```text
Read https://morpheme.dev/llms.txt. Here's a picture of the page I want.
Build it as a page on my site with Morpheme's blocks, upload the images, and save it into a change set.
```

1. The assistant picks the block for each part, like a card block for a row of three offers, and a `componentType` for its look
2. It uploads the images with `upload_media`, and writes their alt text
3. It saves the page with `save_content`, and you review the draft

It uses only Morpheme's blocks and tokens, so the page looks like the site's theme, never like the picture's colors.

### Check and fix

`check_content` finds what a page is missing, and an assistant fixes it with `save_content`. See [Content checks](../develop/content-checks.md).

```text
Run check_content on my whole site. Fix every missingDescription and missingAlt,
save the fixes into one change set, and tell me what you couldn't fix.
```

### Move from WordPress

`morpheme import wordpress` saves a WordPress export as a change set, and an assistant fixes what the import flagged. See [Import from WordPress](../develop/wordpress-import.md).

## Published data

Every page publishes its content as schema.org JSON-LD, so search engines and AI answers read what the page is, not only its text. See [Published data](../data/schema-org-differences.md#published-data).

## Names an AI already knows

Morpheme uses the names of the standards it follows, so an AI that knows those standards writes the right names without guessing.

| For | Names from |
| :--- | :--- |
| Content and its fields | [schema.org](https://schema.org), such as `BlogPosting`, `name` and `datePublished` |
| Components and their variants | Material 3, such as `FilledCard` and `SegmentedList` |
| Design tokens | Material 3's tokens, with the prefix `--mo-` |

## Read more

- [Your first site](first-site.md), for a site to build on
- [Data model](../data/overview.md), for every type and field a site stores
- [Data](../data/overview.md), for how a site, theme, or app reads and saves content
- [Content checks](../develop/content-checks.md), for what `check_content` finds
- [Import from WordPress](../develop/wordpress-import.md), for moving a site over
- [Languages](../develop/languages.md), for translating a site
- [llms.txt](https://llmstxt.org), for the format of the docs' index
- [Model Context Protocol](https://modelcontextprotocol.io), for the protocol behind the site's MCP server

## What's missing

- Recordings of the features that need one
- The exact result of a change set's preview: whether one address shows all its drafts together
- MCP apps: which assistants show the change set's card, which changes with the assistants

## Open questions

- Which features get a recording?
- Does an automation also need an allow-list of the content types or addresses it may change?
