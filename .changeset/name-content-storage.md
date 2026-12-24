---
'@morphemecms/cms': patch
---

A site now has to name where its content is kept, with `storage` in `src/site/config.ts`, `storage: { content: 'github' }` for content on GitHub only, or `storage: { content: 'd1', fallback: 'github' }` for Cloudflare's database.
