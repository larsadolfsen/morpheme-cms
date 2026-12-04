// The mixes of a colour role that are not Material 3's yet (check:color-roles, spec docs/superpowers/specs/2026-11-20-section-colours-design.md).
// One entry per file and rule: how many findings the file may have now (`max`), never more, and why. A fix lowers `max` or removes the entry,
// and an entry that no longer matches fails, so the list only shrinks. Empty at release (plan 2026-11-20-0-19-5-material-3-tokens.md, batch 8).
const REST =
  'to fix in the last batch (the rest of the colour allowlist, section colours spec batch 3): a role or an M3 opacity token instead of the mix';
// The `paint-mix` entries (a color-mix() in a property that paints) start at the counts of 4 Dec 2026 (plan 2026-12-04-token-pattern.md, step 6.2)
// and only shrink: step 6.3 moves each mix into a token.
const PAINT =
  'to fix in step 6.3 of 0.19.10 (token pattern, rule 2): write the mix as the value of a --mo-… token and read that token in the property';
export const allow = [
  { file: 'src/editor.css', rule: 'mix', max: 3, why: REST },
  { file: 'theme/styles/tokens/material/comp/bottom-sheet.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/tokens/material/comp/card.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/tokens/material/comp/fab.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/tokens/material/comp/list.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/tokens/ui/comp/bottom-sheet.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/tokens/ui/comp/chip.css', rule: 'mix', max: 4, why: REST },
  { file: 'theme/styles/tokens/ui/comp/dialog.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/tokens/ui/comp/lightbox.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/tokens/ui/comp/menu.css', rule: 'mix', max: 3, why: REST },
  { file: 'theme/styles/tokens/ui/comp/navigation.css', rule: 'mix', max: 3, why: REST },
  { file: 'theme/styles/tokens/ui/comp/search.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/tokens/ui/comp/side-sheet.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/tokens/ui/comp/toolbar.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/tokens/ui/comp/top-app-bar.css', rule: 'mix', max: 2, why: REST },
  { file: 'src/editor.css', rule: 'paint-mix', max: 3, why: PAINT },
  { file: 'src/pagePreview.tsx', rule: 'paint-mix', max: 1, why: PAINT },
  { file: 'src/ui.tsx', rule: 'paint-mix', max: 1, why: PAINT },
  { file: 'theme/styles/blocks/panel.css', rule: 'paint-mix', max: 1, why: PAINT },
  { file: 'theme/styles/blocks/person-facts.css', rule: 'paint-mix', max: 3, why: PAINT },
  { file: 'theme/styles/blocks/prose.css', rule: 'paint-mix', max: 1, why: PAINT },
  { file: 'theme/styles/material/buttons-chips.css', rule: 'paint-mix', max: 3, why: PAINT },
  { file: 'theme/styles/material/fields.css', rule: 'paint-mix', max: 2, why: PAINT },
  { file: 'theme/styles/material/icon-buttons.css', rule: 'paint-mix', max: 3, why: PAINT },
  { file: 'theme/styles/material/navigation.css', rule: 'paint-mix', max: 2, why: PAINT },
  { file: 'theme/styles/reset.css', rule: 'paint-mix', max: 1, why: PAINT },
  { file: 'theme/styles/tokens/ui/comp/button.css', rule: 'paint-mix', max: 2, why: PAINT },
  { file: 'theme/styles/ui/button-groups.css', rule: 'paint-mix', max: 1, why: PAINT },
  { file: 'theme/styles/ui/buttons.css', rule: 'paint-mix', max: 8, why: PAINT },
  { file: 'theme/styles/ui/chips.css', rule: 'paint-mix', max: 1, why: PAINT },
  { file: 'theme/styles/ui/navigation-drawer.css', rule: 'paint-mix', max: 2, why: PAINT },
  { file: 'theme/styles/ui/pickers.css', rule: 'paint-mix', max: 3, why: PAINT },
  { file: 'theme/styles/ui/scroll-field.css', rule: 'paint-mix', max: 2, why: PAINT },
  { file: 'theme/styles/ui/switch.css', rule: 'paint-mix', max: 1, why: PAINT },
  { file: 'theme/styles/ui/toolbar.css', rule: 'paint-mix', max: 6, why: PAINT },
];
