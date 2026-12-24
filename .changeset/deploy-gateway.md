---
'@morphemecms/cms': patch
---

A site that keeps its content in a database now has to name its host in `src/site/config.ts`, like `deploy: { provider: 'cloudflare', pages: 'cached' }`, or it no longer builds.
