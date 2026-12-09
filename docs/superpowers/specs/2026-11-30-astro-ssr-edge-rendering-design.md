# Astro SSR and on-demand edge rendering (design for 0.20)

Status: **30 November 2026, design for the 0.20 line.** Replaces the full static rebuild cycle on content saves with on-demand edge rendering and instant edge cache purging, cutting save-to-live latency from ~3 minutes to under 100 milliseconds.

**Corrections before planning** (Architect, 9 Dec 2026, the 0.19.x audit; the CMS, not one site): section 5's tiers are set from the
demo's and Sara's numbers (block and image counts, "~5–8 ms", "exceeds 9 ms") and must not be. Before 0.20.1 is planned: (1) which
pages render on demand on the Free plan is decided per site and per page from each built page's CPU time, measured in workerd at
build, against the plan's limit with a margin, with no block or image counts; (2) the "exceeds 9 ms" fallback goes, since a render
already running cannot be stopped at 9 ms; (3) `caches.default.delete` purges only the data centre that ran the save (Cloudflare's
Cache API is per data centre), so the invalidation is not global: the spec names how every data centre gets the new page and what that
costs on each plan. The revised spec gets the full review and the owner's approval again.

## 1. Goal and Problem Statement

Today a content save on a Morpheme site (e.g. Sara's site, 152 pages, 100 images) takes **3 minutes 41 seconds** from clicking Save to the change going live. As measured in `docs/superpowers/plans/2026-11-18-build-and-check-speed.md`, full static site generation (SSG) requires a complete CI runner spin-up, `npm clean-install`, and checks on every commit. Even with incremental builds, the physical floor of cold CI containers is 30–60 seconds.

**Goal:** a save in the editor is live on the site in **under 100 milliseconds**, with zero CI build wait, while preserving identical static speed for visitors and full Git audit history.

## 2. Architecture: On-Demand Edge Rendering with Edge Cache

The architecture replaces static HTML file generation with edge-rendered Astro output backed by Cloudflare's tiered CDN cache:

```
[Editor Save] ──► [Worker API] 
                     │
                     ├─► 1. Save content to R2 / D1 (under 30 ms)
                     ├─► 2. Purge edge cache for URL (under 10 ms)
                     ├─► 3. Background async Git commit via ctx.waitUntil (non-blocking)
                     └─► 4. Return 200 OK to editor (Total save response: ~40-50 ms)

[Visitor Request] ──► [Cloudflare Edge Cache (caches.default)]
                          │
                          ├─► Cache HIT: Served in < 5 ms (0 ms CPU)
                          └─► Cache MISS (after save or first visit):
                                 │
                                 ├─► Worker runs Astro app.render(request) (~10-15 ms)
                                 ├─► Worker stores response in caches.default
                                 └─► Returned to visitor (< 25 ms total)
```

## 3. Worker Integration

In `wrangler.jsonc`, Astro is configured with `output: 'server'` using `@astrojs/cloudflare`. The compiled Astro app exports a standard `render` interface consumed by the CMS Worker:

```javascript
import { App } from 'astro/app';
import { manifest } from '../dist/server/entry.mjs';
import { handleCmsRoutes } from './cms-routes.js';

const app = new App(manifest);

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 1. Existing CMS routes (/api/*, /oauth/*, /editor/*)
    const cms = await handleCmsRoutes(request, url, env, ctx);
    if (cms) return cms;

    // 2. Edge Cache match
    const cache = caches.default;
    const cached = await cache.match(request);
    if (cached) return cached;

    // 3. On-demand render with Astro
    const response = await app.render(request, { env, ctx });

    // 4. Cache valid GET responses at edge
    if (response.ok && request.method === 'GET') {
      const headers = new Headers(response.headers);
      headers.set('Cache-Control', 'public, max-age=0, s-maxage=31536000, must-revalidate');
      const toCache = new Response(response.body, { status: response.status, headers });
      ctx.waitUntil(cache.put(request, toCache.clone()));
      return toCache;
    }

    return response;
  },
};
```

## 4. Instant Invalidation on Save

When the editor saves a page or post (in `worker/editor-github.js` or `worker/push.js`):

```javascript
export async function invalidatePage(urlPath, siteOrigin) {
  const cache = caches.default;
  const target = new URL(urlPath, siteOrigin).href;
  await cache.delete(target);

  // If a post is saved, also invalidate the blog index and front page if listed
  if (urlPath.startsWith('/blog/')) {
    await cache.delete(new URL('/blog/', siteOrigin).href);
  }
}
```

Optional **pre-warming**: Immediately after `cache.delete()`, the Worker issues an internal subrequest `fetch(target)` inside `ctx.waitUntil()` so the new page is already compiled and cached before any external visitor opens it.

## 5. Tiered Strategy: Automatic Plan Detection

The Worker already detects whether the site has Workers Paid via `paidAt(env)` (`worker/plan-status.js`). The rendering architecture adapts automatically based on the detected plan:

### Tier 1: Cloudflare Workers Paid ($5/month)
* **Mode**: **Full On-Demand Edge SSR** for all pages.
* **Execution**: Worker uses the 50 ms CPU budget. Even the heaviest pages (e.g. `/blocks/carousel/` with 99 image variants, ~25–40 ms render) compile on-demand with generous headroom.
* **Save Latency**: **Instant (< 100 ms)** across the entire website.
* **CI Builds**: Never triggered for content changes.

### Tier 2: Cloudflare Workers Free (10 ms CPU Limit)
* **Mode**: **Hybrid SSR + Pre-rendered Static Pages**.
* **Light / Standard Pages** (blog posts, articles, contact, standard pages with < 5 blocks, ~5–8 ms render): Render on-demand at the edge with instant saves.
* **Heavy Pages** (pages with large image carousels, extensive tables, or > 50 images): Pre-rendered statically during build time (`prerender = true`), or rendered via background CI runner when edited.
* **Fallback Safety**: If an on-demand render in Free exceeds 9 ms, the Worker serves the pre-rendered static version from `env.ASSETS` while scheduling a background compile.


## 6. Compatibility with Existing Rules

1. **Git History Unchanged**: Every save still creates a standard Git commit in GitHub. The difference is that the Git commit is executed asynchronously in the background (`ctx.waitUntil`), so the user never waits for GitHub.
2. **Material 3 Tokens and Theme**: The theme (`theme/styles/`, MD3 tokens) renders identically whether generated at build time or on demand.
3. **App Platform Contracts**: Connector apps and custom blocks execute through the QuickJS sandbox boundary as specified in contract 4.
