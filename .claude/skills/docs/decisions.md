# Owner decisions for morpheme.dev

The owner made these decisions on 2026-12-11. Every session that writes, reviews or tests a page in `docs/` follows them. A later decision from the owner replaces the one it contradicts. The quotes are the owner's own words.

## Sources

| Area | Follows | Owner's words |
| :--- | :--- | :--- |
| Data: content, component data and stored fields | schema.org | "Data uses schema" |
| CSS and what a person sees | Material 3 | "Css and what the user see uses md3" |
| Code examples: HTML, CSS and client-side JavaScript | Google's Modern Web Guidance | "Code uses web guidamce" |

## What the docs describe

- The docs match Material 3. They describe every Material 3 component, style and layout, and how Morpheme implements each one. Owner: "I want all md3. Components, styles and layouts documented including how they should be implemented in morpheme."
- The data model is documented as the target: schema.org's model, even where the code still stores other names. Where the code differs, the page says so in a note at the bottom. Owner: "I want the schema data model to be documented."
- Never invent a feature that Material 3 or Morpheme doesn't have. Owner: "You are only allowed to document features already in morpheme and not to invent you own eg expressive list".
- No Expressive list page. Owner: "it is not a md3 list".
- Price cards and testimonials are not Material 3 components. They get no pages. Owner: "The only components not md3 is price and testimonials. Ignore those."
- A grid is a layout in Material 3, not a component, so it belongs under layouts. Owner: "Grid is not a component in md3 but under layouts."

## Data model

- Every block is a list of data: a schema.org `ItemList` whose items are in `itemListElement`. Owner: "It is a list of data".
- The style or layout a writer chooses for a block is stored in the field `variant`. Owner: "Let's use variant". schema.org has no term for it, so `variant` is an approved deviation from schema.org.
- A `variant` value is Material 3's name for that variant. The variant stored as empty is called `outlined`. Owner: "unset should be called outlined."
- A variant can have its own component in the code because people use it differently, for example the baseline list and the segmented list. It is still a variant of the same component: one component folder in the docs, one value of `variant`, and one page per variant. Owner: "variants eg. Basic and segmented lists may have a unique components because of user behavior, but still be variants".
- The docs move to schema.org's names, not the code's older names. Owner: "We will change towards schema instead of the old names."

## Names

- Components, variants and CSS classes use Material 3's names. Owner: "We follow md3 names om components. Look them up".
- Tokens use Material 3's token names with only the prefix changed: `md.sys.color.primary` is `--mo-sys-color-primary`, and `md.comp.elevated-card.container.color` is `--mo-comp-elevated-card-container-color`. Owner: "We follow md3 token names" and "We just change the prefix".

## Checking

- Every session started for the docs checks the pages against Material 3: it reads the live m3.material.io tabs and lists each departure. Owner: "The documentation should comply with md3 all was sessions you start must check this."
- Every QA checks Material 3 compliance. Owner: "All qa. Sessions you start check if we comply with md3".

## Questions and problems

- When something is wrong or unclear, add a note at the bottom of the page it concerns, under the heading `## Notes`. Don't hold the work for an answer. Owner: "If something is wrong or you have a question add a note at the bottom of the documentation".

## Who decides

- There is no Project Lead. The project manager answers to the owner. Owner: "There is no PL. You answer only to me".
