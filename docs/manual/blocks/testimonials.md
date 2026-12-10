# Testimonials

The Testimonials block shows what people say about the site's owner: each testimonial's name, an image, a short introduction and the whole text. Type: `testimonials`.

## Overview

- The block reads the site's testimonials, a list of its own (*Lists › Testimonials*). It stores no testimonial, only which ones to show and how [`src/standard/testimonials/index.tsx`, header comment; `src/standard/testimonials/list.ts`].
- It stays a standard block, with its list a content type of the site [owner, 5 Dec 2026: "keep aa block", confirmed the same day as "keep them standard blocks"; `specs/2026-12-05-1-0-contract-settlement-design.md` §2.3].
- Two looks are built: cards to leaf through, drawn by the theme's `Carousel` of outlined `Card`s, and a list, drawn by the theme's `List` and `ListItem` [`theme/blocks/testimonials/Slider.tsx`, `Testimonial.tsx`, `List.tsx`; M3: components/carousel/overview; M3: components/lists/specs].
- Contract: `src/standard/testimonials/` (`index.tsx`, `list.ts`, `view.ts`, `load.ts`, `shared.ts`) and `src/standard/columns.ts`. Look: `theme/blocks/testimonials/` (`View.tsx`, `Slider.tsx`, `List.tsx`, `Testimonial.tsx`, `script.ts`). How the files fit: [definition.md](definition.md).
- Group *Insert › content*, icon `format_quote`. *Block settings* holds every choice below; *Edit testimonials* opens the list [`src/standard/testimonials/index.tsx`].
- The block has no heading, label or intro of its own: they are the text's (see *Open*).
- The demo shows every look and choice on `/blocks/testimonials/` [`scripts/demo-blocks.mjs` `blockPages`].

## Fields

Block fields:

| Field | Values | Default | Notes |
| :--- | :--- | :--- | :--- |
| `layout` | `cards`, `list` | `cards` | *Layout*: *Cards* leaf through, *List* shows the whole text. |
| `filter` | on, off | on | *Buttons with tags*: filter chips over the list. Only with `list`. |
| `columns` | on, off | on | Only with `list`. On: as many columns as the list's own width fits. Off: one column. |
| `show` | `all`, `categories`, `front`, `picked` | `categories` | *Which testimonials*: *All*, *With tags*, those marked *Show on the home page*, *Selected*. Required. |
| `categories` | tags of the site | none | *Tags*. Only with `categories`. Empty: every testimonial. |
| `picked` | testimonials of the list | none | *Testimonials*. Only with `picked`, in the order picked. |

[`src/standard/testimonials/index.tsx`; `src/standard/columns.ts`; `src/i18n/en-US/blocks.ts` `testimonials`]

A testimonial, one file of the list [`src/standard/testimonials/list.ts`]:

| Field | Values | Notes |
| :--- | :--- | :--- |
| `name` | text | Required. Names the file. |
| `image`, `alt` | an image of the site, its alternative text | Optional. Without an image the name's first letter stands in. |
| `context` | text | *Introduction*: who the person is. |
| `quote` | text | *Testimonial*. Required. A blank line starts a new paragraph. |
| `categories` | tags of the site | The tags the filter and `categories` use. |
| `frontPage` | on, off | *Show on the home page*. On by default. |

- **Tags on the cards.** A tag shows on a card unless the block picks by tags (then they are the same on every card). A list of all shows them [`src/standard/testimonials/index.tsx` `tagsShown`].
- **Shared texts** (*Blocks › Testimonials*): `more` and `less`, up to 30 characters each, the buttons that unfold a long testimonial and fold it again. They start as *Read more* and *Show less* in the site's language [`src/standard/testimonials/shared.ts`].
- **A tag's page.** A tag with a page of its own is a link on the card [`src/standard/testimonials/load.ts`; `theme/blocks/testimonials/Testimonial.tsx`].
- **No testimonial.** The site shows nothing; the editor shows a note [`theme/blocks/testimonials/Slider.tsx`, `List.tsx`].

## Look

