# What Morpheme is

Morpheme is a blazingly fast and user-friendly CMS built for modern coding [Owner, 19 Nov 2026]. The product is `@morphemecms/cms`.

## Overview

A site is a Git repository. The editor at `/editor/` changes its files through the site's Worker; Cloudflare builds the site from them. The CMS ships as one public npm package [CLAUDE.md, *This is the CMS, not the store*]:

- the editor (an Astro and React app),
- the CMS core (`lib/`, `defaults/`, `site/`),
- the default theme *Material*, built on Material Design 3, with the standard blocks,
- the site's Cloudflare Worker,
- the starter a new site begins with, and the demo the CMS is developed with.

The store (`morpheme-appstore`) is a different product: a private npm registry that distributes apps, themes and icon packs, and licenses. It holds no CMS logic [CLAUDE.md, *This is the CMS, not the store*].

## Specs

### Who it is for, in this order

1. The people who use it: site owners and writers.
2. Vibe coders and the AI they use. Vibe coders build with AI and are not developers, so everything they touch must be simple.
3. Income.

[Owner, 27 Nov 2026: "First user > developers/llms > income"; "Vibe coders are not developers! This means it must be simple for them"]

### The order of priority

Until the base theme exists, where two sources conflict, the lower number wins [Owner, 2 Dec 2026: "md3 as priority 1 until we create the base theme"; CLAUDE.md, *The order of priority*]:

1. Material 3 Expressive, where a component has an Expressive variant.
2. Material 3.
3. Material 2 with Material 3 styling.
4. Self-made.

Material 3 decides how things look, behave and are named. Chrome's Modern Web Guidance decides how the code is built (markup, native browser features, performance, security). It has no rank in the list, and Material 3 wins where they clash [Owner, 15 Nov 2026: "We follow the best practices in modern web from Google"; CLAUDE.md].

Only a self-made solution is the owner's decision [Owner, 15 Nov 2026]. A real deviation from Material 3 is recorded in `docs/material-deviations.md`.

## Guidelines

- Follow what m3.material.io prints, read from the real pages, never from memory. The site, the theme and every editor screen follow it [Owner, 26 Nov 2026: "Everything in the editor should follow md3"].
- Keep one way of doing each thing. No alias, no fallback, no migration for an older form [Owner, 3 Dec 2026: "no fall back in code eg aliases"].
- Use English first. English (`en-US`) is the source language for models, fields, hints, blocks, APIs, code comments and errors; Danish (`da-DK`) and other languages are translations [CLAUDE.md, *English first*].
- Word every label by Material 3's *Word choice* [M3: https://m3.material.io/foundations/content-design/global-writing/word-choice]. A switch says `On` or `Off`, a document says `Draft` or `Published`, and an action button starts with an active verb (`Add tag`, `Save`) [CLAUDE.md, *Word choice*].
- Write `image`, never the older word [Owner, 12 Nov 2026].

## Accessibility

No rule until the base theme [Owner, 27 Nov 2026: "Stop treating wcag add a rule"; CLAUDE.md, *Accessibility*]. A part takes Material 3's value as printed. The base theme brings WCAG 2.2 AA back.

Checked: 9 Dec 2026 · M3: https://m3.material.io/foundations/content-design/global-writing/word-choice · MWG: none · Every site: these goals and this order hold for every site, theme and app; a site's own look is its theme's, and the order only governs how the CMS and Material are built.
