---
'@morphemecms/cms': patch
---

<!-- release-note: none: the page no longer shifts a few pixels when its font loads; nothing a site owner has to do or sets -->

The page does not move when its font arrives. A theme writes its font and then a fallback token (`--mo-ref-typeface-fallback-sans-serif` or `-serif`), and the build reads the font's x-height from its file and sets `font-size-adjust`, so the fallback's small letters are as tall as the font's. A self-hosted font the build cannot read, or one with no fallback token after it, stops the build. `fontkit` is a required peer dependency.
