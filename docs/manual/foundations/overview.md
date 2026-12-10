# Overview

The principles every page of this manual rests on. Read this page first.

## Who the CMS is for

- **Order of priority:** first the people who use it (site owners and writers), then vibe coders (people who build with AI and are not developers) and the AI they use, then income. Every choice is weighed in this order. [Owner, 27 Nov 2026: "First user > developers/llms > income"; "Vibe coders are not developers! This means it must be simple for them"]
- **What it is:** a blazingly fast and user-friendly CMS built for modern coding. [Owner, 19 Nov 2026]
- **Every site:** the CMS is built for thousands of sites. A rule holds for every site, theme, menu, layout, app and piece of content. A value that was measured on the demo decides nothing. A rule names what a theme or an app must provide and what it may change. [Owner, 9 Dec 2026: the manual is for every site, never one]

## What decides how it looks, and how it is built

1. **Material 3 decides how things look, behave and are named.** Read the real pages on m3.material.io, never memory. Where a component has an Expressive variant, the CMS uses it. [CLAUDE.md, *The order of priority*; owner, 15 Nov 2026]
2. **Chrome's Modern Web Guidance decides how code is built:** markup, native browser features, performance and security. It fills what Material 3 does not print and has no rank of its own. Where it clashes with Material 3, Material 3 wins and the PM is told what was given up. [Owner, 15 Nov 2026: "We follow the best practices in modern web from Google"; CLAUDE.md]
3. **Order when two sources disagree** (until the base theme): Material 3 Expressive, Material 3, Material 2 with Material 3 styling, self-made. A self-made solution is the owner's decision, asked once with evidence and a recommendation. [Owner, 2 Dec 2026: "We have md3 as priority 1 until we create the base theme"]
4. **A deviation from Material 3** is recorded in `docs/material-deviations.md` in the same pull request. A deviation not listed there is a bug. [Skill `material-3`]

## One way of doing each thing

- **No backwards compatibility, no fallback.** A change replaces the old way everywhere in the same pull request. There is no alias or second name for a component, prop, export, class, token, id or keyword; no `var(--mo-…, <fallback>)`; no migration, rename map or reader for an older form of content, settings or code. The demo, the starter and the owner's themes and apps are changed in their own repositories. [Owner, 3 Dec 2026: "We have no live sites running on the cms", "no fall back in code eg aliases", "we are trying to build a solid foundation with clean code"]
- **One theme for the site and the editor.** The editor has no font or style system of its own. It reads the theme's tokens, surfaces and fonts. [Owner, CLAUDE.md, *One theme for the site and the editor*]
- **Material 3 everywhere in the editor,** the page and post editor included. An older decision that differs from what Material 3 prints does not carry over. [Owner, 26 Nov 2026: "Everything in the editor should follow md3"; 21 Nov 2026]
- **Fonts are self-hosted.** Every font a site shows is served from the site's own address. [Owner, 9 Dec 2026: "Fonts should always be self-hosted"]
- **Icons are Material Symbols.** Code draws them by Material name through the shared `Icon`. [Owner, 14 and 22 Nov 2026]
- **Words are English first.** English (`en-US`) is the source of every text; Danish and other languages translate it. See [content-design](content-design.md). [CLAUDE.md, *English first*]

## What is not a rule yet

- **WCAG 2.2** is no rule for the site, the theme or the editor until the base theme. See [accessibility](accessibility.md). [Owner, 27 Nov 2026: "We agreed upon ignoring wcag until base theme!"]

Checked: 9 Dec 2026 · M3: https://m3.material.io/foundations/overview/principles · MWG: `css`, `visually-stable-font-fallbacks` · Every site: every site gets the same Material 3 rules, token names and no-fallback code; a theme changes values, never the rules.
