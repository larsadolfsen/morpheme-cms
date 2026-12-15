# Your first site

Make a Morpheme site in a few minutes, write your first page, and build the rest with your AI

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/larsadolfsen/morpheme-cms/tree/main/starter)

- One button makes your site: its code goes to GitHub, and the site goes online on Cloudflare
- You write right on the page, in the editor at `/editor/`
- Sign-in works through an auth provider, so your site can use the one you choose. See [The sign-in interface](../develop/apps.md#the-sign-in-interface)
- Your AI reads these docs, so you can tell it what you want in your own words

## Make your site

1. Select **Deploy to Cloudflare** above
2. Follow the steps Cloudflare shows you
3. Open your site's address when it's ready

The button copies the starter into a new GitHub repository and deploys it. The repository holds your site's code, and the site's database holds your content, so writing a page never changes the code.

## Write your first page

1. Go to `/editor/` on your site, like `https://example.com/editor/`
2. Sign in with the sign-in method your site uses
3. Make a new page under **Content** › **Pages**
4. Type right on the page, which looks just as it will on your site
5. Add a block, like cards or a table, from the insert menu
6. Publish the page

Your page is live within seconds, and visitors can see it. To undo a change, bring back any recent save from the page's history.

## Build with your AI

Start your AI with this, and then describe what you want:

```text
Read https://morpheme.dev/llms.txt and the pages it links that you need.
Then add a page to my Morpheme site that lists our three plans as cards.
```

Your AI can work on your site in two ways:

- **In your site's folder:** an AI that opens the folder finds `AGENTS.md`, which points it to the docs for the version your site runs
- **From a chat:** connect your AI under **Settings** › **Assistants**, and it reads and saves your content as you, within your role

See [Build with AI](build-with-ai.md).

## Run it on your computer

When you or your AI change the site's code, try it on your computer first:

```sh
npm install
npm run dev
```

This runs your site and its editor with a database of their own in `.morpheme/`, so nothing changes on your live site. See [CLI](../develop/cli.md).

## How your site works

- **Starter:** every site starts from the same starter, which uses the `@morphemecms/cms` package for the editor, the base theme, and the site's Worker
- **Content:** pages, posts, and settings are saved in one database, and images and videos in the host's file storage. See [Data](../develop/data.md)
- **Speed:** every page is cached close to your visitors, and saving a page refreshes only that page
- **Look:** a theme sets your site's look, and you can change its colors without a theme of your own. See [Themes](../develop/themes.md)
- **More features:** an app adds blocks, settings, and pages to your site. See [Apps](../develop/apps.md)

## Read more

- [Build with AI](build-with-ai.md), for how your AI reads the docs and connects to your site
- [Editor](../develop/editor.md), for writing, publishing, and the roles of the people who work on your site
- [Data](../develop/data.md), for where your content is saved
- [Themes](../develop/themes.md), for how a theme sets your site's look
- [Apps](../develop/apps.md), for adding features to your site
- [CLI](../develop/cli.md), for the commands that run and check your site
- [Material Design 3](https://m3.material.io), for the design system every component follows

## What's missing

- How the person who makes the site becomes its first admin
- How to start a site on a host other than Cloudflare, like a server, Firebase, Azure, or AWS

## Open questions

None.
