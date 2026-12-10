# What a block is

A block is a part a writer puts in a page's text. The standard blocks come with the CMS and work on every site without an app; an app brings blocks of its own.

## Overview

- Every standard block has a **contract** in `src/standard/<type>/` and a **look** in `theme/blocks/<type>/`. The contract says what the block stores and shows; the look draws it [CLAUDE.md, *The standard blocks*; `src/standard/view.tsx`].
- The list of standard blocks is `editorBlocks()` in `scripts/demo-blocks.mjs`; [index.md](index.md) lists their pages [CLAUDE.md, *The standard blocks*].
- A theme has no blocks of its own: it draws the standard ones (`theme/blocks/<type>/View.tsx`, registered by `src/standard/themeBlocks.ts`). An app brings its own blocks and never a new standard one [CLAUDE.md, *The standard blocks*: "A theme styles every one of them; an app brings its own blocks, never a new standard one"; `src/standard/themeBlocks.ts`].
- Each block is built of the theme's Material 3 parts (`Button`, `Card`, `Carousel`, `List` …), used as they are. A block never makes a part of its own [skill `developer`, *The hard rule*].

## The contract

One folder per block, `src/standard/<type>/`, where `<type>` is the block's type (`buttons`, `cards`, `carousel`) and the name of its folder.

| File | What it holds | Source |
| :--- | :--- | :--- |
| `index.tsx` | `defineBlock({…})`: the block's name, icon, fields and what the editor does with them (below) | `src/blocks.ts` `SiteBlock` |
| `view.ts` | The block's **view**: the type of what the theme draws, and `viewOf(props, data)`, which makes it in the editor | `src/standard/view.tsx` `ViewOf` |
| `load.ts` | The same view on the site, made when the site is built: `load(props, { texts, index, path, preview, html })`. It may be asynchronous and knows the site's pages, images and targets. Null shows nothing. | `src/standard/view.tsx` `Load`, `LoadContext` |
| `shared.ts` | The block's shared texts (`defineShared`): a default text every block of the type uses until a page says another, edited under *Blocks* | `src/shared.ts`; `src/standard/cards/shared.ts` |
| `fields.ts`, `cut.mjs` … | Parts that two blocks share (the buttons' item list is used by Cards, Carousel and Price cards) | `src/standard/buttons/fields.ts` |

- **The view is the one drawing's input.** The editor and the site draw the same view with the same `View.tsx`: on the site `BlockSite.astro` loads the view and React draws it to HTML with no JavaScript sent; in the editor `registry.tsx` draws it as the block's `draw` [`src/standard/view.tsx`, header comment; `src/standard/BlockSite.astro`].
- What differs between the two is said by the shared helpers in `src/standard/view.tsx`: `useOnSite()`, `Link` (a link only on the site), `InProse`, `useInText()` [`src/standard/view.tsx`].
- A block's texts are `t.blocks.<type>.*` (the editor's, English first, Danish in the language files) and `siteT` (the site's own language) [CLAUDE.md, *English first*; `src/standard/cards/shared.ts`].

## The fields of `defineBlock`

These are the keys of `SiteBlock` today (`src/blocks.ts`).

| Key | Meaning |
| :--- | :--- |
| `type` | the folder's name; set by the loader, not written in a block |
| `label`, `hint` | the name where the block is picked, and a short line on what it is |
| `group` | its heading in *Insert* (required for a standard block) |
| `icon` | a Material Symbol by name, `materialIcon('ads_click')` [CLAUDE.md, *Icons are Material Symbols*] |
| `fields` | the editor's fields: `name`, `label`, `type` (`string`, `text`, `select`, `image`, `relation`, `list` …), `default`, `hint`, `only` (a field shows only while another has a value), `options` |
| `edit` | the screen where the block is edited when it is not its sheet |
| `inline` | which part of the block is typed where it stands (`item`, `fields`, `icon`, `onItem`, `texts`) and `inlineView`, what draws it |
| `detail`, `nameOf`, `lead`, `shown`, `preview`, `example`, `draw`, `over`, `standard`, `app` | what the card in the text says, its name for these fields, a heading written above it, whether it can be hidden, its preview, its example, its drawing, whether it has gone, and whether it is standard or an app's |

- Type what belongs to one item of a block where it stands, never in a sheet; *Block settings* holds only what applies to the whole block [owner, 26 Nov 2026: "from now on always inline editing where it makes sense"; skill `developer`, section 4, *Inline editing first*].
- A field that only applies to one choice shows only with it (`only`). A choice that M3 names takes M3's name (*Standard names*, skill `developer`, section 4).

## Classes and tokens

- A block's classes are `mo-block-<type>` on its root and `mo-block-<type>__<part>` on its parts; a state is `mo-is-<word>` and what a part holds is `mo-has-<word>` [`docs/class-names.md`; owner, 18 Nov 2026, contract 7].
- A part that no single block folder owns is its own type: `mo-block-head` (the heading every block can have, `theme/blocks/BlockHead.tsx`) and `mo-block-more` (`theme/blocks/MoreRows.tsx`) [`docs/class-names.md`].
- A block on the site stands in the text: its root takes `useInText('mo-block-<type>')`, which adds `mo-is-not-prose mo-is-in-text` on the site and nothing in the editor [`src/standard/view.tsx`].
- Every class and custom property starts with `mo-`. No utility class, `@apply`, `theme()` or `@theme` [owner, 18 Nov 2026, contract 7; `npm run check:mo-names`, `check:tailwind`].
- A hook a theme or block sets is `--mo-comp-<component>-<part>-<attribute>`; a token only one block uses is declared on that block, and every token is declared in its token file with no fallback in `var()` [`docs/css-tokens.md`; owner, 16 Nov 2026; CLAUDE.md, *No backwards compatibility, no fallback*].
- Colours come from the theme's roles and context tokens only. A block part on a Primary, Secondary or Tertiary section reads the section's remap and needs no rule of its own [CLAUDE.md, *Colours in editor-drawn block parts*].

## What a theme may change

- The look of every standard block: `theme/blocks/<type>/View.tsx` and the CSS and token files it uses. It gives the same view a different drawing; it never changes what the contract stores [`src/standard/themeBlocks.ts`; skill `theme`].
- Its own tokens, set on the block's or the part's selector, never a current-value token (`--mo-comp-…-paint-…`) [`docs/css-tokens.md`; skill `theme`].
- It styles every standard block, so a block never lacks a look on a site [CLAUDE.md, *The standard blocks*].

## What an app brings

- Blocks in `src/apps/<app>/blocks/<type>/`: `index.tsx` (`defineBlock`), `View.tsx`, `viewOf.ts`, `load.ts` and, for a block typed in place, `Inline.tsx` [`docs/app-contract.md`, *Blocks typed in place*].
- An app draws with the theme's parts only (`@theme/ui/…`, `@theme/blocks/…`) and never adds a block to the standard list [`docs/app-contract.md`, *The theme's UI components by name*; CLAUDE.md, *The standard blocks*].

