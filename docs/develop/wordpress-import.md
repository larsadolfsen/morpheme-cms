# Import from WordPress

`morpheme import wordpress` turns a WordPress export into drafts in one change set, and an assistant then fixes what the import flagged, so a site moves over without a rebuild

```sh
npx morpheme import wordpress export.xml --check
npx morpheme import wordpress export.xml
```

- Reads WordPress's own export file, so it needs no password and no access to the old site
- Saves every page and post as a draft in one [change set](../data/status-and-history.md#change-sets), so nothing is live until a person publishes
- Keeps the old addresses as `previousUrls`, so the site redirects them and links and search results to the old site still work
- Writes a report of what moved, what was changed on the way, and what it left out

## What you need

1. In WordPress, open **Tools** › **Export**, choose **All content**, and download the file. It's a WXR file, WordPress's own export format
2. A Morpheme site, which can be a new one from the starter

## What moves

| WordPress | Becomes in Morpheme |
| :--- | :--- |
| Page | A `WebPage`, with its text in `text` |
| Post | A `BlogPosting`, an item of the Blog app's content type |
| Author | A `Person` without an account, a guest author |
| Category | The post's `category` |
| Tag | A word in the post's `keywords` |
| Featured image and images in the text | An `ImageObject` media record, uploaded through the gateway's media contract, with its alt text as `description` |
| Permalink | The page's `url`, and the old address in `previousUrls` when it changes |
| Excerpt | `description` |
| Draft, pending, and private | A draft. Nothing is published by the import |
| Navigation menu | A menu |
| Title, date, and modified date | `name`, `datePublished`, and `dateModified` |

- **Text:** WordPress's blocks become Markdown text and Morpheme's blocks. A paragraph, heading, list, quote, and image become text. A gallery becomes a Media block of images, a buttons block becomes a Buttons block, and columns become the layout grid
- **Never raw HTML:** Morpheme stores sanitized Markdown and blocks, so HTML the import can't turn into either is kept as plain text and flagged
- **Content types:** a custom post type becomes an item of a content type from the catalog when the report lists one that matches, and stays out otherwise, with its count in the report
- **Comments, users, and plugins' data:** never imported. Morpheme has no comments in its core, an author never gets an account from an import, and a plugin's data is its own

## The report

The import writes `import-report.md` in the site's folder, and the change set shows the same list in the editor:

- **Moved:** the number of pages, posts, authors, media files, and menus
- **Changed:** what the import had to change, like a shortcode that became text
- **Flagged:** every document with something the import couldn't turn into Morpheme's blocks, each by its `@id` and WordPress's own address
- **Left out:** what the import skipped, with the reason

`--check` writes the report and saves nothing, so you see the size of the move first.

## Let an assistant finish it

The import is mechanical, so it's fast and gives the same result every time. The flagged documents are where an assistant helps, through the site's [MCP server](../get-started/build-with-ai.md#the-sites-mcp-server):

1. The assistant reads the change set and the report
2. For each flagged document it calls `read_content`, and compares it with the old page's address from the report
3. It saves its fixes into the same change set with `save_content`, like turning a page builder's layout into blocks, or writing alt text for images that had none
4. It runs `check_content`, which finds missing descriptions, alt text, and broken links in the moved content
5. A person reviews the change set and publishes it, and the old addresses redirect to the new ones

An assistant that works from a prompt like this needs nothing more than the docs and the report:

```text
Read https://morpheme.dev/llms.txt. My site has a change set called "WordPress import".
Fix every flagged document in import-report.md, then run check_content and fix what it finds.
```

## Run it

1. Run `morpheme import wordpress export.xml --check` and read the report
2. Run it again without `--check`. It saves the drafts, then the media, into one change set
3. Open the change set, review the pages, and let an assistant fix the flagged ones
4. Publish the change set
5. Point the domain at the new site. The site redirects every old address in `previousUrls` to its new page

- **Running it again:** the import names each document after its WordPress ID, so a second run updates the same drafts and never doubles them. A document a person already changed in the change set is left alone and listed in the report
- **A large site:** the import saves media first and in batches, and the change set stays open until you publish. A failed run can run again and carries on
- **Private content:** a private WordPress page or post becomes a draft that only people with the right role see, and it stays unpublished until someone publishes it on purpose

## Read more

- [CLI](cli.md), for the other ways to move content
- [Data model](../data/status-and-history.md#change-sets), for change sets
- [Content checks](content-checks.md), for what `check_content` finds
- [Redirects](../apps/preinstalled/redirects.md), for how old addresses redirect
- [Build with AI](../get-started/build-with-ai.md), for the MCP server
- [Tools > Export](https://wordpress.org/documentation/article/tools-export-screen/) in WordPress's docs, for the export file

## What's missing

- The mapping of every WordPress block and of the common page builders' layouts, which the first import grows into
- A way for an assistant to start an import through the MCP server. It would need a way to send the export file
- Whether WordPress's multilingual plugins' translations become [translations](languages.md)

## Open questions

- Does the import also read a live WordPress site through its public REST API, for people who can't make an export?
- Which custom post types does the catalog need first?
