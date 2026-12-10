# Steps

The Steps block shows numbered steps one under the other, each with a heading and a text, joined by a line. Type: `steps`.

## Overview

- M3 has no steps or stepper component: its component list holds none. The theme draws the block itself, as an ordered list of numbers with text beside them. M3 is silent, so nothing here deviates from it [M3: components, the list; skill `material-3`, rule 3; `scripts/demo-blocks.mjs` `blockPages.steps.via` `'<ol'`].
- Contract: `src/standard/steps/` (`index.tsx`, `view.ts`, `load.ts`). Look: `theme/blocks/steps/View.tsx` and `StepList.tsx`. The editor and the site draw the same view, made from the fields alone [`src/standard/steps/view.ts`; `src/standard/steps/load.ts`]. How the files fit: [definition.md](definition.md).
- Group *Insert › lists*, icon `format_list_numbered`. Each step's heading and text are typed where they stand. The block has no sheet and no *Block settings* [`src/standard/steps/index.tsx` `inline`; owner, 26 Nov 2026: "from now on always inline editing where it makes sense"].
- The block has no heading, label or intro of its own: they are the text's [`theme/blocks/steps/View.tsx`, header comment].
- Steps is not on the shared item. A step keeps `title` and `text`; Change to moves them to and from `headline` and `supportingText` [owner, 3 Dec 2026, decision 3: Steps "stays out of the shared item" and "stays in Change to"; `specs/2026-12-03-shared-item-design.md` §5, point 2].
- The demo shows it on `/blocks/steps/` [`scripts/demo-blocks.mjs` `blockPages`].

## Fields

One field, `items`, a list of steps. Each step has:

| Field | Values | Default | Notes |
| :--- | :--- | :--- | :--- |
| `title` | text | none | Required. The step's heading, level 3. |
| `text` | text | none | The step's text, one paragraph. |

[`src/standard/steps/index.tsx`; `theme/blocks/steps/StepList.tsx`]

- **The number is not stored.** Each step's number is its place in the list. Adding, removing or moving a step renumbers the rest [`theme/blocks/steps/StepList.tsx`].
- A step without a heading or a text draws without it [`theme/blocks/steps/StepList.tsx`].
- **The block's card.** In the editor the card says each step as `1. <heading>`, separated by `·` [`src/standard/steps/index.tsx` `detail`].
- A step in the editor says its place for screen readers, "Step 2 of 4" [`src/i18n/en-US/blocks.ts` `steps.stepOf`].

## Look

- Markup: an `ol` with one `li` for each step. The number is drawn in a `span` that screen readers skip, because the list already numbers the steps [`theme/blocks/steps/StepList.tsx`; MWG: `html`, "use `<ul>`, `<ol>`, and `<dl>` elements for list content"].
- Classes: `mo-block-steps` on the list (in the text it takes `mo-is-in-text`), `mo-block-steps__step` on each step and `mo-block-steps__step-number`, `__step-body`, `__step-title` and `__step-text` for its parts [`theme/blocks/steps/StepList.tsx`; `docs/class-names.md`].
- **The number.** A 3 rem circle (`--mo-sys-shape-corner-full`) with the number in title medium, in tabular figures. A theme sets its colours through `--mo-comp-block-accent` and `--mo-comp-block-on-accent`; Material paints the circle *Surface container high* with *Primary* text [`theme/styles/blocks/steps.css`; `theme/styles/material/block-looks.css`].
- **The line.** A 1 px line in `--mo-comp-block-line` joins each number to the next and stops at the last. The steps are `--mo-comp-block-step-gap` apart (2.5 rem) [`theme/styles/blocks/steps.css`; `theme/styles/tokens/blocks/sys.css`].
- **The text.** The heading is title large, level 3. Its first line is centred on the number [`theme/styles/blocks/steps.css`].
- **Width.** The list is at most `--mo-comp-block-list-measure-max` wide, the text's measure [`theme/styles/blocks/steps.css`].
- A theme sets the tokens above on `.mo-block-steps` and draws the same markup; it never changes what the block stores [`docs/css-tokens.md`; skill `theme`].

## Guidelines

- **One action for each step.** A step has a short heading and, if it needs one, a short text [`src/standard/steps/index.tsx`, header comment: "numbered steps with a heading and a text"].
- **Use steps for an order.** The numbers say a sequence; where the order does not matter, use [list.md](list.md) [`theme/blocks/steps/StepList.tsx`, the `ol`].
- **Typed where it stands.** The block has no sheet: type the heading and text on the step [owner, 26 Nov 2026; `src/standard/steps/index.tsx`].
- Write by M3's word choice [CLAUDE.md, *Word choice*].

## Accessibility

No rule until the base theme (CLAUDE.md, *Accessibility: not a rule until the base theme*).

## Code differs

- **A comment in Material's look.** `theme/styles/material/block-looks.css` says the numbers are "in the primary container"; the rule sets *Surface container high* and *Primary*. The page states the rule [`theme/styles/material/block-looks.css`].

Checked: 10 Dec 2026 · M3: https://m3.material.io/components (no steps or stepper component) · MWG: `html` (ordered lists) · Every site: gets the same numbered list; a theme sets the number's and the line's tokens and may draw the numbers its own way.
