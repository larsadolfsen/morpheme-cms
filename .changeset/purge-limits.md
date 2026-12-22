---
'@morphemecms/cms': patch
---

A publish of more than 100 documents clears the cache of every page at once, because a Worker's purge takes 100 tags in a request.

<!-- release-note: none: the database is not released yet -->
