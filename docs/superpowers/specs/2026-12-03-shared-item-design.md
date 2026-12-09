# One item for lists, cards, carousels, tables and image grids (0.19.12)

**Status:** approved by the owner, 3 Dec 2026 ("I approve"), after its review (skill `architect`, section 6). Not planned yet (owner, 3 Dec
2026: "recover and we plan it later"). Before planning, its migration (section 6 and every part that names it) comes out under `CLAUDE.md`,
*No backwards compatibility, no fallback*, and the changes are reviewed and approved again. Written by the Architect, 3 Dec
2026, against `feature/0.19.9`; every `path:line` below is on that ref and was checked on `feature/0.19.10` by the review. Review:
`docs/superpowers/reviews/2026-12-03-shared-item-design.md`. Revision 2 (3 Dec 2026, owner's decisions 10 to 14): Testimonials and
Blog posts change looks (section 13, batch (f)), the block's definition takes WordPress's names with `transforms`, `supports` and
`styles`, plus our own `parts` (section 12, batch (n)), and the roadmap and `CLAUDE.md` text (section 14). Sections 5.1, 6.4, 7.6, 9, 10 (tests 22 to 29) and
15 changed with them.

**Correction before planning** (Architect, 9 Dec 2026, the 0.19.x audit; guide `lazy-load-video-and-audio`, guide `performance`):
section 4, item 7's video tile (`preload="metadata"`, no poster, no size) is replaced. The tile's `<video>` has `loading="lazy"` with
`preload="none"`, integer `width` and `height` from Files ("MANDATORY: Always set explicit `width` and `height` attributes on `<video>`
elements") and a `poster` ("DO provide a `poster` image fallback"); Files makes the poster, an image of the video's first frame, at
upload, so every video in Files has one. Part of the re-review this spec already needs before planning.

**Goal** (owner, 3 Dec 2026: "1 yes"): Lists, cards, carousels, tables and image grids save their items one way, so a writer can change
one into another without losing anything.

**Version** (owner, 3 Dec 2026: "0.19.12"): a version of its own after 0.19.11 (Venus, the store apps and *Sara* with 0.19.10's names),
so Sara's site is not held back by this feature. Built with 0.19.10's token and class names from the start.

## 1. The owner's decisions

All of 3 Dec 2026, in the owner's words, in the order given.

1. **Storage:** one shared item, saved as JSON inside the page, with a "Change to" action in the block's ⋮ menu ("B").
2. **Material 3:** "We need to comply with md3. Both names, Looks and interactivity."
3. **The blocks:** List, Expandable list, Cards, Price cards, Carousel, Data table and Image grid. Steps stays out of the shared item
   ("2 no") but stays in Change to as it works today ("1 yes"). Expandable list stays a block of its own: "Even though list and expandable
   list use the same code, it doesn't mean they are the same block."
4. **Image grid:** "if we add 4 it should include all media": each entry is an image or a video.
5. **Avatar:** "Avatar can be media on cards"; "Avatar should be placed in the media spot"; "An avatar can both be shown as a circle
   avatar, but also a full image eg on a card"; thumbnail or full image is a block setting ("1 yes"); a letter avatar at full size: "Yes,
   letter large on its colour, also in Image grid".
6. **Subhead:** "Subhead gets col in table"; "Yes, subhead becomes overline in lists."
7. **Price and unit:** "Data table should also show price/unit"; "Unit and number should be split" (two columns).
8. **Agreed proposals** ("yes all except Unit …"): a typed headline replaces an Image grid image's caption from Files; a list row's
   buttons show as one trailing icon button, or a menu when there are several; in a Data table the buttons get the last column and the
   page link sits on the headline cell; the leading icon shows in the media spot of the Data table and Image grid.
9. **Expandable list's row** ("1 yes"): the page link and the buttons are in the part that folds out; the trailing spot holds the
   expand icon.
10. **Testimonials and dynamic blocks:** "Testimonials I think should be included"; "Testimonials is a dynamic block, which means that
    dynamic blocks also should be able to change looks"; in this version: "Yes, in 0.19.12".
11. **The block says what it offers:** "I think the block should define what it ofgers"; the data key, not the menu ("Not in the menu,
    in the data"); the menu keeps "Change type".
12. **Names:** "We need to follow one of the most used conventions, even if it means changing things. The focus is supporting llms";
    "Agree" to: WordPress's block API names the block's settings in the data, Material 3 names everything a person sees, and where they
    clash Material 3 wins; the renames come "before 0.20 Safe updates".
13. **Price cards and Testimonials become apps** in 0.32 ("Yes, in 0.32"); not built here (section 14).

## 2. What Material prints (read 3 Dec 2026 with Playwright)

- **Cards**, Guidelines (m3.material.io/components/cards/guidelines): "Cards can contain a headline, subhead, supporting text, media, and
  actions"; "Cards can include thumbnails for an avatar or logo"; actions: "Cards can be one large touch target", "Cards can include
  buttons for actions such as Learn more or Add to cart", "There can be a link in the supporting text on a card". Accessibility: "A card
  can be a non-actionable container that holds actions like buttons and links, or it can be directly actionable without any buttons or
  links … An action shouldn't be placed on an actionable surface."
- **Lists**, Specs (m3.material.io/components/lists/specs), Anatomy: "Container and label text are required. All other elements are
  optional: Container, Overline, Label text, Trailing text, Supporting text, Trailing icon, Divider, Leading avatar, Leading icon, Leading
  media - image or video". Guidelines: "List items can include images in circular or expressive shapes to represent a person or entity.
  Use square or rectangular images for other content, such as products or videos"; "Trailing text can provide additional
  meta-information about a list item, such as a price, count, or other details"; "Place supplementary actions, like a bookmark or menu,
  in the trailing position"; "A trailing icon is often used to communicate status or indicate an action, like Show more"; "List items
  containing other list items can expand and collapse in a folder-like manner". No tab prints a subheader.
- **Lists tokens** (`docs/m3-tokens/md.comp.list.json`): `leading-avatar.color` primary-container, `leading-avatar-label.color`
  on-primary-container, `leading-avatar.shape` corner full, `leading-avatar.size` 40dp.
- **Carousel**, Guidelines (m3.material.io/components/carousel/guidelines): "Carousel items emphasize visuals, but can also contain
  brief text that adapts to the item size."
- **Menus**, Guidelines (m3.material.io/components/menus/guidelines): "Use a menu to show a temporary set of actions"; "On web, menus can
  open submenus"; "Submenus should open next to the parent menu item without overlapping it"; "When a menu item can only be used under
  specific conditions, it should appear disabled rather than be removed"; compact windows: "Consider adapting menus into bottom sheets".
- **Data tables** (Material 2, m2.material.io/components/data-tables; M3 has none, priority 3 of `CLAUDE.md`): "Each row contains data
  related to a single entity"; tables can contain "Interactive components (such as chips, buttons, or menus)"; "Inline menus … are
  embedded directly in a table cell". Material 2 prints no row link and no actions column.

## 3. The item

Every block of section 4 stores its items as `items`, an array of this one shape. A key is absent when empty. Names are Material's
(decision 2): the card's where Cards and Lists both name a part, the list's where only Lists does.

| Key | Holds | Today's keys it replaces |
| :--- | :--- | :--- |
| `icon`, `iconColor` | the leading icon and its colour role | same |
| `avatar` | `{ image, alt }`; without `image` the avatar is the headline's first letter, upper case (as `src/standard/list/view.ts:71` does today) | List's `image`/`alt` when `leading` is `avatar` |
| `media` | `{ kind: 'image' \| 'video', image, alt, video, thumbnail, aspect }` | `image`, `alt`, `video`, `thumbnail`, `aspect`, Carousel's per-item `media` |
| `headline` | text, one line | `title`, Price cards' `name`, Table cell 1 |
| `subhead` | text, one line | `subhead`, Table cell 2 |
| `supportingText` | text; Markdown in Expandable list (its fold-out text) | `text`, Table cell 3 |
| `trailingText` | text, one line | Price cards' `price`, Table cell 4 |
| `unit` | text, one line | Price cards' `unit`, Table cell 5 |
| `href` | the page the item opens | same |
| `buttons` | the buttons (`src/standard/buttons/fields.ts:14`) | same |
| `divider` | the line above the buttons | same |
| `features`, `featured`, `badge` | Price cards' checklist and highlight | same |
| `cells` | a Table's columns after the fifth | Table cells 6 and on |
| `card` | Carousel: the item is drawn as a card (uncontained layouts) | same |

An item with no headline and no avatar image has no letter: its avatar spot shows the avatar's colour alone. The item key `media` (an
item's image or video) is not the block prop `media` of Cards and Carousel (which kind of media the block shows); both names stay.

Block-level props stay each block's own (List's `design`, `leading`, `columns`; Cards' `design`, `color`, `media`, `ratio`; Carousel's
`layout` …), plus **`avatar`** on Cards and Carousel: `'thumbnail'` (default) or `'full'` (decision 5).

## 4. Where each part shows

`-` means kept on the item and not shown, so a change back shows it again.

| Block | Leading icon | Avatar | Media | Headline | Subhead | Supporting text | Trailing text | Unit | Page link | Buttons | Checklist, highlight |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| List | Leading icon | Leading avatar | Leading media | Label text | Overline | Supporting text | Trailing text | - | Whole row | Trailing icon button, or a menu | - |
| Expandable list | Leading icon | Leading avatar | Leading media | Label text | Overline | The folded-out text | - | - | In the folded-out part | In the folded-out part | - |
| Cards | Media | Thumbnail, or full media (block setting) | Media | Headline | Subhead | Supporting text | - | - | Whole card | Action area, when the card has no page link | - |
| Price cards | - | - | - | Name | - | Text | Price | Unit | - | Action area | Shown |
| Carousel | Media | Thumbnail, or the full item (block setting) | The item | Brief text | Subhead (card) | Supporting text (card) | - | - | Whole item | Action area (card), when the item has no page link | - |
| Data table | Media column | Circle in the media column | Media column | Column 1, a link when `href` | Column 2 | Column 3 | Column 4 | Column 5 | On the headline cell | Last column | - |
| Image grid | The item | The item, full size | The item | Caption (replaces the one from Files) | - | - | - | - | - | - | - |

"(card)": only on a Carousel item drawn as a card. Which leading part a List or Expandable list shows stays its block setting `leading`
(icon, avatar, square, landscape; `square` and `landscape` show `media`). Which media Cards show stays its block setting `media`.

A card or Carousel item with a page link is one link and its buttons are kept and not shown; one without a page link shows its buttons
in the action area. This is today's rule (`theme/blocks/cards/LinkCards.tsx:113-122`) and M3's: "A card can be a non-actionable
container that holds actions like buttons and links, or it can be directly actionable without any buttons or links … An action
shouldn't be placed on an actionable surface" (Cards, Accessibility). A List row is not a card: M3 Lists puts "supplementary actions,
like a bookmark or menu, in the trailing position" of a row, so a List row keeps both (section 4.1).

### Per block

1. **List.** Overline above the label text, trailing text at the trailing end (M3 Lists, Specs). A row's buttons: one button with an icon shows
   as a trailing icon button (its icon, its label as the accessible name); one without an icon, or two or more, show as one trailing
   icon button (`more_vert`) that opens a menu of them, each with its label (decision 8; M3 Menus: "Use a menu to show a temporary set
   of actions"). No icon is made up for a button that has none. The row's page link stays the whole row; the trailing icon button sits beside it, outside the
   link (M3 Lists, Guidelines: "Place supplementary actions, like a bookmark or menu, in the trailing position").
2. **Expandable list.** As today (`theme/blocks/expand/View.tsx`), plus overline and the avatar. The expand icon keeps the trailing spot.
3. **Cards.** With `avatar: 'thumbnail'` the avatar is a 40dp circle beside the headline; with `'full'` it fills the media spot, an
   image cut to the block's `ratio`, a letter large and centred on the avatar's colour (primary-container, the letter
   on-primary-container: the list tokens above).
4. **Price cards.** As today; `trailingText` is the price, `unit` its unit.
5. **Carousel.** The avatar as the item (full) or a 40dp circle in the card (thumbnail). A letter at full size as in Cards.
6. **Data table.** The item is a row. The block's `columns` names each column: `{ part, label, align }`, where `part` is one of `media`,
   `headline`, `subhead`, `supportingText`, `trailingText`, `unit`, `cell:<n>`, `buttons`; `label` is the header row's text (today's
   first row when `header` is on). Order: media first when any item has media, an icon or an avatar, then the text columns in the order
   above, the buttons last when any item has buttons. Only columns that are in `columns` show. The media cell shows an image, a video's
   thumbnail with a play button (as 0.24.1 plans), the icon, or the 40dp avatar circle. 0.24.1 (sorting, sticky header, pagination,
   search) builds on these items.
7. **Image grid.** Picked entries are items: `media` an image or a video from Files (decision 4); a video's tile is the
   video itself, loaded only far enough to show its first frame (`preload="metadata"`), with a play button, since Files stores no poster
   image for a video (`src/Media.tsx:189`) (replaced: see *Correction before planning* at the top); an avatar fills the tile (a letter
   large on its colour); the icon is drawn on its colour in the tile; an item with none of these is a tile of the avatar's colour with
   its headline's letter, as a letter avatar at full size. A typed `headline` is the caption; without one the caption from
   Files shows, as today. Filled by tag, the grid shows the images and videos in Files with the tags; those are not stored items and
   do not take part in Change to. A List's `maxRows` is kept in the props and the grid shows every item. The filter, opening an image bigger, and caption, tags and credit from Files stay as they are.

## 5. Change to

Change to exists (`lib/changeTo.mjs`, spec `2026-11-14-paste-and-change-to-design.md`, section 3; in the ⋮ menu,
`src/MarkdownEditor.tsx:2009-2041`). It stays one step that one undo reverses, keeps every block prop, and keeps what the new block does
not show. What changes:

1. **Who.** Each block names the blocks it changes into in its own definition, as WordPress's `transforms` (section 12.2), and
   `CHANGE_TYPES` (today `list`, `expand`, `steps`, `cards`, `table`, `lib/changeTo.mjs:14`) is removed: `targets()` reads the
   `transforms` of the block in hand. List, Expandable list, Steps, Cards, Table, Price cards, Carousel and Image grid each name the
   other seven, so an app's block can take part the same way. An Image grid filled by tag has no items and offers no Change to.
   Blog posts and Testimonials have no `transforms`: they change looks instead (section 13).
2. **How.** Between the blocks of section 4 nothing moves: the items are the same, and the new block shows its parts (section 4).
   Steps keeps today's rule: its title and text move to and from `headline` and `supportingText`, the rest is kept (decision 3). A
   change into an Image grid sets `show: 'picked'`; a change out of it keeps `show` in the props.
3. **A Table** changes like the others; its `columns` stay in the props when it changes away and come back with it. A change into a
   Table makes `columns` from the parts that any item has, in the order of section 4.6, with the header row on and each column's
   `label` the part's name in the editor's language (en-US: Media, Headline, Subhead, Supporting text, Trailing text, Unit, Buttons;
   Price cards' parts by their own names: Name, Text, Price, Unit; da-DK in `defaults/i18n/da-DK/`). Material 2 Data tables: "Column
   header names describe the type of content displayed in each column."
4. **The menu** (M3 Menus): Change to is an item of the ⋮ menu that opens a submenu of the blocks, next to it, on web; on compact
   windows the editor's bottom-sheet form of its menus. A block the page's template does not allow, or that is at its maximum, is shown
   disabled (Menus: "When a menu item can only be used under specific conditions, it should appear disabled rather than be removed").
   This is new: today `targets()` (`lib/changeTo.mjs:196-205`) leaves such blocks out and `changeTargets()`
   (`src/MarkdownEditor.tsx:2027-2041`) builds the submenu from what is left. `targets()` returns every other type of `CHANGE_TYPES` as
   `{ type, enabled, reason }`, and the submenu draws a disabled row for each `enabled: false`, its reason as the row's supporting
   text. The reasons, in the editor's texts (`src/i18n/en-US/text.ts` and `src/i18n/da-DK/text.ts`, beside `changeTo`): `Not allowed on
   this page`; `This page has the most it can have`; `Reads its rows from {source}`, with the source's name (`Blog posts`, a Dynamic
   list's name), while `from` is set, for every type but List and Expandable list. The menu item's visible name is today's `Change
   type` (`src/i18n/en-US/text.ts:89`); "Change to" in this spec is the feature's name. A block the template locks, or one that must stay, still
   offers no Change to at all, as today.

## 6. Moving the content

1. **A migration** in `lib/blocks.mjs`'s `FORMER` (read time, in the editor and on the site) and in `migrateMarkdown`
   (`lib/migrate-content.mjs`, `morpheme migrate`) moves every stored form of the seven blocks to the item, as `lib/migrate-hero.mjs`
   does for the hero. It keeps every key it does not rename. A site that skips versions gets it with the others (0.20.0 then tests it
   from every supported version).
2. **What it moves:** the keys of section 3's last column; List's `leading: 'avatar'` image into `avatar`; a Table's `rows` and
   `header` into `items` and `columns` (cell n into the part of column n, the first row into the labels when `header` is on, `align`
   into `columns`); Price cards' `name`, `price`, `unit`; an Image grid's `picked` into `items`, each `image` and `alt` into `media`
   `{ kind: 'image', image, alt }`; the items Change to kept under old keys (`title`, `text`, `answer`).
3. **Its own test** (`lib/migrate-items.test.mjs`): every block of section 4 in every stored form `FORMER` reads today, the demo's
   pages (`demo/src/content/pages/blocks-*.md`, `about.md`) and the starter's, each moved and drawn the same as before batch (a).
4. **Dynamic lists and sources.** A row read from a Dynamic list, Blog posts or Testimonials (`itemOfEntry`,
   `src/standard/rows/rows.mjs:35`; `sourceItems`, `src/standard/rows/view.ts:25-32`) becomes an item: its title into `headline`, its
   text into `supportingText`, `icon`, `href` and `tags` as they are. A post (`PostView`, `src/standard/posts/view.ts:14-22`): `title`
   into `headline`, `date` into `subhead`, `description` into `supportingText`, `image` into `media` (`kind: 'image'`), `href`; `minutes`
   is kept on the item and not shown. A testimonial (`src/standard/testimonials/view.ts:19-27`): `name` into `headline`, `context` into
   `subhead`, `quote` (paragraphs, `string[]`, :22) joined into one Markdown `supportingText`, `image` into `avatar` (M3 Lists: "List items
   can include images in circular or expressive shapes to represent a person"), `href`, and `tags` from `categories` (`string[]`, :23;
   the view's `tags`, :24, are the drawn links).
   The Cookie list's entries are read as items for its table look (`provider` headline, `name` subhead, `purpose` supporting text,
   `lasts` trailing text; owner, 3 Dec 2026, agreed in the mapping discussion that the source lists use the same item shape and the
   Cookie list the Data table's look). The files of Dynamic lists, posts, testimonials and cookies are not rewritten: they have their own fields and
   editors; only what the blocks receive is the item.

## 7. Themes and apps

`THEME_API` and `APP_API` (`lib/contracts.mjs`, 9 from 0.19.10) are "Raised when a theme written to the one before no longer works".
`THEME_API` stays 9; `APP_API` goes to 10 in batch (n) for the block's definition only (point 6). Points 1 to 5 keep the views and the
public functions working with today's keys, so no theme breaks:

1. **The views.** Each block's `viewOf` and `load` keep every field they give the theme today, filled from the item; the new parts
   (overline, trailing text, avatar, the Table's columns, video in the Image grid) are new fields beside them.
2. **The public functions that take stored props** accept both shapes: `cardsOf`, `shownCards` (`src/standard/cards/view.ts:76,106`),
   `loadCards` and `load` (`src/standard/cards/load.ts:11-30`), `leadingOf` and `listOf` (`src/standard/list/view.ts:58,76`),
   `tableOf` (`src/standard/table/view.ts:12`), and every public `viewOf` and `load` (`ViewOf`, `Load`, `src/standard/view.tsx:95,103`).
   Each first passes its props through the migration's one function (`lib/migrate-items.mjs`), so today's keys give today's view.
   `LinkCardProps` and `ListRowProps` keep today's keys as optional fields marked deprecated until the next raise.
3. **The one shape change:** `blockHtml`, `migratedBlock`, `parseBlock`, `blocksIn` and `splitBlocks` (`lib/blocks.mjs`, public) read
   and write the item, since `FORMER` moves the old form at read time (`lib/blocks.mjs:217`). `docs/app-contract.md` says so, with the
   new view fields. Material's own reader of stored items, the FAQ structured data in `theme/layouts/PageLayout.astro:69-74` (it reads
   an Expandable list's `items[].title` and `.text`), moves to a public helper `faqOf(block)` in `src/standard/expand/view` that takes
   both shapes; PageLayout calls it. Venus uses Material's layouts, so it is covered. Nothing else in `theme/` or `starter/` reads
   stored item keys (review, 3 Dec 2026); `defaults/rules.ts` is checked while building.
4. **Who it reaches.** Read 3 Dec 2026 in `morpheme-apps` (`b69f11c`): Venus is styles only (`themes/venus/`: `styles`, `fonts`,
   `theme.json`), and no app imports any module above or `lib/blocks.mjs` (`grep` of every `@morphemecms/cms/…` import). Before batch
   (a) merges, the PM has Sara's site's own code searched the same way, and any site theme's copy of `PageLayout.astro` (`props.items`
   under `src/themes/`); a hit there goes to the Architect.
5. **Its test:** each function of point 2, called with today's keys from the demo's pages, gives the same view as before batch (a);
   `faqOf` gives the two questions of the FAQ Expandable list on `blocks-lists.md` (`faq: true`) in both shapes
   (`lib/migrate-items.test.mjs`).
6. **The block's definition (section 12) raises `APP_API` to 10.** An app's block is written with `defineBlock` (`src/blocks.ts:139`;
   the demo's apps `demo/src/apps/event-notes/blocks/events/index.tsx`, `demo/src/apps/inline-example/blocks/tickets/index.tsx`), so
   `label`, `hint` and `group` written to contract 9 no longer work. As in 0.19.10 and 0.19.11 (owner, 1 Dec 2026: no migration
   script, the apps get new versions instead), batch (n) moves the demo's apps, and the PM has the store apps (`morpheme-apps`) and
   Sara's app *Sara* given new versions on contract 10 before (n) reaches staging. `THEME_API` stays 9: a theme writes no block
   definitions. `docs/app-contract.md` gives the new names.

## 8. Deviations

Recorded in `docs/material-deviations.md` in the pull request that builds each:

1. **A letter avatar at full size** (Cards, Carousel, Image grid). M3 prints the letter avatar only as the 40dp circle. Owner, 3 Dec
   2026: "Yes, letter large on its colour, also in Image grid".
2. **The Data table** is Material 2 (M3 has none); the row link on the headline cell and the buttons' column are the nearest Material 2
   patterns (decision 8).

Not a deviation, noted for QA: a List row with a page link keeps its trailing icon button outside the link (M3 Lists, Guidelines:
"Place supplementary actions, like a bookmark or menu, in the trailing position").

## 9. Batches

One at a time, each through the demo, `main` and staging before the next (`CLAUDE.md`, *The flow*). Batch (n) is first, (f) last.

- **(n) Names, first.** Section 12: the renames in `SiteBlock`, `defineBlock`, every block's `index.tsx`, the demo's apps and
  `docs/app-contract.md`; `supports`, `parts` and `transforms` on every block (`targets()` reads `transforms`, `CHANGE_TYPES` goes); `APP_API`
  10 (section 7.6). Nothing a person sees changes.
- **(a) The item.** Section 3, the migration (section 6), Change to's types, its disabled rows and reasons (`targets()` and the
  submenu) and the Table's header labels (section 5), `viewOf` filled from the item with today's fields and the public functions taking both shapes (section 7). Every block draws
  exactly as before.
- **(b) List and Expandable list.** Overline, trailing text, the avatar's own key, the buttons as trailing icon button or menu.
- **(c) Cards, Price cards and Carousel.** The avatar as thumbnail or full, the letter at full size.
- **(d) Data table.** Items and `columns`, the media, link and buttons columns, subhead, price and unit columns.
- **(e) Image grid.** Picked items with video, avatar and icon, the headline as caption, videos from Files by tag; a short video added to the demo's Files.
- **(f) Looks for dynamic blocks.** Section 13: Blog posts and Testimonials with `styles` and the Style setting, drawn through the
  views of batches (b) to (d), their old `design` and `layout` moved to `style`.

## 10. Tests

Preview of each batch's pull request; computer 1280 and phone 390, light, unless said. "The Nth Cards block" counts the blocks of that
kind on the page from the top. A change made in the editor is seen in the editor's page, which draws as the site does. The stored form
(section 3) and the migration (section 6) are not seen by a person: they are tested in `lib/migrate-items.test.mjs` and
`lib/changeTo.test.mjs`, not here. The ⋮ menu's item is named `Change type`; "Change to X" in a Do means: click a field in the block,
open its ⋮ menu, choose Change type, then X.

1. **Nothing changes in look (a)**
   Where: `/blocks/lists/`, `/blocks/cards/`, `/blocks/carousel/`, `/blocks/price-cards/`, `/blocks/tables/`, `/blocks/image-grid/`
   Do: take a screenshot of each page, and of the same page on the Preview of the feature branch's head before this pull request
   (named by the PM in the QA brief)
   Expect: every block draws the same: same items, texts, icons, images, links and buttons
   Source: section 9 (a)
2. **Change to lists the blocks (a)**
   Where: `/editor/#src/content/pages/blocks-cards.md`, computer 1280
   Do: click a field in the first Cards block, open the block's ⋮ menu, point at Change type
   Expect: a submenu opens next to Change type, not over it, with List, Expandable list, Steps, Table, Price cards, Carousel and Image
   grid; Cards is not in it
   Source: M3 Menus, Guidelines ("Submenus should open next to the parent menu item without overlapping it"); section 5
3. **Change to on a phone (a)**
   Where: `/editor/#src/content/pages/blocks-cards.md`, phone 390
   Do: tap a field in the first Cards block, open the ⋮ menu, choose Change type
   Expect: the blocks show in the editor's bottom-sheet form of its menus, not as a submenu beside the menu
   Source: M3 Menus, Guidelines ("Consider adapting menus into bottom sheets"); section 5.4
4. **Nothing is lost (a)**
   Where: `/editor/#src/content/pages/blocks-cards.md`
   Do: on the fifth Cards block (images and subheads), Change to List, then Change to Cards
   Expect: both cards have their image, subhead and text back; Ctrl+Z after the first change gives the Cards back in one step
   Source: section 5
5. **Buttons kept (a)**
   Where: `/editor/#src/content/pages/blocks-cards.md`
   Do: on the fourth Cards block (buttons), Change to Steps, then Change to Cards
   Expect: the first card has its two buttons back, the second its one, with the line above them as before
   Source: section 5
6. **Disabled, not removed (a)**
   Where: `/editor/#src/content/pages/blocks-lists.md`
   Do: click the fifth List (it reads Blog posts), open the ⋮ menu, point at Change type
   Expect: Expandable list is enabled; Steps, Cards, Table, Price cards, Carousel and Image grid are shown greyed out, not left out,
   each with `Reads its rows from Blog posts` under its name
   Source: M3 Menus ("it should appear disabled rather than be removed"); section 5.4
7. **Steps and back (a)**
   Where: `/editor/#src/content/pages/blocks-lists.md`
   Do: on the first List (icons), Change to Steps, then Change to List
   Expect: the three rows have their titles, texts and icons back
   Source: owner's decision 3; section 5.2
8. **Overline (b)**
   Where: `/editor/#src/content/pages/blocks-cards.md`
   Do: on the second Cards block (subheads), Change to List
   Expect: each row shows the card's subhead above its label text, in the overline's smaller style
   Source: M3 Lists, Specs (anatomy: Overline); owner's decision 6
9. **Trailing text (b)**
   Where: `/editor/#src/content/pages/blocks-price-cards.md`
   Do: Change the Price cards to List
   Expect: each row shows its price at the row's trailing end; the unit is not shown
   Source: M3 Lists, Guidelines ("Trailing text … such as a price"); section 4
10. **A row's buttons (b)**
    Where: `/editor/#src/content/pages/blocks-cards.md`
    Do: on the fourth Cards block, Change to List; Tab to the trailing button of the first row, Enter, Escape; Tab to the second row's
    trailing button
    Expect: both rows (the demo's buttons have no icon): a `more_vert` icon button at the trailing end, outside the row; on the first row
    Enter opens a menu with its two buttons by label, Escape closes it; on the second, a menu with its one button
    Source: M3 Lists ("Place supplementary actions … in the trailing position"); owner's decision 8; section 4.1
11. **Expandable list's row (b)**
    Where: `/editor/#src/content/pages/blocks-lists.md`
    Do: in the tenth Expandable list (segmented; its second row, App store, has a page and a button), click the second row
    Expect: it unfolds; the page link and the button are in the folded-out part; the expand icon stays at the row's trailing end
    Source: owner's decision 9; section 4.2
12. **Avatar thumbnail on a card (c)**
    Where: `/editor/#src/content/pages/blocks-lists.md`
    Do: on the seventh List (avatars), Change to Cards; open Block settings, set Avatar to Thumbnail
    Expect: each card shows its image as a circle beside the headline, 40 dp wide and high (`getBoundingClientRect`)
    Source: M3 Cards ("Cards can include thumbnails for an avatar or logo"); Lists tokens (`leading-avatar.size` 40dp); section 4.3
13. **Avatar at full size (c)**
    Where: as test 12
    Do: set Avatar to Full image; then clear the image of the first card's avatar
    Expect: each image fills the card's media spot; the first card shows its headline's first letter, large and centred, on
    primary-container, the letter in on-primary-container
    Source: owner's decision 5; section 4.3; deviation 1
14. **Avatar in a Carousel (c)**
    Where: `/editor/#src/content/pages/blocks-lists.md`
    Do: on the seventh List, Change to Carousel; Block settings, Avatar: Thumbnail, then Full image
    Expect: thumbnail: a 40 dp circle in each item; full image: the image is the item
    Source: section 4.5
15. **A linked card hides its buttons (c)**
    Where: `/editor/#src/content/pages/blocks-cards.md`
    Do: on the fourth Cards block, give the first card a page link
    Expect: the whole card is one link and its buttons are not shown; removing the link shows them again
    Source: M3 Cards, Accessibility ("An action shouldn't be placed on an actionable surface"); section 4
16. **Price cards in a table (d)**
    Where: `/editor/#src/content/pages/blocks-price-cards.md`
    Do: Change the Price cards to Table; then Change to Price cards
    Expect: the table has a header row Name, Text, Price, Unit, Buttons, the buttons' column last; price and unit are two columns; after the
    change back, each card has its checklist, badge and highlight
    Source: owner's decisions 7 and 8; Material 2 Data tables ("Column header names describe …"); section 5.3
17. **Table link, media and subhead (d)**
    Where: `/editor/#src/content/pages/blocks-cards.md`
    Do: on the first Cards block (icons, subheads, one card with a page), Change to Table
    Expect: the first column shows each card's icon; the headline is column 2 and the subhead column 3; the one card's headline cell is a
    link (its page is `#`); clicking elsewhere in that row opens nothing
    Source: Material 2 Data tables; owner's decisions 6 and 8; section 4.6
18. **An old table (d)**
    Where: `/blocks/tables/`
    Expect: both tables draw as on the Preview before batch (d): same header row, cells, alignment and stripes
    Source: section 6.2
19. **Image grid with video (e)**
    Where: `/editor/#src/content/pages/blocks-image-grid.md`
    Do: on the second Image grid (picked), open Block settings, add the demo's video from Files (batch (e) adds a short video to the
    demo's Files)
    Expect: the video shows as a tile with its first frame and a play button; it plays when the tile is opened
    Source: owner's decision 4; section 4.7
20. **Caption from the headline (e)**
    Where: `/editor/#src/content/pages/blocks-image-grid.md`
    Do: on the second Image grid, Block settings, Card shows: Caption on; type a headline on the first picked image
    Expect: that tile's caption is the headline; the other tiles keep their caption from Files
    Source: owner's decision 8; section 4.7
21. **Letter and icon tiles (e)**
    Where: `/editor/#src/content/pages/blocks-lists.md`
    Do: on the first List (icons), Change to Image grid; Ctrl+Z; on the sixth List (titles and texts, no icons or images), Change to Image grid
    Expect: first: each tile shows its icon on its colour; second: six tiles, one per row, each showing its title's first letter, large and centred on
    primary-container
    Source: owner's decisions 5 and 8; section 4.7
22. **Insert is unchanged (n)**
    Where: `/editor/#src/content/pages/about.md`, computer 1280
    Do: open the block menu (Insert) and look at each heading and block
    Expect: the same headings, block names, icons and descriptions as on the Preview before batch (n); Text and the former Check list
    are not offered
    Source: section 12.1
23. **Change type after the names (n)**
    Where: `/editor/#src/content/pages/blocks-cards.md`
    Do: click a field in the first Cards block, open the ⋮ menu, point at Change type
    Expect: the same blocks as on the Preview before batch (n): List, Expandable list, Steps and Table
    Source: section 12.2 (each block's `transforms` lists today's types until batch (a))
24. **The app's block after the names (n)**
    Where: `/editor/#src/content/pages/about.md`
    Do: open Insert; find Event notes' block and put it in
    Expect: it is offered under Event notes with its name and icon (an app's block shows under its app's name, `src/blocks.ts:33`; the
    `group: 'lists'` it declares today is dropped in (n), as in the demo's other app, `demo/src/apps/inline-example/blocks/tickets/index.tsx:7`;
    after (n) a `category` on an app's block is ignored, as `group` is today), goes in, and draws as before batch (n)
    Source: section 7.6
25. **Blog posts' Style (f)**
    Where: `/editor/#src/content/pages/blocks-blog-posts.md`, computer 1280
    Do: click the first Blog posts block, open Block settings
    Expect: a Style setting with List, Newest large, Cards, Carousel and Table; List is selected; the other settings (Show, tags, count,
    order) are as before
    Source: section 13.1
26. **Blog posts as cards and back (f)**
    Where: as test 25
    Do: set Style to Cards; then to Carousel; then to Table; then back to List
    Expect: Cards: one card per post, the post's image as media, title as headline, date as subhead, summary as supporting text, the
    whole card a link to the post; Carousel: one item per post with its image; Table: columns Media, Headline, Subhead, Supporting text,
    each headline a link; List: as at the start. "All posts" stays under the block in every style
    Source: sections 4, 6.4 and 13.2
27. **Testimonials' Style (f)**
    Where: `/editor/#src/content/pages/blocks-testimonials.md`
    Do: click the first Testimonials block, open Block settings, set Style to List, then Cards, then Carousel
    Expect: List: each testimonial a row, its photo as a 40 dp leading avatar (a letter when it has none), the name as label text, the
    context as overline, the quote as supporting text; Cards: one card each, the photo as a 40 dp thumbnail beside the name; Carousel:
    one item each; the Filter setting shows in Block settings only while Style is List, as today
    Source: sections 4, 6.4 and 13.2; M3 Lists tokens (`leading-avatar.size` 40dp)
28. **Old looks are kept (f)**
    Where: `/blocks/blog-posts/`, `/blocks/testimonials/`
    Do: take a screenshot of each page, and of the same page on the Preview before batch (f)
    Expect: all four Blog posts blocks draw the same (three have no `design`, the List look; the second has `featured`, Newest large); every Testimonials block that had the list look draws
    the same; a Testimonials block that had cards to leaf through is now M3's Carousel (section 13.3)
    Source: section 13.3
29. **No Change type on a dynamic block (f)**
    Where: `/editor/#src/content/pages/blocks-blog-posts.md`
    Do: click the first Blog posts block, open its ⋮ menu
    Expect: no Change type item; the look is changed in Block settings
    Source: section 5.1

## 12. The block's definition: WordPress's names

Owner's decisions 11 and 12. What a block writes in its `index.tsx` (`defineBlock`, `src/blocks.ts:139`; the type `SiteBlock`,
`src/blocks.ts:28-73`) takes the name WordPress's block API gives the same thing, in WordPress's shape. Read 3 Dec 2026 in
`@wordpress/blocks` 14.15.0 (`build-module/api/registration.js:173`, the block settings read from `block.json`: `apiVersion`,
`title`, `category`, `parent`, `ancestor`, `allowedBlocks`, `icon`, `description`, `keywords`, `attributes`, `providesContext`,
`usesContext`, `selectors`, `supports`, `styles`, `example`, `variations`, `blockHooks`; and the client setting `transforms`, its README
`getBlockTransforms`). A key WordPress has no name for, or whose WordPress name means something else, keeps its name. What a person sees,
the values of `styles` and an item's fields (section 3) take Material 3's names; where the two clash, Material 3 wins (decision 12).

1. **Renamed:**

   | Today | Becomes | WordPress's meaning, the same as ours |
   | :--- | :--- | :--- |
   | `label` | `title` | the block's name where it is picked |
   | `hint` | `description` | a short text on what it is |
   | `group`, `BlockGroup`, `blockGroups` (`src/blocks.ts:25-26`) | `category`, `BlockCategory`, `blockCategories` | its heading in the inserter (Insert) |
   | `written: true`, `former: true` | `supports: { inserter: false }` | not offered in Insert; set at `src/blocks.ts:301` (`written`) and `src/standard/checklist/index.tsx:11` (`former`), read only so at `src/BlockDialog.tsx:683` and `src/actions.ts:274`; batch (n) moves both writers and both readers |

   Kept, with the reason: `icon` and `example` (WordPress's names already); `fields` (WordPress's `attributes` are the stored data's
   types, ours are the editor's fields with labels and choices: another thing); `type` (the folder's name, not written by a block);
   `edit`, `inline`, `inlineView`, `lead`, `detail`, `nameOf`, `shown`, `preview`, `draw`, `over`, `standard`, `app` (no WordPress name
   for them). The texts a person reads (`t.blocks.*`) do not change.
2. **`transforms`**, WordPress's shape without its `transform` function: `transforms: { to: [{ type: 'block', blocks: ['list',
   'expand', …] }] }`, the block types it changes into. WordPress's entries carry `transform(attributes, innerBlocks)` (and may carry
   `isMatch`); ours carry neither, because `lib/changeTo.mjs` moves the items (section 5.2) and the block names only where it can go.
   Batch (n) gives List, Expandable list, Steps, Cards and Table each the other four of today's five; batch (a) adds Price cards,
   Carousel and Image grid (section 5.1).
3. **`supports`**, WordPress's shape and meaning: the editor features a block has. Here only `inserter` (point 1).
   **`parts`**, our own name (WordPress has none for it, and its `supports` lists editor features, not content): the parts of section
   4 the block shows, by the item's key (`avatar`, `media`, `subhead`, `supportingText`, `trailingText`, `unit`, `href`, `buttons`,
   `features`). This is how the block says what it offers (decision 11). Change to and the editor read what a block shows from `parts`,
   not from a list of their own; a part not in a block's `parts` is kept on the item and not shown (section 4).
4. **`styles`**, WordPress's shape: `[{ name, label, isDefault }]`, the looks a person picks in Block settings, `name` stored in the
   block's prop `style`. Used in this version by the dynamic blocks (section 13). The variants a static block already has (Cards'
   `design`, List's `design`) stay their own fields here; moving them to `styles` is left for the base theme (0.27.3), which redraws
   them.

## 13. Looks for dynamic blocks

Owner's decision 10. Blog posts and Testimonials read their items from the site (section 6.4) and offer no Change type (section 5.1).
They change looks instead: their `styles` (section 12.4) name the looks, a segmented Style setting in Block settings picks one, and each
look is drawn by the view of the block it names, with the items of section 6.4.

1. **The looks.** Blog posts: `list` (default, today's), `featured` (today's Newest large, `src/standard/posts/index.tsx:67-73`),
   `cards`, `carousel`, `table`. Testimonials: `list` (today's rows with the whole text), `cards`, `carousel` (default). Labels: List,
   Newest large, Cards, Carousel, Table (en-US; da-DK in `defaults/i18n/da-DK/`).
2. **Drawn by the shared views.** `cards` is the Cards view, `carousel` the Carousel view, `table` the Data table's view with the
   columns made as in section 5.3, `list` and `featured` the block's own view as today. The block's own parts stay around them: Blog
   posts' "All posts" link under it; Testimonials' tag filter, as today only in the List look (its setting's `only: { field: 'layout',
   is: ['list'] }`, `src/standard/testimonials/index.tsx:63-70`, becomes `only: { field: 'style', is: ['list'] }`). A part not in the
   look's `parts` is not shown (section 12.3).
3. **Moving the content** (section 6.1's migration): Blog posts' missing or empty `design` (the blocks from before there was a choice,
   `src/standard/posts/index.tsx:64`) becomes `style: 'list'`, `'featured'` becomes
   `style: 'featured'`; Testimonials' `layout` `'list'` becomes `style: 'list'`, `'cards'` (cards to leaf through) and `'slider'`
   (from before it) both become `style: 'carousel'` in one step, so a site that skips versions is not moved twice through FORMER's
   `slider` to `cards` (`lib/blocks.mjs:170`). Leafing through items is what M3's Carousel is for (Carousel, Guidelines: "Carousel items
   emphasize visuals, but can also contain brief text that adapts to the item size"), so the Testimonials' own slider
   (`theme/blocks/testimonials/Slider.tsx`) gives way to M3's Carousel (priority 1, `CLAUDE.md`); a block that had it looks different
   after (f) (test 28).
4. **Every read of the old keys goes through `style`.** Testimonials' `layout === 'list'` is read at
   `src/standard/testimonials/index.tsx:16` (which testimonials show without tags), `:69` (the filter setting, point 2), `:71`
   (`columnsField`), `load.ts:49` (the filter's tags on the site) and `view.ts:82` (the filter in the editor): each becomes `style ===
   'list'`. Blog posts' `designOf` (`src/standard/posts/view.ts:34`, read by `load.ts:17-21`) reads `style`.
5. **The view's old fields stay** (section 7.1), so a theme written to 9 keeps drawing: Testimonials' `view.layout` (`view.ts:79`,
   `load.ts:52`, read by `theme/blocks/testimonials/View.tsx:12`) is filled from `style`: `list` gives `'list'`, `cards` and
   `carousel` give `'cards'`. Blog posts' `view.design` (`view.ts:55`, read by `theme/blocks/posts/View.tsx:18,24`) is `'featured'`
   for `featured`, else `'list'`. The looks `cards`, `carousel` and `table` are drawn by the theme's Cards, Carousel and Table views
   (`theme/blocks/cards`, `carousel`, `table`), not by the block's own View: a theme's own Testimonials or Blog posts View is used only
   for `list` and `featured`, and a theme at 9 that overrides the Testimonials slider keeps it for `cards` and `carousel`.
   `lib/migrate-items.test.mjs` adds: a Testimonials block with `layout: 'list'` and `filter: true` still gives `filters` and
   `columns`; one with `layout: 'slider'` gives `style: 'carousel'` and `view.layout` `'cards'`.

## 14. Roadmap and `CLAUDE.md`

Sent to the PM with this spec once approved, for the docs pull request that carries it.

1. **Roadmap** (`docs/superpowers/plans/2026-11-14-roadmap-0-18-to-0-24.md`, *Releases at a glance*), on `feature/0.19.9` (where the 0.19.10 and 0.19.11 items are), after the 0.19.11 item:

   ```
   - **0.19.12 One item for lists, cards, carousels, tables and image grids** (owner, 3 Dec 2026): Lists, cards, carousels, tables
     and image grids save their items one way, so a writer can change one into another without losing anything. With it the block's
     definition in WordPress's names (contract 10 for apps) and looks for Blog posts and Testimonials (spec
     `specs/2026-12-03-shared-item-design.md`). After 0.19.11, before 0.20.
   ```

2. **Roadmap**, 0.32 (*Releases at a glance* and the section *0.29 to 0.33*): after "then basic apps" add ", among them Price cards and
   Testimonials, which leave the standard blocks (owner, 3 Dec 2026: "Yes, in 0.32")". `CLAUDE.md`'s *The standard blocks* changes in
   that version, not here.
3. **`CLAUDE.md`**, a new section under *Rules for code*, after *Material 3 everywhere*:

   ```
   ### Names in the data

   Owner, 3 Dec 2026: "We need to follow one of the most used conventions, even if it means changing things. The focus is supporting
   llms". Keys in the data are English in camelCase. A block's definition (`defineBlock`) uses the name WordPress's block API
   (`@wordpress/blocks`) gives the same thing, in WordPress's shape: `title`, `description`, `category`, `icon`, `example`,
   `supports`, `styles`, `transforms`. A key WordPress has no name for, or whose WordPress name means something else, keeps a plain
   English name for its value. What a person sees, the values of `styles` and an item's fields take Material 3's names (`elevated`,
   `segmented`, `headline`, `supportingText`); where the two clash, Material 3 wins.
   ```

## 15. Open points for the owner

1. **Files of the sources.** The Architect reads section 6.4 as: Dynamic lists, posts, testimonials and cookies keep their files; the
   blocks receive them as items. Rewriting those files is a larger change and is left out unless the owner wants it.
2. **Image grid by tag with videos** (section 4.7): the grid shows Files' videos with the tags too, from "it should include all media".
3. **The looks of dynamic blocks** (section 13.1): the Architect's choice is the shared looks that show a whole item (List, Cards,
   Carousel, Table) beside each block's own; Expandable list and Image grid are left out. A Testimonials block that leafs through cards
   becomes M3's Carousel (section 13.3), decided by priority 1.
4. **Contract 10 for apps** (section 7.6): the store apps and Sara's app *Sara* need new versions before batch (n) reaches staging, as in
   0.19.11.
