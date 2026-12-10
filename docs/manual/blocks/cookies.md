# Cookies

The Cookies block shows the site's cookies as a table, for the cookie policy. It has no fields: the cookies are the list the block brings. Type: `cookies`.

## Overview

- Built of the theme's outlined `Card` that holds a `<table>`; drawn like the Table block (`mo-block-table__grid`) [`theme/blocks/cookies/View.tsx`, header comment].
- M3 prints no table component, so the table has no M3 part to follow; the look is the Table block's [M3: components (the component list has no table)].
- Contract: `src/standard/cookies/` (`index.tsx`, `list.ts`, `view.ts`, `load.ts`, `shared.ts`); look: `theme/blocks/cookies/View.tsx`. How the files fit: [definition.md](definition.md).
- Group *Insert › content*, icon `cookie`. The block works on every site without an app [`src/standard/cookies/index.tsx`, header comment].

## Fields

The block has no fields (`fields: []`). *Edit* opens the list `Cookies` (`config.lists.cookies`) [`src/standard/cookies/index.tsx` `edit`].

The list `Cookies` is a folder of files in the site's data (`config.cookieList`), under *Lists* on every site. One file is one cookie [`src/standard/cookies/list.ts`]:

| Field | Values | Notes |
| :--- | :--- | :--- |
| `provider` | text | Who sets it. Required. |
| `name` | text | The cookie's name; `*` stands for the rest of it. Required. |
| `purpose` | text | What it is for. |
| `lasts` | text | How long it lasts. |
| `category` | `necessary`, `preferences`, `statistics`, `marketing`, `targeting` | Required; new cookies start as `marketing`. |

- The categories are in `lib/cookieCategories.mjs`, in this order: the necessary ones are set without asking; the visitor says yes or no to each of the others in the cookie banner [`lib/cookieCategories.mjs`, header comment].
- An app's cookies come and go with the app, and an app may add the cookies it finds to the list; a cookie an app added is marked until the owner saves it [`src/standard/cookies/list.ts`, `fresh`].
- Shared texts (*Blocks › Cookies*): the five column headings and the five category names, in the site's language [`src/standard/cookies/shared.ts`].

## Look

- The table has the columns provider, name, purpose, lasts and category. The name is the row header (`<th scope="row">`) and is set in `<code>` [`theme/blocks/cookies/View.tsx`].
- Rows are sorted by category (the order above), then provider, then name. A cookie without a name is left out [`src/standard/cookies/view.ts` `rowsOf`].
- The table sits in an outlined Card that scrolls sideways when the window is narrow. The Card is a `region` with the block's name and `tabindex="0"`, so the keyboard reaches the scroll [`theme/blocks/cookies/View.tsx`; MWG: responsive-table].
- The Card takes the Table block's class `mo-block-table__grid` through `useInText('mo-block-table', 'mo-block-table__grid')`; the block has no class or token of its own [`theme/blocks/cookies/View.tsx`].

## Guidelines

- **Keep the cookies in the list.** The block takes every cookie from the list `Cookies` and has no cookie of its own [`src/standard/cookies/index.tsx`, header comment; `src/standard/cookies/load.ts`].
- **Give every cookie a purpose.** A cookie an app added without a `purpose` stays marked in the list until the owner writes one [`src/standard/cookies/list.ts`, `fresh`].
- **Use semantic table markup.** Column headers in `<thead>` with `scope="col"`, one row header per row [MWG: responsive-table, "Semantic Foundation"].
- **A block never writes its own table.** A theme draws the same view with the Table block's classes [`theme/blocks/cookies/View.tsx`].
- **Demo.** `/blocks/tables/` shows the block with the Table block [`scripts/demo-blocks.mjs` `blockPages`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*). The scroll region's name and `tabindex` stay as built.

Checked: 10 Dec 2026 · M3: https://m3.material.io/components (no table component) · MWG: responsive-table · Every site: gets the same list, categories and table; a theme changes the table through the Table block's tokens and `theme/blocks/cookies/View.tsx`, and an app adds cookies to the list.
