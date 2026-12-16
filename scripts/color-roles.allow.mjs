const REST =
  'to fix in the last batch (the rest of the colour allowlist, section colours spec batch 3): a role or an M3 opacity token instead of the mix';
const CONTAINERS =
  "the five surface containers in a section on a colour are the section's container tinted towards its on-colour, so a card on it keeps the contrast of the pair (Material 3 roles: on X container is the pair of X container) whichever way the container goes in dark mode; Material 3's 2025 colors make some containers bright in dark mode. No role gives a neutral card on an X container with a guaranteed pair";
export const allow = [
  { file: 'theme/styles/tokens/material/sys.css', rule: 'role-redeclare', max: 12, why: CONTAINERS },
  { file: 'theme/styles/tokens/material/sys.css', rule: 'section-roles', max: 15, why: CONTAINERS },
  { file: 'src/editor.css', rule: 'mix', max: 5, why: REST },
  { file: 'src/pagePreview.tsx', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/blocks/panel.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/blocks/prose.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/reset.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/tokens/material/comp/bottom-sheet.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/tokens/material/comp/card.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/tokens/material/comp/fab.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/tokens/material/comp/list.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/tokens/ui/comp/menu.css', rule: 'mix', max: 2, why: REST },
  { file: 'theme/styles/ui/bottom-sheet.css', rule: 'mix', max: 2, why: REST },
  { file: 'theme/styles/ui/buttons.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/ui/chips.css', rule: 'mix', max: 2, why: REST },
  { file: 'theme/styles/ui/dialog.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/ui/lightbox.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/ui/menus.css', rule: 'mix', max: 3, why: REST },
  { file: 'theme/styles/ui/navigation-drawer.css', rule: 'mix', max: 3, why: REST },
  { file: 'theme/styles/ui/navigation-rail.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/ui/search.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/ui/side-sheet.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/ui/switch.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/ui/toolbar.css', rule: 'mix', max: 1, why: REST },
  { file: 'theme/styles/ui/top-app-bar.css', rule: 'mix', max: 2, why: REST },
];