## Code differs

- **Key names.** The decision gives a block WordPress's names: `label` becomes `title`, `hint` `description`, `group` `category`, `written` and `former` `supports: { inserter: false }`, and adds `transforms`, `styles: [{ name, label, isDefault }]` (stored in the prop `style`) and `parts` [owner, 3 Dec 2026, decisions 11 and 12, `specs/2026-12-03-shared-item-design.md` §12]. The code still has `label`, `hint`, `group`, `written`, `former`, and none of the added keys. The page above lists today's keys.
- **`design` is `style`.** Cards, Carousel, List and Expandable list store the choice of outlined, filled or elevated in `design`; the decision stores it in `style` [same spec, §12].
- **No old forms.** The code still reads older stored forms (`kindOf` in `src/standard/buttons/view.ts`, `layoutOf` in `src/standard/carousel/view.ts`, `FORMER` in `lib/blocks.mjs`, the former `checklist` block); the decision keeps none [owner, 3 Dec 2026: "no fall back in code eg aliases"; CLAUDE.md, *No backwards compatibility, no fallback*].

Checked: 10 Dec 2026 · M3: none (the page decides no look) · MWG: not retrieved (the command was refused) · Every site: gets the same contract, view and classes; a theme changes only the look of the standard blocks and an app adds blocks of its own.
