---
'@morphemecms/cms': patch
---

<!-- release-note: none: the page no longer shifts a few pixels when its font loads; nothing a site owner has to do or sets -->

The build gives every self-hosted web font a fallback face and names it in the family stack, so the page does not move when the font arrives. The stand-in is chosen by the kind of font, read from the generic family the theme names after it (`sans-serif`, `serif` or `monospace`; `system-ui` and `ui-sans-serif` count as sans-serif): Arial or Liberation Sans, Times New Roman or Liberation Serif, Courier New or Liberation Mono, scaled with `size-adjust`, `ascent-override`, `descent-override` and `line-gap-override` to the web font's metrics. Right after the real face comes a face for the font's own name on the device (`local()`), so a device that has the font installed shows it while the site's copy loads. A self-hosted font with no generic family after it fails the build, naming the family and the file. A theme author writes no metrics and no fallback name. `fontkit` (to read the font files) and `@fontsource/arimo`, `@fontsource/tinos` and `@fontsource/cousine` (the stand-ins' widths and kerning) are new required peer dependencies, read at build time only and never served, in the starter's `package.json` too; a site made from an older starter takes this one update through npm.
