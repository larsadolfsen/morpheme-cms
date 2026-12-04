# Review: 2026-12-03-shared-item-design.md

Reviewer: session_01GGzusLkfcoAcJckxXZPd7o, 3 Dec 2026. EGM could not be installed (the session's permission classifier refused the
marketplace add), so the review is manual, against `origin/feature/0.19.9` and `origin/feature/0.19.10`, `CLAUDE.md` and the `qa`
skill. All 22 M3 quotes were checked with Playwright on 3 Dec 2026 and match.

## The Architect's decisions on the findings

- **Adopted:** B1 (`targets()` returns `{ type, enabled, reason }`, reason texts, in batch (a)); B2 (a card or Carousel item with a
  page link hides its buttons, as today and M3 Cards, Accessibility); B3 (Image grid `picked` into `items`, `show: 'picked'` on a change
  in, a tile for an item with nothing visual); M1, M2, M4, M5 (the tests rewritten: every test has an address and a Do; test 7 split
  into tests 8 and 9; Steps runs from a List and back; the stored-form test dropped, covered by `lib/migrate-items.test.mjs`); all nits
  but the last two.
- **Adopted, answered by Material, not the owner:**
  - Owner question 1 (link and buttons on a List row): M3 Lists, Guidelines, "Place supplementary actions, like a bookmark or menu,
    in the trailing position". A List row keeps both; a card does not (Cards, Accessibility). Noted in section 8 for QA.
  - Owner question 2 and M3 (header after Change to): Material 2 Data tables, "Column header names describe the type of content
    displayed in each column". A change into a Table turns the header row on with the parts' names.
- **Answered by the Architect, not the owner:** owner question 3 and M6 (a second contract raise). The contract is "Raised when a theme
  written to the one before no longer works" (`lib/contracts.mjs`). Each block's `viewOf` keeps every field it gives the theme today and
  adds the new parts beside them, so a theme written to 9 keeps working and the contract is not raised. Section 7 rewritten.
- **Kept:** the Cookie list nit. The owner agreed in the mapping discussion (3 Dec 2026) that the source lists use the same item shape
  and the Cookie list the Data table's look; section 6.4 now says so.
- **Kept, noted:** no plan for 0.19.11 or 0.19.12 exists yet. 0.19.11's scope is the owner's (1 Dec 2026: "Let's fix Venus in
  0.19.11"); the 0.19.12 roadmap entry goes to the PM with the approved spec.

## Second pass (changes only), 3 Dec 2026

- **Adopted:** section 7 rewritten: no raise, the public functions that take stored props (`cardsOf`, `shownCards`, `loadCards`,
  `leadingOf`, `listOf`, `tableOf`, every `viewOf` and `load`) accept both shapes through the migration's one function, with a test;
  `parseBlock`/`blocksIn`/`blockHtml` are the one shape change, written in `docs/app-contract.md`. The Architect read `morpheme-apps`
  (`b69f11c`): Venus is styles only and no app imports these modules; the PM has Sara's site searched before batch (a) merges.
- **Adopted:** a button with no icon goes into the `more_vert` menu (no icon is made up); test 11 is the tenth Expandable list; a
  Files video's tile is its first frame (`preload="metadata"`) and batch (e) adds a demo video; all nits, the reason now names its
  source. Found by the Architect while fixing: the menu item is named `Change type` (`src/i18n/en-US/text.ts:89`), so the tests say so.

The second pass's report: section 7 did not hold (public modules take stored props: `src/standard/cards/view.ts:50-106`,
`cards/load.ts:11-30`, `list/view.ts:53-76`, `table/view.ts:12`, `lib/blocks.mjs:19,243,252`, `src/standard/view.tsx:95,103`); test
10's buttons have no icon; test 11 named the wrong block; test 19 had no video in the demo and no poster for a Files video; nits on
tests 6, 16, 17, 21 and the texts' file.

## Third pass (changes only), 3 Dec 2026

Points 2 to 5 of the second fixes confirmed. Found: Material's `theme/layouts/PageLayout.astro:69-74` reads an Expandable list's
stored `items[].title`/`.text` for the FAQ structured data, and section 7 named three of the five `lib/blocks.mjs` functions that hand
out stored props (`splitBlocks`, `migratedBlock` missing). **Adopted:** both, with a public `faqOf(block)` taking both shapes and its
test, site themes' copies of PageLayout in the PM's search, `maxRows` kept and ignored by the grid. Nits: `defaults/rules.ts` is checked
while building; the i18n files are the editor's (`src/i18n/`).

## Fourth pass (revision 2: decisions 10 to 13), 3 Dec 2026

- **Adopted:** M1 (section 7's intro now says `THEME_API` stays 9 and `APP_API` goes to 10 for the block's definition only); M3 (12.1
  names the writers, `src/blocks.ts:301` and `src/standard/checklist/index.tsx:11`, and batch (n) moves them with the readers).
