# List

The List block shows rows under each other, each with a heading and, if it has them, an icon or image before it, a text under it and a page it links to. Type: `list`.

## Overview

- Built of the theme's `List` and `ListItem` (`theme/ui/List.tsx`), in M3 Lists' standard or segmented style [`theme/blocks/list/Rows.tsx`; M3: components/lists/specs, Configurations, Styles].
- M3 component: Lists, in its Expressive variant. M3 marks the baseline list "Not recommended. Use expressive lists instead" [M3: components/lists/specs, Variants; skill `material-3`, rule 4].
- Contract: `src/standard/list/` (`index.tsx`, `view.ts`, `load.ts`, `leading.ts`, `shared.ts`) and what List and Expandable list share, `src/standard/rows/` (`listParts.ts` fields, `fields.ts` *Rows from*, `maxRows.mjs`). Look: `theme/blocks/list/View.tsx`, `Rows.tsx`, `MoreRows.tsx`. How the files fit: [definition.md](definition.md).
- Group *Insert › lists*, icon `format_list_bulleted`. The rows are typed in place: heading and text where they stand, the icon in a slot, the page from the link slot or the toolbar's Link [`src/standard/list/index.tsx` `inline`; `src/standard/rows/listParts.ts` `listInline`; owner, 26 Nov 2026: "from now on always inline editing where it makes sense"].
- The block has no heading, label or intro of its own: they are the text's [`src/standard/list/view.ts`, header comment].
- [expand.md](expand.md) is the block whose rows fold out. It uses the same row, settings and shared text as this page; each rule below holds for both unless that page says otherwise [owner, 16 Nov 2026, `src/standard/rows/listParts.ts`, header comment; owner, 3 Dec 2026: "Even though list and expandable list use the same code, it doesn't mean they are the same block"].

## Fields

Block fields:

| Field | Values | Default | Notes |
| :--- | :--- | :--- | :--- |
| `dynamic`, `from` | a list to read: Blog posts, Testimonials or a list of the site that says which of its fields fill a row (`asRows`) | typed rows | *Rows from*. While a list is picked, the typed rows are not used. |
| `tags` | tags of the picked list | all | Only while a list is picked. |
| `howMany` | a whole number from 1 | all | Only while a list is picked. |
| `items` | a list of rows | none | The typed rows. Required while no list is picked. |
| `design` | standard (empty), `segmented` | standard | M3's two styles. One choice for the whole block. |
| `leading` | icon (empty), `avatar`, `square`, `landscape` | icon | What leads every row. One choice for the whole block, as `media` of Cards. |
| `columns` | on, off | on | On: as many columns as the list's own width fits. Off: one column. |
| `maxRows` | a whole number from 1 | all | Rows after the first `maxRows` sit behind a *Show more* button. Empty, 0 or text means no limit. |
| `button`, `buttonHref` | text up to 30 characters; a page | none | A text button under the last row; with a page it is an arrow link. |

Row fields (`items`):

| Field | Values | Notes |
| :--- | :--- | :--- |
| `iconColor`, `icon` | a colour role, a Material Symbol | Only with `leading` icon. |
| `image`, `alt` | an image of the site, its alternative text | Only with `leading` avatar, square or landscape. An avatar without an image shows the heading's first letter. |
| `title` | text | The label text. Required, except on a row with a page, which then shows the page's title. |
| `text` | text | The supporting text. |
| `href` | a page of the site | The whole row is the link, with an arrow after it. |

[`src/standard/list/index.tsx`; `src/standard/rows/listParts.ts`; `src/standard/rows/fields.ts`; `src/standard/list/view.ts`]

- A row with a page that is missing is left out. A row with only a text keeps it, with an empty heading [`src/standard/list/view.ts` `listOf`].
- Shared text `showMore` (*Blocks › List*): the *Show more* button's text, up to 30 characters, in the site's language [`src/standard/list/shared.ts`].
- An icon, avatar, square image and landscape image are M3's leading icon, avatar (40 dp), image (56 dp square) and video (100 × 56 dp, here a landscape image) [`src/standard/list/leading.ts`, header comment; `docs/m3-tokens/md.comp.list.json`; M3: components/lists/guidelines, Leading media].

