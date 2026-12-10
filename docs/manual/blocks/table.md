# Table

The Table block shows data in rows and columns. Each cell is one line of text, and the first row is the header. Type: `table`.

## Overview

- Built of the theme's outlined `Card` that holds a `<table>` and scrolls sideways when the table is wider than the box [`theme/blocks/table/View.tsx`, header comment; M3: components/cards/overview, "Three variants: elevated, filled, outlined"].
- M3 prints no table component. The table takes its structure and sizes from Material 2's Data tables and its look from Material 3's tokens (priority 3 of CLAUDE.md's order of priority: Material 2 with Material 3 styling) [M2: components/data-tables, Usage, Anatomy; CLAUDE.md, *The order of priority*; owner, 13 Nov 2026, `specs/2026-11-13-material-3-conformance-audit.md` item 4: "A data table keeps Material 2's structure and behaviour … and takes its look from M3 tokens"].
- Contract: `src/standard/table/` (`index.tsx`, `view.ts`, `load.ts`, `rows.mjs`); look: `theme/blocks/table/View.tsx` and `theme/styles/blocks/person-facts.css`. How the files fit: [definition.md](definition.md).
- Group *Insert › content*, icon `table`. The cells are typed in place; the sheet holds only what is not text, the header and the stripes [`src/standard/table/index.tsx`, header comment; owner, 26 Nov 2026: "from now on always inline editing where it makes sense"].
- [cookies.md](cookies.md) is drawn like this block and has its own contract.

## Fields

| Field | Values | Default | Notes |
| :--- | :--- | :--- | :--- |
| `rows` | a list of rows, each a list of texts | one empty cell | Kept as a rectangle: every row is as long as the longest, with at least one row and one column. |
| `header` | on, off | on | On: the first row is the header (`th`, `scope="col"`). |
| `striped` | on, off | off | Every second body row has a background. |
| `columns` | one entry per column, `{ align }` | automatic | `align` is `left`, `center` or `right`. |

[`src/standard/table/index.tsx`; `src/standard/table/view.ts`; `src/standard/table/rows.mjs`]

- A cell is one line of text: a line break in it becomes a space [`src/standard/table/rows.mjs` `cell`; `lib/one-line.mjs`].
- **Alignment.** A column takes the writer's choice. Without one, it is right-aligned when every cell under the header is a number (digits with a sign, separators, a percent or a short currency or unit: `7`, `-3`, `1,200.50`, `3,5 %`, `12 kr`) and left-aligned otherwise [`src/standard/table/rows.mjs` `alignOf`, `isNumber`; M2: components/data-tables/web, `mdc-data-table__cell--numeric`].
- The bar's menu adds a row above or below, adds a column before or after, deletes the row or the column and sets a column's alignment (left, centre, right, automatic). A paste of a spreadsheet's lines into an empty table makes its rows [`src/standard/table/index.tsx` `inline.grid`; `src/InlineTable.tsx`; `src/inlineRows.mjs` `gridFromPaste`].
- The block takes no heading or label of its own; the name for a screen reader is the shared text `blocks.table.label` in the site's language [`src/standard/table/view.ts`].

## Look

- Classes: `mo-block-table` and `mo-block-table__grid` on the card, `mo-block-table__left`, `__center` and `__right` on each `th` and `td`. `data-striped` marks a striped table [`theme/blocks/table/View.tsx`; `theme/styles/blocks/person-facts.css`; `docs/class-names.md`].
- **Sizes.** A body row is 52 dp, the header row 56 dp, and a cell has 16 dp at each side. The theme's density token moves both rows by `--mo-sys-density-step` a step [M2: components/data-tables, Anatomy, "The baseline row height is 52dp, and the column header row height is 56dp", "16dp padding on the left and right side of each header name"; `theme/styles/blocks/person-facts.css`].
- **Type.** Header text is a medium weight [M2: components/data-tables, Anatomy, "Column header text uses a medium weight font"]. The theme sets the header in the Label large scale and the body in Body medium [`theme/styles/blocks/person-facts.css`].
- **Colours.** The header sits on the block's tint, a line (the divider's colour) under each row, and a striped row on `--mo-comp-block-stripe`. A row shows a hover state layer on a pointer device; a striped row keeps its stripe under it [M2: components/data-tables, Behavior, "When a user hovers over a row, that row displays a background color"; `theme/styles/blocks/person-facts.css`].
- **Scroll box.** The card is a region the keyboard can reach and a screen reader can name. A table with many columns scrolls sideways; a cell is at least 6 rem wide, so no column is crushed [`theme/blocks/table/View.tsx`; MWG: responsive-table].
- A theme changes the look through the block's tokens and `theme/blocks/table/View.tsx` and keeps the markup (`th` in the header, `td` in the body) [skill `theme`].

## Guidelines

- **Use a table for data that has columns.** Each row holds the data of one entity, and the column header names the kind of content in the column [M2: components/data-tables, Anatomy, "Column header names describe the type of content displayed in each column. Each row contains data related to a single entity"].
- **Numbers sit on the right, text on the left** [M2: components/data-tables/web, numeric cells].
- **Typed where it stands.** A cell is typed in the table; *Block settings* holds `header` and `striped` [owner, 26 Nov 2026; skill `developer`, section 4].
- **Use the theme's `Card`.** Never write the box's markup or CSS [skill `developer`, *The hard rule*].
- **Demo.** `/blocks/tables/` shows the Table and the Cookies list [`scripts/demo-blocks.mjs` `blockPages`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*). The scroll region's name and `tabindex` stay as built [MWG: responsive-table].

## Code differs

- **The item is a row of columns.** The decision stores a table's rows as the shared item: the block's `columns` names each column `{ part, label, align }` (`part`: `media`, `headline`, `subhead`, `supportingText`, `trailingText`, `unit`, `cell:<n>`, `buttons`), the header row's text is each column's `label`, the buttons take the last column, the page link sits on the headline cell, the leading icon shows in the media column, and a subhead, a price and a unit get columns of their own. The code stores `rows` as lists of texts and `columns` as `{ align }` only [owner, 3 Dec 2026, decisions 6, 7 and 8, `specs/2026-12-03-shared-item-design.md` §4, item 6].
- **The block's name.** The decision calls it *Data table*; the code calls it *Table* [same spec, decision 3; `src/i18n/en-US/blocks.ts`]. The page uses today's name.
- **The look's `var()` fallbacks.** `person-facts.css` writes `var(--mo-comp-block-radius)` as the fallback of the card's corner, `1px` and `--mo-comp-block-line` as the fallback of the divider, and `color-mix(…)` as the fallback of the hover layer. The decision has no fallback in `var(--mo-…)` [CLAUDE.md, *No backwards compatibility, no fallback*].

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/cards/overview, /specs, /guidelines, /accessibility (the card); M2: https://m2.material.io/components/data-tables, /web (M3 has no table component) · MWG: responsive-table · Every site: gets the same rows, header, stripes and alignment; a theme changes the look through `theme/blocks/table/View.tsx` and the block's tokens, and an app brings no table of its own.