- **Adopted, answered by the code, not the owner:** M2 and the owner question on Testimonials' tag filter. Today the filter shows
  only with `layout: 'list'` (`src/standard/testimonials/index.tsx:63-70`); it stays only in the List look (`only` on `style`), so no
  new behaviour. 13.2 and test 27 say so.
- **Adopted, nits:** 12.2 drops WordPress's `transform` function; 6.4's `quote` is joined into one Markdown `supportingText`, `tags`
  come from `categories`, `minutes` is kept and not shown; 13.3 says a missing or empty `design`; test 24 says an app's block shows
  under its app and its `group` is dropped; test 28 names the one `featured` block.
- **Adopted, changed by the Architect:** 12.3. WordPress's `supports` lists editor features, so by decision 11 ("where the meaning is
  the same") `supports` keeps only `inserter`, and the parts a block shows go under our own key `parts`.
- **Not adopted:** M4 (no 0.19.10/0.19.11 roadmap items). They are on `origin/feature/0.19.9`'s roadmap (*Releases at a glance*); 14.1
  now names that branch.

## Fifth pass (changes only), 3 Dec 2026

M4 withdrawn by the reviewer. **Adopted:** the major (13.4 and 13.5: every read of `layout`/`design` goes through `style`; the view's
`layout` and `design` stay, filled from `style`; the new looks are drawn by the theme's Cards, Carousel and Table views; two
migration tests); `slider` goes to `style: 'carousel'` in one step; both demo apps drop `group` and an app block's `category` is
ignored, as `group` is today; 6.4's `quote` cite.

## The report

### Blockers

B1. Section 5.4 says a template-barred or full block is "shown disabled" and that "`targets()` gives the reasons as today". It doesn't.
`lib/changeTo.mjs:196-205` returns `string[]` and filters such blocks out, with no reasons. `src/MarkdownEditor.tsx:2027-2041` only
builds the submenu from that list. Fix: `targets()` returns every type with `{ type, enabled, reason }`, with reason texts (en-US and
da-DK), listed in batch (a).

B2. Section 4 Cards and Carousel: "Page link: Whole card" with "Buttons: Action area" contradicts M3 Cards, Accessibility ("An action
shouldn't be placed on an actionable surface"). Today `theme/blocks/cards/LinkCards.tsx:113-122` makes a card with `href` one link with
no buttons. Fix: write the same rule into section 4.

B3. Image grid's stored form (`picked: [{ image, alt }]`, `src/standard/imagegrid/index.tsx:46-58`) is left out of the migration;
section 5 does not say what a change into an Image grid sets, nor what a tile shows for an item with nothing visual. Fix: add them.

### Majors

M1. Tests 8, 10, 11, 12, 14, 15, 19 have no address in Where; tests 10, 11, 12, 14, 15, 16, 19 have no Do (`.claude/skills/qa/SKILL.md`,
section 2).

M2. Test 7 cannot be run: one List row cannot get a subhead from Cards and a price from Price cards; its Where is the site while its Do
is in the editor. Fix: split it.

M3. Test 13 expects the columns "Name, Text, Price, Unit" while section 5.3 makes a Table with no header row.

M4. Test 20 runs the wrong way round (a Steps block never had a List's icons) and has no address.

M5. Test 2's "Developer view of the file" does not exist in the editor; the demo editor's saves stay in the browser. Fix: test it in
`lib/migrate-items.test.mjs`, drop the test.

M6. Section 7 cites `docs/app-contract.md:139`, which is about import specifiers; `THEME_API`/`APP_API` are in `lib/contracts.mjs`, and
0.19.10 already raises them to 9, so batch (a) would make 10, one version after Venus and the store apps ship for 9.

### Nits

- §5 cites `src/MarkdownEditor.tsx:2013-2075`; the Change to code is 2009-2041.
- §5.1: `CHANGE_TYPES` already holds `list`, `expand`, `steps`, `cards`, `table`; say what it adds.
- §3: the item key `media` and the block prop `media` of Cards and Carousel share a name; say so.
- §3: say what the avatar shows with no headline.
- §6.4: `itemOfEntry` starts at `src/standard/rows/rows.mjs:35`; `view.ts:25-32` is `sourceItems`; Testimonials use `name` as title.
- §6.4: the Cookie list reading items goes beyond decisions 1 to 9.
- Test 6: "List's Expandable list" should be "Expandable list".
- Test 1: name the Preview it compares with.
- Test 17: say which Image grid.
- §8: note that a List row with a page link keeps a trailing icon button outside the link.
- No plan for 0.19.11 or 0.19.12 exists in `docs/superpowers/plans`.

### Questions for the owner

1. Link and buttons on one List row.
2. The Table's header after Change to.
3. A second contract raise.
