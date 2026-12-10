# Expandable list

The Expandable list block shows rows that fold out: a heading you open to read a text and, where the row has them, a button. It is a block of its own, not a look of the List. Type: `expand`.

## Overview

- Built of the theme's `List` and `ListItem` with `expand` (`theme/ui/List.tsx`): one native `<details>` with a `<summary>` per row [`theme/blocks/expand/Accordion.tsx`, header comment].
- M3 component: Lists, in its Expressive variant, with the *Expand and collapse* interaction; M3 has its own token set for it [M3: components/lists/specs, Configurations, Interactions; components/lists/guidelines, List interactions, Expand & collapse].
- Contract: `src/standard/expand/` (`index.tsx`, `view.ts`, `load.ts`); it takes its row, *Rows from*, `design`, `leading`, `columns`, `maxRows` and the button from `src/standard/rows/` and `src/standard/list/`. Look: `theme/blocks/expand/View.tsx`, `Accordion.tsx`, `script.ts`. How the files fit: [definition.md](definition.md).
- Group *Insert › lists*, icon `expand`. Typed in place as the List is; *Block settings* keeps `only`, the rows' settings and the button [`src/standard/expand/index.tsx` `inline`; owner, 26 Nov 2026: "from now on always inline editing where it makes sense"].
- It shares the row, the settings and the shared text with [list.md](list.md) and differs from it in what a row shows and in its look [`src/standard/rows/listParts.ts`, header comment; owner, 3 Dec 2026: "Even though list and expandable list use the same code, it doesn't mean they are the same block"].

## Fields

The fields of [list.md](list.md) apply: *Rows from* (`dynamic`, `from`, `tags`, `howMany`), `items`, `design`, `leading`, `columns`, `maxRows`, `button`, `buttonHref`. The block adds:

| Field | Values | Default | Notes |
| :--- | :--- | :--- | :--- |
| `only` | on, off | on | On: opening a row closes the one that was open. Off: any number of rows can be open. |

A row (`items`) has the List row's fields with these differences [`src/standard/rows/listParts.ts` `listRowFields`; `src/standard/expand/view.ts`]:

| Field | Values | Notes |
| :--- | :--- | :--- |
| `title` | text | The heading. Required. A row never takes its heading from a page. |
| `text` | Markdown | What folds out: bold, italic, links and lists. A blank line starts a new paragraph. Optional. |
| `buttons` | at most one: a label (up to 30 characters) and a page | A text button at the bottom of the open row. |

- A row's `buttons` are typed on the open row itself, not in a sheet [`src/standard/rows/listParts.ts` `listInline`, `onItem`].
- In the editor a row with a page and no text of its own says it shows the beginning of the page's text [`src/standard/expand/view.ts` `viewOf`].

## Look

- Classes: `mo-block-accordion` on the list, with `mo-block-accordion__segmented` for `design: segmented`; `mo-block-accordion__answer` on the text; `mo-block-accordion__row-links` on the buttons; `mo-block-accordion__lead` on a row's icon; `mo-block-more` around a list with `maxRows` [`theme/blocks/expand/Accordion.tsx`; `docs/class-names.md`].
- Colours, shapes and states are the List's M3 tokens, with its expand set (`--mo-comp-list-expand-…`). In the segmented design the first and last rows of each column have the expand set's container shape, which is the large corner [`theme/styles/lists.css`; M3: components/lists/specs, Tokens & specs, expand set].
- With `columns` on, the rows sit in one, two or three columns by the list's own width; off, in one [`theme/styles/lists.css`].
- **Opening.** The text fades in and rises a little. Where the browser can animate `::details-content` the height glides in CSS, otherwise `script.ts` does it. With reduced motion there is no animation [`theme/blocks/expand/script.ts`; `motionTiming` in `lib/motion.ts`; MWG: accordion, "Slide up/down animation"].
- **Show more.** As in the List: rows after `maxRows` sit behind a button [`theme/blocks/MoreRows.tsx`].

## Guidelines

- **Use `<details>` and `<summary>`.** A row is a native disclosure; no custom button, no arrow-key handling, no roving `tabindex` [MWG: accordion, "Accessibility notes"].
- **One open at a time is the `name` of the `<details>`.** Rows of one block share a `name`; `only` off removes it. Another block on the page has its own [MWG: accordion, "Exclusive accordions"; `theme/blocks/expand/Accordion.tsx`].
- **No heading inside `<summary>`.** Some screen readers drop it [MWG: accordion, Warning].
- **Closed text stays in the HTML.** Search engines index it and the browser's find-in-page opens the row it finds [MWG: search-hidden-content; `theme/blocks/expand/Accordion.tsx`, header comment].
- **No JavaScript to open a row.** The script only animates [`theme/blocks/expand/script.ts`].
- **Keep a row's heading short and its text about one subject.** Label text is brief; supporting text is one to three lines before a row opens it [M3: components/lists/guidelines, Anatomy, Label & supporting text].
- **Use the theme's `List`.** Never write a row's markup or CSS [skill `developer`, *The hard rule*].
- **Demo.** `/blocks/lists/` shows every design and the `only` choice [`scripts/demo-blocks.mjs` `blockPages`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

## Code differs

- **A row's page.** The code stores and draws a row's `href` as a *Read more* text button in the open row, and keeps it in the data when the row is edited. The row has no link where it is typed [`src/standard/rows/listParts.ts` `listInline`, `kept: ['href']`; `src/standard/expand/view.ts`]. The page leaves the row's link out; see *Open*.

## Open

- **A row's page link.** The owner said a row has "No link on them. Just buttons." [owner, 26 Nov 2026]. Later the owner answered "1 yes" to "the page link and the buttons are in the part that folds out" [owner, 3 Dec 2026, decision 9, `specs/2026-12-03-shared-item-design.md`]. Which holds is not clear. The page names no link.
- **The `faq` choice.** The block has `faq` (*Mark as FAQ*): the rows also go into the page's structured data as an FAQPage. A decision moves it to a standard block `faq` and takes it from this block [owner, 4 Dec 2026, B2: "Yes, now in 0.19.13", `specs/2026-12-05-1-0-contract-settlement-design.md` §2.1, on `origin/feature/0.19.10`]. `CLAUDE.md`'s list of standard blocks has no `faq` yet. The page leaves the field out.

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/lists/overview, /specs, /guidelines, /accessibility · MWG: accordion, search-hidden-content · Every site: gets the same rows, `only` choice and native disclosure; a theme changes a row through the List's M3 tokens, including its expand set, and `theme/blocks/expand/`.
