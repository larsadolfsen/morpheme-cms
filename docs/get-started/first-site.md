# Your first site

A Morpheme site starts from one starter, is written in the editor on the page itself, and is extended by an AI that reads these docs

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/larsadolfsen/morpheme-cms/tree/main/starter)

- One button makes a site: its code goes to a new repository and the site goes online
- The editor is at `/editor/` and shows each page as visitors see it
- Sign-in works through an auth provider, which the site can swap
- An AI reads `llms.txt` and builds on the site in plain language

## Make a site

The deploy button copies the starter into a new repository and deploys it. The repository holds the site's code. The site's database holds its content, so writing a page never changes the code.

1. Select **Deploy to Cloudflare**
2. Follow the steps the host shows
3. Open the site's address when the deploy finishes

## Write a page

The editor is part of the site and opens at `/editor/`, for example `https://example.com/editor/`. A page is edited where it is displayed, so the text, the blocks, and the layout look the same while writing as they do once published. Sign-in goes through the site's auth provider. See [The sign-in interface](../develop/apps.md#the-sign-in-interface).

1. Go to `/editor/` and sign in
2. Under **Content** › **Pages**, create a page
3. Type on the page
4. Add a block, such as cards or a table, from the insert menu
5. Select **Publish**

Publishing makes the page visible to visitors within seconds. Each save is kept in the page's history, so an earlier version can be restored.

## Build with an AI

An AI builds on a site by reading `llms.txt`, which links every page of these docs. A prompt that starts it:

```text
Read https://morpheme.dev/llms.txt and the pages it links that you need.
Then add a page to my Morpheme site that lists our three plans as cards.
```

An AI reaches a site in two ways:

- **Site folder:** the folder holds `AGENTS.md`, which points the AI to the docs for the version the site runs
- **Chat:** an assistant connected under **Settings** › **Assistants** reads and saves content with the role of the person who connected it

See [Build with AI](build-with-ai.md).

## Run a site locally

Changes to a site's code can be tried locally before they reach the live site. The local site has its own database in `.morpheme/`, so the live content stays unchanged.

```sh
npm install
npm run dev
```

See [CLI](../develop/cli.md).

## Anatomy of a site

- **Starter:** the shared starting point of every site, which uses the `@morphemecms/cms` package for the editor, the base theme, and the site's Worker
- **Content:** pages, posts, and settings live in one database, and images and videos in the host's file storage. See [Data](../develop/data.md)
- **Cache:** each page is cached close to visitors, and saving a page refreshes only that page
- **Theme:** a theme sets the site's look, and its colors can change without a theme of your own. See [Themes](../develop/themes.md)
- **Apps:** an app adds blocks, settings, and pages. See [Apps](../develop/apps.md)

## Read more

- [Build with AI](build-with-ai.md), for how an AI reads the docs and connects to a site
- [Editor](../develop/editor.md), for writing, publishing, and roles
- [Data](../develop/data.md), for where content is saved
- [Themes](../develop/themes.md), for how a theme sets the look
- [Apps](../develop/apps.md), for adding features
- [CLI](../develop/cli.md), for the commands that run and check a site
- [Material Design 3](https://m3.material.io), for the design system every component follows

## What's missing

- How the person who makes the site becomes its first admin
- How to start a site on a host other than Cloudflare, such as a server, Firebase, Azure, or AWS

## Open questions

None.
