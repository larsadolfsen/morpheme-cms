---
name: docs
description: Use when a page on morpheme.dev is written or changed - the Markdown in docs/, llms.txt, a component page, a variant example. "docs", "documentation", "morpheme.dev", "llms.txt". Says how the pages are structured and written so that people and AI can both read them.
---

# morpheme.dev

morpheme.dev is where developers, vibe coders and their AI read how to build with Morpheme. Its source is the Markdown in `docs/`. Each file is both the page people read and the file an AI reads, so there is one copy only. It is the only place for product facts: the data model, components, themes and apps.

## Files

- `docs/llms.txt` is the index: one line per file, with a link and a one-sentence summary, in the [llms.txt](https://llmstxt.org) format. An AI reads the index and then only the file it needs.
- One topic per file, for example `docs/data.md` and `docs/themes.md`.
- A component has a folder, `docs/components/<name>/`, with the same tabs as m3.material.io plus code:

| File | Contents |
| :--- | :--- |
| `overview.md` | what it is, when to use it, its views and variants |
| `specs.md` | anatomy, states, tokens, the schema.org fields it reads, and its deviations from Material 3 |
| `guidelines.md` | do and don't, for writers and theme makers |
| `accessibility.md` | what the base theme guarantees and what a theme must keep |
| `<variant>.md` | the Code tab: one file per variant, named after Material 3's variant (`segmented.md` for "Segmented list") |

- `docs/` ships inside the npm package (`files` in `package.json`), so an AI finds the docs for the installed version in `node_modules/@morphemecms/cms/docs/`.

## Write

- Follow the [Google developer documentation style guide](https://developers.google.com/style).
- Start every page with an H1, a one-sentence summary (the same sentence as in `llms.txt`), and a working example.
- A variant file has a complete example of its own: the stored JSON, the HTML it renders, and the tokens a theme overrides. Never show one variant's code on another variant's page.
- Describe how the CMS works or should work, never one site's content.
- When you add, move or remove a file, update `docs/llms.txt` in the same commit.
