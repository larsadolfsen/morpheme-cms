---
name: docs
description: Use when a page on morpheme.dev is written or changed - the Markdown in docs/, llms.txt, a component page, a variant example. "docs", "documentation", "morpheme.dev", "llms.txt". Says how the pages are structured and written so that people and AI can both read them.
---

# morpheme.dev

morpheme.dev is where developers, vibe coders and their AI read how to build with Morpheme. Its source is the Markdown in `docs/`. Each file is both the page people read and the file an AI reads, so there is one copy only. It is the only place for product facts: the data model, components, themes and apps.

## Files

The site has the same sections as m3.material.io, each a folder in `docs/`:

| Folder | Contents |
| :--- | :--- |
| `get-started/` | a first site in minutes, for vibe coders and their AI |
| `data/` | how content is stored: an overview and one page per thing, like IDs, blocks, status, globals, and roles, with schema.org's names |
| `develop/` | blocks, themes, media, the CLI and the site's Worker |
| `gateway/` | the gateway: an overview, one page per contract, calls and events that come to an app, and how to write a provider |
| `foundations/` | design tokens, accessibility, content design, layout and interaction |
| `styles/` | color, elevation, icons, motion, shape, spacing and typography, with every token |
| `components/` | one folder per component |
| `apps/` | how to make an app: an overview and one page per thing an app adds or declares, and one page per app of Morpheme's, in `preinstalled/` when every new site has it: what it adds, and what another app needs to replace it |
| `blog/` | release notes: one post per released version, `blog/<version>.md` |

- `docs/llms.txt` is the index: one line per file, with a link and a one-sentence summary, in the [llms.txt](https://llmstxt.org) format. An AI reads the index and then only the file it needs.
- One topic per file, for example `docs/data/automations.md` and `docs/develop/themes.md`.
- morpheme.dev is a developer guide, not a design guide. Material 3 already says how a component looks and when to use it: link to it, never copy it. Material 3 links go last in Read more.
- A component has a folder, `docs/components/<name>/`, with four tabs, like a component on m3.material.io, and one page per variant. Each tab is a file, so an AI reads only the tab it needs:

| File | Contents |
| :--- | :--- |
| `overview.md` | Overview tab, answering "What is it, and when do I use it?": a one-line definition, takeaways, its variants, when to use it instead of its neighbours (for a card: a list, a table, or a carousel), its anatomy as a table of parts and the field each reads, and one copyable example |
| `data.md` | Data tab, answering "What does it take?": every stored name with its type and whether it's required, the fields it reads, and one complete JSON example |
| `code.md` | Code tab, answering "How do I render, theme, and extend it?": its class and token names, its markup, numbered steps to use it in an app and in a theme, and a worked example of a new block built on it |
| `accessibility.md` | Accessibility tab, answering "What does it guarantee?": the roles, tab stops, and keys its markup gives, and what anyone extending it must keep, with an example |
| `<variant>.md` | one variant: how it looks and when to use it, its `componentType` value, its full markup, and the tokens a theme fills. No stored JSON: every variant stores the same data, which the Data tab shows once. Named after Material 3's variant (`segmented.md` for "Segmented list") |

- A blog post is made from that version's section of `CHANGELOG.md`, never written separately (skill `release`).
- The styles have a folder, `docs/styles/`, with the same pages as m3.material.io's Styles: `color.md`, `elevation.md`, `icons.md`, `motion.md`, `shape.md`, `spacing.md` and `typography.md`. Each lists every `--mo-` token of that style with its Material 3 role and its value in the base theme. These pages are generated from the theme's token files (`scripts/gen-styles-pages.mjs`), never written by hand, so they can't drift from the code. `icons.md` is the exception: Material 3 has no icon tokens, so it's written by hand.
- `docs/` holds only morpheme.dev pages. Data that checks or scripts read lives next to that code.
- `docs/` ships inside the npm package (`files` in `package.json`), so an AI finds the docs for the installed version in `node_modules/@morphemecms/cms/docs/`.

## Write

- Follow the owner's decisions on [.claude/decisions.md](../../decisions.md). They replace any rule in this skill that they contradict.
- Write for developers, vibe coders and their AI. Never write to or about the owner: no "the owner approved", no approval dates, no questions addressed to anyone.
- Start every page with an H1, a one-line summary (the same line as in `llms.txt`), and a working example. A component's four tabs share its name as their H1, and its Data and Code tabs hold its examples.
- Start each tab's Read more with links to the other three tabs.
- One subject per tab. A topic with its own page, like contrast or color, is a link, never a copy.
- Write definitions first, then numbered steps and code. Each tab ends with an example a reader can copy.
- Keep the reference tables and the JSON examples. The JSON is a document as the gateway's storage contract stores it, so it's what developers and AI save and read.

## Voice

Write in the voice and tone of [m3.material.io](https://m3.material.io). Read a few of its real pages before you write (skill `material-3` says how). For grammar, code formatting and links, follow the [Google developer documentation style guide](https://developers.google.com/style).

- Title a component page in the singular when you add one of it, like "Card" or "Button", and in the plural when you always get more than one, like "Tabs" or "Steps".
- Write the summary under the H1 as one plain line without a period, like "Cards show each entry of a list as a card, with its media, text, and actions".
- Open an overview with three to five short takeaways, without periods, like "Three variants: elevated, filled, outlined".
- Start with what the reader can do, not with how it works inside
- Explain a technical word, like "contract" or "provider", in one short sentence the first time a page uses it
- Speak to the reader as "you", in the present tense, and say why in a few words: "Each reads the same data, so the variant you choose depends on style alone."
- Prefer labelled lists to long paragraphs: "- **Link:** a card with a `url` is an `a` element".
- Leave the period off steps, takeaways and short list items. Full sentences in paragraphs keep their periods.
- Use sentence case and full words: "for example", never "e.g.".
- Never copy Material 3's text, not even one sentence: Google holds its copyright. Write every summary, takeaway, and explanation in your own words, and link to Material 3 in Read more for its usage advice and its Do and Don't pairs.

## Page content

- Describe Morpheme in its own words, and state each fact plainly. Don't cite sources in the text ("the Specs tab says…", "Source: …"). End the page with a `## Read more` section that links the pages it builds on, each with what the reader finds there. A value Morpheme chose itself is marked "Morpheme's choice".
- Describe Morpheme as it should be, never the code as it is today. Back each statement with a decision recorded in the repo, and never invent a feature, a field or a class name.
- Write for every site and every theme: never write "the theme draws" or "the theme chooses". Examples use made-up, neutral content and names, never a real person or site.
- A variant file has a complete example of its own: the HTML it renders and the tokens a theme overrides. Never show one variant's code on another variant's page.
- Describe how the CMS works or should work, never one site's content.
- A feature can be shown as a recording: a short, muted, looping video with a pause button, never an animated GIF. Every step it shows is in the text too, because an AI reads the text, not the video.
- When you add, move or remove a file, update `docs/llms.txt` in the same commit.
- Check every page against the live m3.material.io tabs. Where Morpheme works differently, which needs the owner's yes, describe how it works in the page's own sections, with the reason in a few words, and never call it a deviation. A page can link to [Material 3](../../../docs/foundations/material-3.md) for more.
- Morpheme follows Material 3 only. Never compare a component with Material 2.
- End every page with `## What's missing`, what the page doesn't specify yet, and `## Open questions`, what isn't decided yet, each written as a plain question. Write `None.` under a heading with nothing in it.
