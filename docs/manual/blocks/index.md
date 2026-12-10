# Blocks

The blocks every site has without an app: what each one is, what it stores, how it looks and the rules for building it.

Start with [definition.md](definition.md): it says what a block is and what a theme and an app may do with one. The pages below name each block by its type, the name of its folder in `src/standard/`. The standard blocks are `buttons`, `cards`, `carousel`, `cookies`, `expand`, `imagegrid`, `list`, `notice`, `posts`, `pricecards`, `steps`, `table`, `testimonials` and `video` [CLAUDE.md, *The standard blocks*].

## Pages

| Page | What it holds |
| :--- | :--- |
| [definition.md](definition.md) | What a block is: the contract, the view, the keys of `defineBlock`, classes and tokens, what a theme may change and what an app brings. |
| [buttons.md](buttons.md) | Buttons in a row, each to a page or a target of the site; four kinds. |
| [cards.md](cards.md) | Cards with media, text and one link or buttons; outlined, filled or elevated. |
| [carousel.md](carousel.md) | Items that scroll sideways in M3's four layouts, with *Show all*. |
| [cookies.md](cookies.md) | A table of the cookies a site sets, by category. |
| [expand.md](expand.md) | The expandable list: rows that fold out. |
| [imagegrid.md](imagegrid.md) | Images from Files in a filterable grid of cards. |
| [list.md](list.md) | The list of rows. |
| `notice.md` | A notice in the text (a later page). |
| `posts.md` | A list of posts (a later page). |
| `pricecards.md` | Price cards (a later page). |
| `steps.md` | Numbered steps (a later page). |
| `table.md` | A table (a later page). |
| `testimonials.md` | Testimonials (a later page). |
| `video.md` | A video (a later page). |

## Rules for every page of this section

- A block page has the sections *Overview*, *Fields*, *Look*, *Guidelines* and *Accessibility*.
- Pages use today's block names.
- The demo shows every block's examples on `/blocks/<page>/` (`scripts/demo-blocks.mjs`).

Checked: 10 Dec 2026 · M3: none (the page decides no look) · MWG: none · Every site: gets the same blocks; a theme changes their look and an app adds blocks of its own.
