# Material 3

Morpheme's components, names, and tokens build on Material 3, and Morpheme's design is its own

- Components and their variants take Material 3's names, like `FilledCard`
- Tokens take Material 3's token names, with `md.` changed to `--mo-`
- Every theme fills the same tokens, so any theme works with every component
- These pages describe Morpheme, and m3.material.io holds Material 3's own guidance

## Names

Material 3 gives Morpheme a shared vocabulary. If you or your AI know Material 3, you already know the names:

| What | Example |
| :--- | :--- |
| A component and its variant, in `componentType` | `OutlinedCard`, `PrimaryTabs` |
| A CSS class | `mo-card--outlined`, `mo-sheet mo-sheet--side` |
| A token | `--mo-sys-color-primary`, `--mo-comp-outlined-card-container-color` |

A class is built from the component's token name, in BEM:

- **The component:** `md.comp.nav-rail` becomes the class `mo-nav-rail`, with the tokens `--mo-comp-nav-rail-*`
- **A variant:** `md.comp.sheet.side` becomes `mo-sheet mo-sheet--side`, and a variant with tokens of its own, `md.comp.outlined-card`, becomes `mo-card mo-card--outlined`
- **A part:** `md.comp.rich-tooltip.subhead` becomes `mo-rich-tooltip__subhead`

[Naming conventions](../develop/naming.md) has the rules for classes, states, data, and terms.

When Material 3 has no component for something, like the footer or steps, Morpheme builds it from Material 3's parts and tokens and gives it a name of its own.

## Read more

- [Naming conventions](../develop/naming.md), for the rules every name follows
- [Design tokens](design-tokens.md), for how each `--mo-` token is named
- [Layout](layout/layout-overview/overview.md), for the scaffold, the grid, and breakpoints
- [Material Design 3](https://m3.material.io), for how each component looks and when to use it

## What's missing

None.

## Open questions

None.
