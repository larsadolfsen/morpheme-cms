---
'@morphemecms/cms': patch
---

An app you write yourself no longer lists its build code in `app.json`: leave out `hooks` and `afterBuild`, and Morpheme runs the files in `hooks/` and `after-build.ts` when they're there.
