# Notice

The Notice block shows a short message to visitors in a box in the text, and can stop showing it at a date and time. Type: `notice`.

## Overview

- Built of the theme's `Card`, as M3's filled card, with the text as the card's supporting text [`theme/blocks/notice/View.tsx`; M3: components/cards/overview, "Three variants: elevated, filled, outlined"].
- M3 has no notice or banner component: its component list holds none. The nearest M3 pattern is the card, which "display[s] content and actions about a single subject" [M3: components, the list; components/cards/overview; skill `material-3`, rule 3].
- Contract: `src/standard/notice/` (`index.tsx`, `view.ts`, `load.ts`) and `lib/notice.mjs` (the time). Look: `theme/blocks/notice/View.tsx`. How the files fit: [definition.md](definition.md).
- Group *Insert › banners*, icon `info`. The text is typed where it stands; *Show until* is in the block's settings [`src/standard/notice/index.tsx` `inline`; owner, 26 Nov 2026: "from now on always inline editing where it makes sense"].
- The block has no heading or intro. It is one message [`src/standard/notice/index.tsx`, `fields`].
- The demo shows it on the Cards page, `/blocks/cards/` [`scripts/demo-blocks.mjs` `blockPages`, `cards.types`].

## Fields

| Field | Values | Default | Notes |
| :--- | :--- | :--- | :--- |
| `text` | Markdown text | none | Required. |
| `until` | a date and time | none | *Show until*. Empty: always shown. |

[`src/standard/notice/index.tsx` `fields`; `src/i18n/en-US/blocks.ts` `notice`]

- **The text is inline.** Bold, italic and links as written, in one paragraph of the card. [`src/standard/notice/view.ts`, header comment; `lib/inline`, `lib/markdown`].
- **The block card.** In the editor the card says the text (cut at 140 characters) and, with `until`, `Shown until <date> at <time>`, or `No longer shown (until <date> at <time>)` once it has passed. A notice that is over is greyed [`src/standard/notice/index.tsx` `detail`, `over`; `src/i18n/en-US/blocks.ts`].
- **When it goes.** A notice whose time has passed is left out when the site is built. A script right after the box removes it in a browser where the time has come since the build, so it goes at the time without a new build [`src/standard/notice/load.ts`; `lib/notice.mjs`].
- A notice without `until` sends no script [`src/standard/notice/load.ts` `after`].

## Look

- Classes: `mo-block-notice` on the card, with the card's `mo-card mo-is-filled`. A notice in the text takes `mo-is-in-text`. The root is an `aside` [`theme/blocks/notice/View.tsx`; `src/standard/view.tsx` `useInText`].
- The text takes body large, as the card's supporting text, in the colour of the card's content [`theme/styles/blocks/steps.css`; `theme/styles/tokens/material/comp/card.css`].
- The container colour is the filled card's token `--mo-comp-filled-card-container-color`, set on `.mo-block-notice` [`theme/styles/tokens/material/comp/card.css`].
- **An accent edge.** A theme may draw a 4 dp edge in `--mo-comp-block-accent` along the start of the box; the base rule does, Material's look removes it [`theme/styles/blocks/steps.css`; `theme/styles/material/block-looks.css`].
- Colours and the card's states are the Card's M3 tokens (`--mo-comp-filled-card-*`) [`docs/css-tokens.md`; M3: components/cards/specs, Filled card].

## Guidelines

- **One subject.** A notice says one thing, in one or two sentences. Use a card's content for more [M3: components/cards/guidelines, Usage, "Use a card to display content and actions on a single topic"].
- **Keep it short and active.** Word it by M3's word choice [CLAUDE.md, *Word choice*].
- **Use `until` for what ends.** A holiday closing or a campaign gets a time, so it leaves by itself [`lib/notice.mjs`, header comment].
- **No action inside.** A notice has no button. A link in the text is the only action; M3: "There can be a link in the supporting text on a card" [M3: components/cards/guidelines, Actions, Linked text].
- **Use the theme's `Card`.** Never write the box's markup or CSS [skill `developer`, *The hard rule*].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

## Code differs

- **Container colour.** M3 prints the filled card's container as *Surface container highest*. The notice paints *Surface container high* (`--mo-sys-color-surface-container-high`), and `docs/material-deviations.md` records no deviation for it [M3: components/cards/specs, Filled card, Container; skill `material-3`, rules 5 and 6; `theme/styles/tokens/material/comp/card.css`].

## Open

- **The time zone of `until`.** The code reads and shows `until` in Danish time (`Europe/Copenhagen`, `lib/notice.mjs`, `src/standard/notice/index.tsx`). No decision says whether every site uses Danish time or the site's own zone, so the page does not say it.
- **An inline script on a site.** The notice's removal script is inline. MWG, `security`, says inline scripts need a nonce or hash under a Content-Security-Policy; no decision says whether a site has one.

Checked: 10 Dec 2026 · M3: https://m3.material.io/components/cards/overview, /specs, /guidelines, /accessibility; https://m3.material.io/components · MWG: `html` (landmarks: `aside`), `security` (inline scripts) · Every site: gets the same box and rules; a theme sets the card's tokens and may draw an accent edge.
