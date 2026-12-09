---
'@morphemecms/cms': patch
---

<!-- release-note: none: the page no longer shifts a few pixels when its font loads; nothing a site owner has to do or sets -->

The build gives every self-hosted web font a fallback face (a system font scaled with `size-adjust`, `ascent-override`, `descent-override` and `line-gap-override` to the web font's metrics) and names it in the family stack, so the page does not move when the font arrives. A theme author writes nothing. `fontkit` (to read the font files) and `@fontsource/arimo` (Arial's widths and kerning, to measure the system font) are new optional peer dependencies; a site without them gets no fallback face.
