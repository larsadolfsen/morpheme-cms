# Cloudflare limits

The Cloudflare limits that bind the design of the Worker, the build and the storage a site uses. Figures are quoted from Cloudflare's own pages, read 9 Dec 2026; read the page again before a decision depends on a number.

## Overview

A site runs on Cloudflare: static files in assets, one Worker (`morpheme-site`), KV namespaces, an optional R2 bucket and a D1 database, built by Workers Builds [`starter/wrangler.jsonc`]. Free and Workers Paid plans have different limits. The design must name which limit it relies on; it never relies on a limit it has not read on the page.

## Specs

### Workers

Source: https://developers.cloudflare.com/workers/platform/limits/ and https://developers.cloudflare.com/workers/platform/pricing/.

| Limit | Free | Paid |
| :--- | :--- | :--- |
| CPU time per HTTP request | 10 ms | 5 min (default 30 s) |
| CPU time per Cron Trigger | 10 ms | 5 min (default 30 s) for intervals under 1 hour; 15 min for 1 hour or more |
| Wall time of a Cron Trigger | 15 min | 15 min |
| Duration of an HTTP request | no hard limit | no hard limit |
| Memory | 128 MB | 128 MB |
| Subrequests per invocation | 50 external, 1,000 to Cloudflare services | 10,000 |
| Simultaneous outgoing connections | 6 | 6 |
| Worker size, uncompressed | 64 MiB | 64 MiB |
| Worker startup time | 1 s | 1 s |
| Requests | 100,000 per day | no limit |
| Environment variables | 64 per Worker, 5 KB each | 128 per Worker, 5 KB each |
| Static asset files per Worker version | 20,000 | 100,000 |
| Largest static asset file | 25 MiB | 25 MiB |

Cloudflare's pages disagree on the Worker size: the Workflows limits page (https://developers.cloudflare.com/workflows/reference/limits/) still prints 3 MB Free and 10 MB Paid. The manual follows the Workers limits page. This is open (see the pull request).

### Cron Triggers

Source: https://developers.cloudflare.com/workers/platform/limits/ and https://developers.cloudflare.com/workers/configuration/cron-triggers/.

- An account has 5 Cron Triggers on Free and 1,000 on Paid. The docs give no per-Worker count.
- A change to a trigger takes up to 15 minutes to propagate.
- A site's Worker declares two crons: `7 * * * *` (scheduled publishing, hourly work) and `* * * * *` (push notifications and the CMS-update watch) [`starter/wrangler.jsonc`, `worker/index.js`]. Each takes one of the account's triggers.

### Static assets

Source: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/.

- "Requests to static assets are free and unlimited. Requests to the Worker script … are billed according to Workers pricing."
- With `run_worker_first`, requests that match always invoke the Worker. On Free, past the daily request limit they receive a 429 "instead of falling back to static asset serving"; negative patterns (`!/…`) keep serving assets.
- A site's Worker sets `run_worker_first: true` [`starter/wrangler.jsonc`], so every page request counts as a Worker request.

### D1

Source: https://developers.cloudflare.com/d1/platform/limits/ and https://developers.cloudflare.com/d1/platform/pricing/.

| Limit | Free | Paid |
| :--- | :--- | :--- |
| Databases per account | 10 | 1,000,000 |
| Database size | 500 MB | 10 GB |
| Storage per account | 5 GB | 1 TB |
| Rows read | 5 million per day | 25 billion per month included |
| Rows written | 100,000 per day | 50 million per month included |
| Queries per Worker invocation | 50 | 1,000 |
| String, BLOB or row size | 2 MB | 2 MB |

Free daily limits reset at 00:00 UTC, and queries fail once the limit is hit.

### Workers KV

Source: https://developers.cloudflare.com/kv/platform/limits/ and https://developers.cloudflare.com/kv/platform/pricing/.

| Limit | Free | Paid |
| :--- | :--- | :--- |
| Reads | 100,000 per day | unlimited (10 million per month included) |
| Writes | 1,000 per day | unlimited (1 million per month included) |
| Deletes and list requests | 1,000 per day each | 1 million per month included each |
| Writes to the same key | 1 per second | 1 per second |
| Value size | 25 MiB | 25 MiB |
| Storage | 1 GB | 1 GB included |

Operations past a limit "will fail with an error" until 00:00 UTC.

### R2

Source: https://developers.cloudflare.com/r2/pricing/ and https://developers.cloudflare.com/r2/platform/limits/. R2 is not split by Workers plan.

- Monthly free tier (Standard storage): 10 GB-month, 1 million Class A operations, 10 million Class B operations. Egress is free.
- Concurrent writes to the same key: 1 per second.

### Caching on `*.workers.dev`

Source: https://developers.cloudflare.com/r2/examples/cache-api/.

- "You will need to connect a custom domain or route to your Worker in order to use the Cache API. Cache API operations in … any `*.workers.dev` deployments will have no impact." Code that calls `caches.default` runs without error and caches nothing there.
- Workers Caching, a different feature, is documented to share a Worker's cache "Directly on a workers.dev subdomain" (https://developers.cloudflare.com/workers/cache/cache-keys/). The docs do not say more; the manual makes no rule on it.

### Workers Builds

Source: https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/.

| Limit | Free | Paid |
| :--- | :--- | :--- |
| Build minutes | 3,000 per month | 6,000 per month |
| Concurrent builds | 1 | 6 |
| Build timeout | 20 min | 20 min |

Builds are counted in minutes, not in builds.

## Guidelines

- Keep a request's CPU work small. A request must finish in 10 ms of CPU to run on Free [Workers limits page above]. Do the heavy work at build time, where there is no 10 ms limit [site design, see [site](site.md)].
- Never keep a pending I/O promise in module memory in the Worker. See [worker](worker.md).
- Count every KV write. A write path that runs on each request spends the 1,000 daily writes of Free; write only on a change, and never twice to one key within a second [KV limits page above].
- Test caching on a custom domain or route, never on `*.workers.dev`.
- Pick the build lane so a content save does not spend a full build (see [build and checks](build-and-checks.md)); builds use the monthly build minutes.

## Accessibility

No rule until the base theme [CLAUDE.md, *Accessibility*].

Checked: 9 Dec 2026 · M3: none · MWG: none · Every site: every site's Worker has these limits whatever its theme or apps; an app that adds a Worker part (`worker.js`), a cron or a KV write spends the same account limits.