- Classes: `mo-block-testimonials` on the list's root, `mo-block-testimonials__testimonial` on a card (`__testimonial-<part>` on its parts), `__testimonial-rows` on the list, `__filters` on the chips' row. A block in the text takes `mo-is-in-text` [`theme/blocks/testimonials/`; `docs/class-names.md`].
- **Cards.** One testimonial is one outlined card, a `figure`: a large quotation mark, its tags as chips, the text in a `blockquote`, then the image (round) or the theme's mark and the name in the `figcaption`. With one testimonial the block is that card. With more, the cards sit in the theme's Carousel [`theme/blocks/testimonials/Testimonial.tsx`, `Slider.tsx`; M3: components/cards/overview, "Cards display content and actions about a single subject"; M3: components/carousel/guidelines, Usage].
- **Long text.** A text longer than seven lines is cut, and the button *Read more* unfolds it in place. The button shows only on a text that is cut; without script the whole text shows [`theme/blocks/testimonials/script.ts`; `theme/styles/blocks/testimonial.css`; M3: components/cards/guidelines, "Don’t scroll within a card to reveal information"].
- **List.** One row per testimonial: the image or the name's first letter as a leading avatar, the introduction as the overline, the name as the label text, the whole text as the supporting text and the tags as trailing text [`theme/blocks/testimonials/List.tsx`; M3: components/lists/specs, Anatomy].
- **Filter.** With two tags or more, filter chips sit over the list: *All*, then one chip per tag. A chip shows only the testimonials with its tag. On the site a script does this; without script every testimonial shows and the chips are hidden. Each testimonial has an anchor, so a link elsewhere reaches it [`theme/blocks/testimonials/List.tsx`, `script.ts`; M3: components/chips/guidelines, Filter chips].
- **Columns.** With `columns` on, the rows sit in as many columns as the list's own width fits; with it off, in one [`theme/styles/blocks/text-section.css`; `src/standard/columns.ts`].
- Colours, shapes and states are the Card's, List's and Chip's M3 tokens; the block's own parts read the theme's context tokens [`docs/css-tokens.md`; CLAUDE.md, *Colours in editor-drawn block parts*].

## Guidelines

- **Pick by tag or by hand.** Use `categories` for one subject's testimonials, `front` for the ones the home page shows, `picked` for a fixed few [`src/standard/testimonials/index.tsx` `chosen`].
- **Cards for a few short ones, the list for many or long ones.** The list shows the whole text and can be filtered by tag [`theme/blocks/testimonials/List.tsx`; `src/i18n/en-US/blocks.ts` `layoutHint`].
- **Keep the visual and the name in the same place** in every card and every row [M3: components/lists/guidelines, "Place supporting visuals and primary text in the same position in each list item"].
- **Use the theme's `Card`, `Carousel`, `List` and `Chip`.** Never write the cards' or rows' markup or CSS [skill `developer`, *The hard rule*].
- **A theme draws every look.** A theme's own `View.tsx` for Testimonials keeps what the view stores and says [`src/standard/themeBlocks.ts`; skill `theme`].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*). The carousel's roles and the chips' names stay as built.

## Code differs

- **Looks.** The decision gives Testimonials three looks, stored in `style`: `list`, `cards` and `carousel` (default), each drawn by the shared view of that block, with no Change type. *Cards* is the Cards block's view, *Carousel* the Carousel block's view (M3's Carousel, priority 1), and the tag filter shows only in the list look. The code has two, `cards` and `list`, in `layout`, and *cards* is Testimonials' own slider with its own card [owner, 3 Dec 2026, decision 10: "Testimonials is a dynamic block, which means that dynamic blocks also should be able to change looks", "Yes, in 0.19.12"; `specs/2026-12-03-shared-item-design.md` §13, points 1 to 3; `specs/2026-12-05-1-0-contract-settlement-design.md` §2.2].
- **Older stored form.** `layout: 'slider'` is read as `cards` (`FORMER` in `lib/blocks.mjs`). The decision keeps no reader of an older form [CLAUDE.md, *No backwards compatibility, no fallback*].
- **Row height.** The list sets every row to three lines with an introduction and two without (`lines={t.context ? 3 : 2}`, `List.tsx`). The decision sizes a row by its tallest element [`plans/2026-12-04-token-pattern.md`, *Three questions … answered by Material 3*, 1; M3: components/lists/overview, "The tallest element within a list item determines the list item's height"].
- **The carousel's page indicator.** `Slider.tsx` gives the carousel an indicator for each card. The page [carousel.md](carousel.md) lists the dots as open.
- **Words.** The code's comments say *front page*; the editor's texts say *home page*. The page uses the editor's.

## Open

- **A heading and intro.** `src/standard/testimonials/index.tsx` lists `heading` and `intro` as inline fields and says they are typed above the testimonials, while the view draws none and the block's comment says the head is the text's. No decision says which holds, so the page says only that the text holds the heading.
- **The long text's cut.** The cut after seven lines is set in the code (`calc(1.625em * 7)`, `testimonial.css` and `Testimonial.tsx`) and is the only place that says it. No decision names the number.
- **The mask on a cut text.** `docs/material-deviations.md` CS7 (13 Nov 2026) records the fade at the bottom of a cut text as a fixed `#000` alpha mask; no decision on or after 21 Nov 2026 keeps or removes it [`docs/material-deviations.md` CS7; skill `material-3`, rule 6].

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/carousel/overview, /specs, /guidelines, /accessibility; https://m3.material.io/components/cards/overview, /specs, /guidelines, /accessibility; https://m3.material.io/components/lists/guidelines; https://m3.material.io/components/chips/guidelines · MWG: carousel (not applied to a page decision: the carousel is the theme's) · Every site: gets the same two looks over its own testimonials and tags; a theme changes a card or a row through the Card, List, Chip and Carousel tokens and `theme/blocks/testimonials/`.
