---
'@morphemecms/cms': patch
---

A page's inline critical CSS is only its first screen's rules and tokens, 10 to 103 KB (9 to 11 KB with Brotli) instead of about 550 KB, so the first paint no longer waits for the whole stylesheet.

<!-- release-note: none: build output only, nothing a site owner sees changes -->
