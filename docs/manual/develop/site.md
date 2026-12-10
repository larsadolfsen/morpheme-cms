# Site

How a site is built and served: the Astro build, how pages and posts are rendered, how images, critical CSS and scripts work, and what the build writes for the Worker and the editor.

## Overview

A site is a static Astro build in `dist/`, served as Cloudflare static assets with the Worker in front [`starter/wrangler.jsonc`]. The build has one entry: the site's `astro.config.mjs` calls `siteConfig()` from `astro.mjs`, which adds the CMS's routes, plugins and integrations [`astro.mjs`; see [architecture](architecture.md)].

## Specs

### Build

- `npm run build` is `astro build && morpheme after-build`. `prebuild` runs `morpheme check:content && morpheme images` [`starter/package.json`].
- Every address ends in a slash (`trailingSlash: 'always'`, `build.format: 'directory'`), and the assets force it (`html_handling: "force-trailing-slash"`) [`astro.mjs`, `starter/wrangler.jsonc`].
- Cloudflare builds with `npx morpheme ci-build`: the **content lane** (Prettier on the changed files, the editor's checks, the build) when only content changed since the live commit, else the **full lane** (all checks, the build). A branch that fails the checks is neither built nor deployed [`scripts/ci-build.mjs`, `lib/build-lane.mjs`].
- `morpheme images` runs `responsive-images` and `video-thumbnails` before a build and before `astro dev` [`bin/morpheme.mjs`].
- `morpheme after-build` runs `scheduled-list`, `link-counts` and `page-colors` after the build (below) [`bin/morpheme.mjs`].

### Routes

The CMS adds these routes to every site: `/`, `/[...slug]` (every page and post at its own address), `/404`, `/blog`, `/blog/tags/[category]`, `/new`, `/rss.xml`, `/robots.txt`, `/_headers` and the editor's files under `/editor/`. The UI components page is a route only on a site that sets `componentsPath` [`astro.mjs`, `pages/`].

- A post is `src/content/blog/<slug>.md` at `/<slug>/`. A page is `src/content/pages/…` at the `path` in its front matter, else its file name. Two pages or posts that claim one address stop the build, and no page or post may take `/blog/`, `/editor/`, `/new/` or `/404/` [`pages/[...slug].astro`].
- The front page, the blog page, the 404 page, the contact page and the privacy policy are pages the owner picks under *Settings › Appearance › Default pages* (`src/data/standard-pages.json`) [`site/standardPages.ts`].
- A page is `draft`, `unlisted` or `scheduled` (with `publishAt`), else published. A draft is not built [`site/content.config.ts`, `lib/status.mjs`].
- A page or post that is `noindex`, or that names another page as `canonical`, is not in the sitemap [`astro.mjs`].

### Rendering

- A page is drawn by the theme: `theme/layouts/` (`Base`, `PageLayout`, `PostLayout`), `theme/templates/` and `theme/components/`, found as `@theme`: the theme in use's file, else the standard theme's. See [theme contract](theme-contract.md).
- Markdown goes through Astro's pipeline with the CMS's plugins: raw HTML, bold as `<strong class="emphasize">`, alignment lines, responsive images, internal links from `src/data/internal-links.json`, and videos [`astro.mjs`].
- A block is drawn from its view: the standard block's `load.ts` makes the view on the site (`BlockSite.astro`), the theme's `View.tsx` draws it [`src/registry.tsx`; see [editor](editor.md)].
- Fonts a page shows are served from the site's own address, never from a font server [owner, 9 Dec 2026: "Fonts should always be self-hosted"; CLAUDE.md, *Fonts are self-hosted*].

### Images

- Every image of the Library is in `public/images/uploads/`. Before a build, `responsive-images` writes webp copies at 160, 480, 800 and 1200 px wide (only sizes smaller than the original) to `public/images/_r/`, a 1200 × 630 JPEG for sharing to `public/images/_s/`, a 20 px blurred preview, and the original sizes to `src/data/image-manifest.json`. These files are git-ignored and decided by content [`scripts/responsive-images.mjs`].
- `Img.astro` and the Markdown plugin read the manifest for `srcset`, `sizes`, `width` and `height` [`site/images.mjs`].
- Every image the CMS draws is inside `<span class="mo-image-frame">`. The frame shows the theme's skeleton when the image has not arrived 200 ms after coming into view; the image fades in over it; a failure marks the frame failed. Nothing is hidden before the script marks it [`lib/imageLoading.mjs`, `lib/imageLoadingBuild.mjs`].
- A video from YouTube or Vimeo is a still and a play button until played; nothing is requested from Google or Vimeo before that. The stills are cut to 16:9 and written to `public/images/_video/` [`scripts/video-thumbnails.mjs`, `lib/video.mjs`].
- An image's text is its own `alt`, else the Library's, else none (decorative as `src/imageAlt.mjs` says) [`site/images.mjs`].

### Critical CSS

- Astro builds pages with a plain stylesheet link (`inlineStylesheets: 'never'`). After the build, `criticalCss()` puts each page's first-screen styles inline and loads the whole stylesheet without blocking the first render [`astro.mjs`, `lib/criticalCss.mjs`].
- The `@font-face` of every `unicode-range` the page's text uses is kept whole in the critical CSS [`lib/criticalCss.mjs`].
- On any failure (no extractor, an extractor that throws or returns nothing, an unreadable stylesheet) the page keeps the plain blocking link: slower, never unstyled [`lib/criticalCss.mjs`].
- The step runs before the policy step, so the loader script's hash is in the page's policy [`astro.mjs`].

### Scripts

- A page has only scripts the build put in it. Each inline script is allowed by its hash in the page's `<meta http-equiv>` Content-Security-Policy; others come from the site's own address. HTML that gets into a page after the build runs nothing [`lib/csp.mjs`].
- A site adds sources to the policy in `src/data/csp.json`, and an app in `src/apps/<app>/csp.json` [`site/siteCsp.mjs`, `lib/csp.mjs`].
- What a block does in the browser is `script.ts` in the block's folder in the theme, or in an app's block or list. Each is a function that finds its blocks on the page and does nothing without them; `Base.astro` runs all of them on every page [`site/blockScripts.ts`].
- React islands hydrate with `client:interact`: on first touch, hover, focus or click. A click before hydration ends is replayed [`site/directives/interact.mjs`].
- The editor's page has its own, stricter policy: GitHub, the stills of the videos, and nothing of the site's or the apps' [`lib/csp.mjs`].

### What `after-build` writes

| File in `dist/` | Holds | Read by |
| :--- | :--- | :--- |
| `_scheduled.json` | Pages and posts with a `scheduled` status and their time. | The Worker's hourly publish. It answers 404 to visitors. |
| `editor/links.json` | How many pages each internal-link keyword links from. | *Keywords* in the editor. |
| `editor/page-colors.json` | Each page's colours as built, with the app that changed them. | *Colors › Pages* in the editor. |
| `editor/version.json` | The commit and the editor's fingerprint of this build. | The editor, to tell a save is live. |
| `_apps/<app>/` | What an app's build step made. | The apps only; served to no one. |
| `editor/licenses.json` | The licences of what is downloaded and of the themes and apps. | *Settings › Licenses*. |

[`scripts/scheduled-list.mjs`, `scripts/link-counts.mjs`, `scripts/page-colors.mjs`, `lib/licenses.mjs`, `worker/index.js`]

## Guidelines

- A page works without the Worker: it is a static file. The Worker adds redirects and the editor's API, never a page's content [`worker/index.js`].
- A change to rendering holds for every theme: use only what [theme contract](theme-contract.md) lets a theme rely on, never a file of one theme.
- A script is a file the page links or an inline script the build hashes. Never write an inline script that the build does not know [`lib/csp.mjs`].
- Never request a font, an image or a video from another origin before the visitor acts. `npm run check:demo` fails a page that requests a font from another origin [CLAUDE.md, *Fonts are self-hosted*].
- An image has `width` and `height` from the manifest so the page does not shift [`site/images.mjs`].

## Accessibility

No rule until the base theme [CLAUDE.md, *Accessibility*].

Checked: 10 Dec 2026 · M3: none · MWG: none retrieved (the tool could not run in this session) · Every site: the build, the routes, the image pipeline and the policy are the same for every site and theme; a site changes only its content, data, theme and apps.
