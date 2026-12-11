# Decisions

Morpheme follows schema.org for data, Material 3 for everything a person sees, and Google's Modern Web Guidance for code, and this page lists the decisions that apply them.

```block
"@type": ItemList
view: cards
variant: filled
itemListElement:
  - name: Fast
    description: Static pages served from the edge.
```

## Sources

| Area | Source |
| :--- | :--- |
| Data: content, component data and stored fields | [schema.org](https://schema.org) |
| CSS and what a person sees | [Material 3](https://m3.material.io) |
| Code: HTML, CSS and client-side JavaScript | Google's Modern Web Guidance |

## What these pages describe

- Every Material 3 component, style and layout, and how Morpheme implements each one.
- The data model as schema.org describes it. Where the code still stores other names, the page says so in a note at the bottom.
- Only features that Material 3 or Morpheme has. Nothing is invented. There is no Expressive list page, because Material 3 doesn't offer the Expressive list on the web.
- Price cards and testimonials are not Material 3 components, so they have no pages.
- A grid is a layout in Material 3, not a component, so it is described under layouts.

## Data model

- Every block is a list of data: a schema.org `ItemList`, with its items in `itemListElement`.
- The style or layout a writer chooses for a block is stored in `variant`. schema.org has no term for it, so `variant` is Morpheme's own field.
- A `variant` value is Material 3's name for that variant. The variant stored as empty is called `outlined`.
- A variant can have its own component in the code because people use it differently, for example the baseline list and the segmented list. It is still a variant of the same component: one component, one value of `variant`, and one page per variant.

## Names

- Components, variants and CSS classes use Material 3's names.
- Tokens use Material 3's token names with only the prefix changed:

| Material 3 token | CSS custom property |
| :--- | :--- |
| `md.sys.color.primary` | `--mo-sys-color-primary` |
| `md.comp.elevated-card.container.color` | `--mo-comp-elevated-card-container-color` |

## Notes

- `foundations/design-tokens.md` still names tokens without `sys` and `comp`, for example `--mo-color-primary`. The decision above replaces that. A later change updates that page and `.claude/skills/material-3/SKILL.md`.
