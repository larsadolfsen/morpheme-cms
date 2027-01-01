# A site with Morpheme CMS

The website is built with [Astro](https://astro.build), runs on [Cloudflare](https://www.cloudflare.com) and is edited
in the editor at `/editor/`: pages, posts, images and settings. The site's database holds its content, and its file
storage holds uploaded images and videos. A save that changes a file in this repository is one commit, and Cloudflare builds and publishes
the site by itself afterwards.

The editor, the standard theme *Material* and the site's Worker are the package [`@morphemecms/cms`](https://www.npmjs.com/package/@morphemecms/cms)
(MIT). What belongs to the site itself is here:

- `src/site/config.ts`: the site's name, domain, language, GitHub repository, where its content and its uploaded files are kept (`storage`) and its host (`deploy`); the rest is the package's standard (`defineSite`). Change `repo` to your own repository first: nobody can sign in to the editor before that.
- `wrangler.jsonc`: what the site uses on Cloudflare. The first deploy creates its databases and its file storage. Add [R2](https://developers.cloudflare.com/r2/get-started/), Cloudflare's file storage, to your Cloudflare account before that. Cloudflare asks for a payment card or PayPal, also when the site stays within the free monthly usage.
- `src/site/worker.js`: what the Worker gets from the site.
- The secret `DEPLOY_HOOK_URL` lets the Worker start a build when something is published. Make a deploy hook for the site's branch in the Worker's settings in Cloudflare (Settings, Builds, Deploy Hooks), and save its address with `npx wrangler secret put DEPLOY_HOOK_URL`. Until then, what you publish doesn't show on the site.
- The secret `GITHUB_PUBLISH_TOKEN` (`npx wrangler secret put GITHUB_PUBLISH_TOKEN`) lets the Worker write to the site's GitHub repository, also when it updates the CMS. The token needs **Contents: Read and write** and **Checks: Read**.
- The secret `MORPHEME_STORE_KEY` (`npx wrangler secret put MORPHEME_STORE_KEY`) connects the site to the Morpheme store; without it, the *Appstore* only has the site's own apps and themes.
- The secret `MCP_VAULT_KEY` (`npx wrangler secret put MCP_VAULT_KEY`, any long random text) lets an app's page save its keys, encrypted with it, and turns on *Assistants* under *Settings*: an assistant such as Claude can then connect to the site's address `/mcp` and read the site. The Worker keeps the connecting person's GitHub token, sealed with this secret, in the same D1 database as the consent log.
- `src/content/`: the pages and posts, `src/data/`: the site's settings, `public/`: images, logo and icons.
- `src/drafts/`: the waiting versions of pages and posts (saved but not published). The site is not built from it. Saving a waiting version builds the site with only the editor's checks; to skip even that build, add `src/drafts/**` under *Build watch paths* › *Exclude paths* in the Worker's build settings in Cloudflare (optional; the editor explains it under *Settings* › *Developer* › *Caching and builds*).
- `src/themes/` and `src/apps/`: themes and apps from the app store, when any are installed.

## Development

```bash
npm install
```

```bash
npm run dev
```

This shows the site on your own computer, with a database of its own in the file `.morpheme/site.sqlite`. It starts empty, and the live site's database is never read or changed. The editor opens at `/editor/` without sign-in, and saves in that database and in the files of this folder. A picture you add to a page of this repository is saved in the repository too. Other files you upload are kept in `.morpheme/media/`, and stay on this computer. Only this computer can open it, and nothing is sent to GitHub.

`npm run check` runs the checks (formatting, types, the content by the editor's rules, the editor and the Worker) before
every push. Cloudflare builds with `npx morpheme ci-build` (the Build command in the Worker's settings under Workers & Pages,
Settings, Build; its Deploy command stays `npx wrangler deploy`): all the checks, or only the editor's own when only content has
changed since the live site; and `npm run build` builds the site in `dist/`, with the server code in `dist-server/`.
