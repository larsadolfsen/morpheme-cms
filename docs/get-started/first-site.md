# Your first site

A Morpheme site is made from a starter, written in an editor, and extended with an AI

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/larsadolfsen/morpheme-cms/tree/main/starter)

- Use the deploy button to make a site
- The editor shows each page as visitors see it
- Sign-in works through an auth provider
- An AI can build on a site by reading `llms.txt`

## Make a site

The deploy button copies the starter into a new repository and deploys it. The repository holds the site's code. The database holds the site's content.

1. Select **Deploy to Cloudflare**
2. Follow the steps the host shows
3. Open the site's address when the deploy finishes

## Write a page

The editor is at `/editor/` on the site, such as `https://example.com/editor/`. Pages in the editor look the same as published pages. People sign in through the site's auth provider. See [The sign-in interface](../develop/apps.md#the-sign-in-interface).

1. Go to `/editor/` and sign in
2. Under **Content** › **Pages**, create a page
3. Type on the page
4. Add a block, such as cards or a table, from the insert menu
5. Select **Publish**

Published pages are visible to visitors within seconds. Every save is kept in the page's history, so earlier versions can be restored.

## Build with an AI

An AI can build on a site by reading `llms.txt`. The file links every page of these docs. Start an AI with this prompt:

```text
Read https://morpheme.dev/llms.txt and the pages it links that you need.
Then add a page to my Morpheme site that lists our three plans as cards.
```

An AI can reach a site in two ways:

- **Site folder:** the folder includes `AGENTS.md`, which points the AI to the docs for the site's version
- **Chat:** an assistant connected under **Settings** › **Assistants** can read and save content with the role of the person who connected it

See [Build with AI](build-with-ai.md).

## Run a site locally

Changes to a site's code can be tried locally first. The local site has its own database in `.morpheme/`, so the live content stays the same.

```sh
npm install
npm run dev
```

See [CLI](../develop/cli.md).

## Parts of a site

- **Starter:** the starting point of every site. It uses the `@morphemecms/cms` package for the editor, the base theme, and the Worker
- **Content:** pages, posts, and settings are stored in one database. Images and videos are stored in the host's file storage. See [Data](../develop/data.md)
- **Cache:** each page is cached close to visitors. Saving a page refreshes only that page
- **Theme:** a theme sets the look of a site. Its colors can change without a theme of your own. See [Themes](../develop/themes.md)
- **Apps:** an app can add blocks, settings, and pages. See [Apps](../develop/apps.md)

## Read more

- [Build with AI](build-with-ai.md), for how an AI reads the docs and connects to a site
- [Editor](../develop/editor.md), for writing, publishing, and roles
- [Data](../develop/data.md), for where content is stored
- [Themes](../develop/themes.md), for how a theme sets the look
- [Apps](../develop/apps.md), for adding features
- [CLI](../develop/cli.md), for the commands that run and check a site
- [Material Design 3](https://m3.material.io), for the design system every component follows

## What's missing

- How the person who makes the site becomes its first admin
- How to start a site on a host other than Cloudflare, such as a server, Firebase, Azure, or AWS

## Open questions

None.