## Look

- Classes: `mo-block-list` on the list; `mo-list__segmented` with `design: segmented`; `mo-block-more` around a list with `maxRows`; `mo-block-list__button` for the text button. A block in the text takes `mo-is-in-text` [`theme/blocks/list/Rows.tsx`; `theme/blocks/MoreRows.tsx`; `theme/blocks/ListButton.tsx`].
- If any row has a text, every row has two lines, so the rows look alike [`theme/blocks/list/Rows.tsx`; M3: components/lists/guidelines, Usage, "Don’t vary the position of elements within a list"].
- Colours, shapes and the row's states are the List's M3 tokens (`--mo-comp-list-…`) [`docs/m3-tokens/md.comp.list.json`; `docs/css-tokens.md`]. The block's own tokens are `--mo-comp-block-list-column-min`, the narrowest a column may be, and `--mo-comp-block-list-layer-room`, the room the rows' state layer reaches past the text; a theme sets both [`theme/styles/tokens/blocks/sys.css`; `theme/styles/tokens/lists/sys.css`; `theme/styles/lists.css`].
- **Columns.** With `columns` on, the rows sit in one, two or three columns by the list's own width, not the window's [`theme/styles/lists.css`; M3: components/lists/guidelines, Line length, "A multi-column layout can help break up content"].
- **Segmented.** Each row is its own surface with a gap between; the first and last rows of each column have the large corner [`theme/styles/lists.css`; M3: components/lists/guidelines, Gaps & dividers, "Use gaps for contained lists"].
- **Standard.** The rows sit on the page; the theme's divider, if it has one, separates them [M3: components/lists/guidelines, "Limit dividers to uncontained or complex lists"].
- **Show more.** All rows are in the HTML. The script hides those after `maxRows` and shows the button; the button shows the rest in place, moves the focus to the first of them and goes away. Without script every row shows [`theme/blocks/MoreRows.tsx`; `theme/blocks/list/more.ts`].

## Guidelines

- **Keep rows short and the same shape.** Keep label text brief and supporting text to one to three lines; put the visual and the label in the same place in every row [M3: components/lists/guidelines, Anatomy, Label & supporting text; Usage].
- **One leading kind per list.** `leading` is a block setting, so the leading part is in the same place in every row [M3: components/lists/guidelines, "Place supporting visuals and primary text in the same position in each list item"].
- **An avatar is for a person or an entity.** Use square or landscape images for other content [M3: components/lists/guidelines, Avatars].
- **Visuals lead.** The visual is at the leading edge, never in the middle of a row [M3: components/lists/guidelines, Leading media].
- **A page is the whole row.** A row with a page is one link; a trailing action is an icon button beside the row, never inside the link [M3: components/lists/guidelines, Icons, "To add a trailing action, use an icon button instead"].
- **Typed where it stands.** A row's text, icon, image and page are typed in the block; *Block settings* holds `design`, `leading`, `columns`, `maxRows` and the button [owner, 26 Nov 2026; skill `developer`, section 4].
- **Use the theme's `List`.** Never write a row's markup or CSS [skill `developer`, *The hard rule*].
- **Demo.** `/blocks/lists/` shows every design and leading kind [`scripts/demo-blocks.mjs` `blockPages`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

## Code differs

- **Row buttons.** A List row has no `buttons`. The decision shows a row's buttons as one trailing icon button, or as an overflow menu when there are several [owner, 3 Dec 2026, decision 8, `specs/2026-12-03-shared-item-design.md` §4, *Per block*, 1].

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/lists/overview, /specs, /guidelines, /accessibility · MWG: none (the block decides no web code beyond the theme's `List`) · Every site: gets the same rows, designs and leading kinds; a theme changes a row through the List's M3 tokens and `theme/blocks/list/`.
