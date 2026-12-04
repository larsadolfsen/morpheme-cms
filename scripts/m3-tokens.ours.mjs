// The `--mo-comp-*` tokens of the Material theme that map to no Material 3 token, neither by name nor by scripts/m3-tokens.renames.mjs, and so are ours (batch A of
// plans/2026-11-21-0-19-5-measured-m3-check.md). `npm run check:m3-tokens` fails on a new token of that kind that is not listed here, and on an entry here that now maps to an M3
// token or is no longer declared, so the list only shrinks: a rename-map entry or a deleted token removes its line. Each line says why M3 has no token for it;
// the generic reasons ("review in the component batch") are looked at again when the component's batch fixes its tokens. 0.20.0's scripts/m3-names.ours.mjs takes this list over.
export const ours = [
  {
    token: '--mo-comp-list-item-inset-end',
    reason:
      'The divider inset on the right of a list item (M3 Lists > Specs: 24 dp; 16 dp on the left is --mo-comp-divider-inset); M3 prints it on its specs page only, not as a token.',
  },
  {
    token: '--mo-comp-divider-inset',
    reason:
      'The inset divider\'s distance from each edge (M3 Cards, Guidelines: "inset dividers", 16 dp); md.comp.divider holds only thickness and color.',
  },
  {
    token: '--mo-comp-divider-margin-bottom',
    reason: 'M3 divider specs (Measurements): bottom margin 8dp; md.comp.divider holds only thickness and color.',
  },
  {
    token: '--mo-comp-divider-margin-right',
    reason: 'M3 divider specs (Measurements): right margin 8dp; md.comp.divider holds only thickness and color.',
  },
  {
    token: '--mo-comp-block-*',
    reason:
      "A block's own token (the blocks' look: colours, radii, gutters, widths); blocks are not M3 components (spec 2026-11-20-material-3-names-design.md, rule 4).",
  },
  {
    token: '--mo-comp-avatar-size',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-badge-major',
    reason: "The status badge of the editor's lists (ok, minor, major); not M3's badge, which is a count or dot.",
  },
  {
    token: '--mo-comp-badge-minor',
    reason: "The status badge of the editor's lists (ok, minor, major); not M3's badge, which is a count or dot.",
  },
  {
    token: '--mo-comp-badge-ok',
    reason: "The status badge of the editor's lists (ok, minor, major); not M3's badge, which is a count or dot.",
  },
  {
    token: '--mo-comp-badge-surface',
    reason: "The status badge of the editor's lists (ok, minor, major); not M3's badge, which is a count or dot.",
  },
  {
    token: '--mo-comp-badge-text',
    reason: "The status badge of the editor's lists (ok, minor, major); not M3's badge, which is a count or dot.",
  },
  {
    token: '--mo-comp-badge-unknown',
    reason: "The status badge of the editor's lists (ok, minor, major); not M3's badge, which is a count or dot.",
  },
  {
    token: '--mo-comp-sheet-bottom-scrim',
    reason: 'The scrim of this part; M3 holds one scrim role (md.sys.color.scrim) and prints no token per part.',
  },
  {
    token: '--mo-comp-button-filled-hover',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-button-font-size',
    reason:
      "A text value read from the type scale; M3 holds it as the part's composite label-text token, which the check does not compare.",
  },
  {
    token: '--mo-comp-button-group-selected-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-button-letter-spacing',
    reason:
      "A text value read from the type scale; M3 holds it as the part's composite label-text token, which the check does not compare.",
  },
  {
    token: '--mo-comp-button-outlined-surface',
    reason:
      'A colour of the part by our own name; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-button-outlined-selected-hover',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-button-text-hover',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-button-text-padding',
    reason:
      'A padding as one CSS value (block and inline together); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-button-toggle-hover',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-button-toggle-selected-hover',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-button-tonal-hover',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-button-weight',
    reason:
      "A text value read from the type scale; M3 holds it as the part's composite label-text token, which the check does not compare.",
  },
  {
    token: '--mo-comp-card-action-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-card-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-card-media-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-card-subhead-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-card-text-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-carousel-rest-strip',
    reason:
      'The 16 dp strip on each side of a carousel at rest, where no neighbour shows (owner, 29 Nov 2026); M3 prints it as a margin, not a token.',
  },
  {
    token: '--mo-comp-carousel-rest-out',
    reason:
      'How far a leaving item stands beyond the gap at rest (the strip less the gap: 8dp to 16dp); M3 prints the 8dp and 16dp, no token.',
  },
  { token: '--mo-comp-carousel-bleed', reason: 'How far a part reaches past the page margin; M3 prints no token for it.' },
  {
    token: '--mo-comp-carousel-dot-colour',
    reason: 'No M3 token of this name or role found in docs/m3-tokens/; to review in the component batch.',
  },
  {
    token: '--mo-comp-carousel-dot-selected-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-carousel-full-screen-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-carousel-large-item-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-carousel-small-item-max-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-carousel-small-item-min-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  { token: '--mo-comp-center-measure', reason: 'A layout part of the CMS (docs/theme-grid.md); M3 has no component for it.' },
  {
    token: '--mo-comp-checkbox-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-chip-hover-line',
    reason:
      "The part's outline or divider in our own words; M3 names it per state (outline, active-indicator) and the mapping is not read yet.",
  },
  {
    token: '--mo-comp-chip-hover-text',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-chip-padding',
    reason:
      'A padding as one CSS value (block and inline together); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-chip-padding-block',
    reason:
      'A padding as one CSS value (block and inline together); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-chip-selected-check',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-chip-selected-hover',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  { token: '--mo-comp-chip-set-bleed', reason: 'How far a part reaches past the page margin; M3 prints no token for it.' },
  {
    token: '--mo-comp-chip-surface',
    reason:
      'A colour of the part by our own name; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-circular-progress-indicator-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-date-picker-day-hover',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-date-picker-menu-button-text',
    reason:
      'A colour of the part by our own name; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-date-picker-range-surface',
    reason:
      'A colour of the part by our own name; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-date-picker-supporting-color',
    reason: 'No M3 token of this name or role found in docs/m3-tokens/; to review in the component batch.',
  },
  {
    token: '--mo-comp-dialog-line',
    reason:
      "The part's outline or divider in our own words; M3 names it per state (outline, active-indicator) and the mapping is not read yet.",
  },
  {
    token: '--mo-comp-dialog-scrim',
    reason: 'The scrim of this part; M3 holds one scrim role (md.sys.color.scrim) and prints no token per part.',
  },
  {
    token: '--mo-comp-fab-hover-shadow',
    reason: 'An elevation shadow; M3 has only the level in dp (the elevation tokens, specs/2026-11-20-elevation-design.md).',
  },
  {
    token: '--mo-comp-fab-menu-close-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-fab-primary-hover',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-fab-shadow',
    reason: 'An elevation shadow; M3 has only the level in dp (the elevation tokens, specs/2026-11-20-elevation-design.md).',
  },
  { token: '--mo-comp-grid-gap', reason: 'A layout part of the CMS (docs/theme-grid.md); M3 has no component for it.' },
  {
    token: '--mo-comp-icon-button-outlined-surface',
    reason:
      'A colour of the part by our own name; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-list-item-disabled-opacity',
    reason: "The part's disabled opacity as one token; M3 prints it per element and state.",
  },
  {
    token: '--mo-comp-list-item-focus-indicator-color',
    reason: 'No M3 token of this name or role found in docs/m3-tokens/; to review in the component batch.',
  },
  {
    token: '--mo-comp-list-item-focus-surface',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-list-item-hover-surface',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-list-item-icon-size',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-list-item-leading-icon-selected-color',
    reason: 'No M3 token of this name or role found in docs/m3-tokens/; to review in the component batch.',
  },
  {
    token: '--mo-comp-list-item-pressed-surface',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-list-segmented-disabled-surface',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-list-segmented-hover-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-list-segmented-hover-surface',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-list-segmented-inner-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-list-segmented-padding-inline',
    reason:
      'A padding as one CSS value (block and inline together); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-list-segmented-pressed-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-list-segmented-pressed-surface',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-list-segmented-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-list-segmented-selected-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-menu-item-hover-surface',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-menu-item-hover-text',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-menu-item-padding',
    reason:
      'A padding as one CSS value (block and inline together); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-menu-item-selected-weight',
    reason:
      "A text value read from the type scale; M3 holds it as the part's composite label-text token, which the check does not compare.",
  },
  {
    token: '--mo-comp-menu-line',
    reason:
      "The part's outline or divider in our own words; M3 names it per state (outline, active-indicator) and the mapping is not read yet.",
  },
  {
    token: '--mo-comp-menu-max-height',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-menu-max-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-menu-min-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-menu-padding',
    reason:
      'A padding as one CSS value (block and inline together); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-menu-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-nav-bar-indicator-hover',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-nav-bar-indicator-text',
    reason:
      'A colour of the part by our own name; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-nav-bar-label-selected-weight',
    reason:
      "A text value read from the type scale; M3 holds it as the part's composite label-text token, which the check does not compare.",
  },
  {
    token: '--mo-comp-nav-bar-line',
    reason:
      "The part's outline or divider in our own words; M3 names it per state (outline, active-indicator) and the mapping is not read yet.",
  },
  { token: '--mo-comp-navigation-drawer-bleed-default', reason: 'How far a part reaches past the page margin; M3 prints no token for it.' },
  { token: '--mo-comp-navigation-drawer-inset-default', reason: 'How far a part reaches past the page margin; M3 prints no token for it.' },
  {
    token: '--mo-comp-navigation-drawer-surface',
    reason:
      "The expanded rail, standard and modal: the Navigation rail page prints its Container role as Surface container (https://m3.material.io/components/navigation-rail/specs, Color); the token table prints md.comp.nav-rail.expanded.container.color as surface, the page's own colour, so the part reads this one.",
  },
  {
    token: '--mo-comp-navigation-rail-surface',
    reason:
      "The collapsed rail: the Navigation rail page prints its Container role as Surface container (https://m3.material.io/components/navigation-rail/specs, Color); the token table prints md.comp.nav-rail.collapsed.container.color as surface, the page's own colour, so the part reads this one.",
  },
  {
    token: '--mo-comp-navigation-drawer-row-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-navigation-drawer-toggle-hover',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-navigation-drawer-toggle-size',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-navigation-drawer-width-min-default',
    reason: 'How far a part reaches past the page margin; M3 prints no token for it.',
  },
  {
    token: '--mo-comp-nav-rail-expanded-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-nav-rail-indicator-hover',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-nav-rail-indicator-text',
    reason:
      'A colour of the part by our own name; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-nav-rail-label-selected-weight',
    reason:
      "A text value read from the type scale; M3 holds it as the part's composite label-text token, which the check does not compare.",
  },
  {
    token: '--mo-comp-nav-rail-line',
    reason:
      "The part's outline or divider in our own words; M3 names it per state (outline, active-indicator) and the mapping is not read yet.",
  },
  {
    token: '--mo-comp-nav-rail-modal-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-nav-rail-padding',
    reason:
      'A padding as one CSS value (block and inline together); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-radio-button-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-radio-group-label-weight',
    reason:
      "A text value read from the type scale; M3 holds it as the part's composite label-text token, which the check does not compare.",
  },
  { token: '--mo-comp-row-gap', reason: 'A layout part of the CMS (docs/theme-grid.md); M3 has no component for it.' },
  {
    token: '--mo-comp-search-bar-hover',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-search-bar-line',
    reason:
      "The part's outline or divider in our own words; M3 names it per state (outline, active-indicator) and the mapping is not read yet.",
  },
  {
    token: '--mo-comp-search-view-line',
    reason:
      "The part's outline or divider in our own words; M3 names it per state (outline, active-indicator) and the mapping is not read yet.",
  },
  {
    token: '--mo-comp-search-view-max-height',
    reason:
      'M3 prints the docked container height on its Search specs page only (Measurements: "Min: 240dp, max: 2/3 of screen height"), not as a token.',
  },
  {
    token: '--mo-comp-search-view-min-height',
    reason:
      'M3 prints the docked container height on its Search specs page only (Measurements: "Min: 240dp, max: 2/3 of screen height"), not as a token.',
  },
  {
    token: '--mo-comp-search-view-option-surface',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-search-view-results-padding',
    reason:
      'A padding as one CSS value (block and inline together); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-search-view-scrim',
    reason: 'The scrim of this part; M3 holds one scrim role (md.sys.color.scrim) and prints no token per part.',
  },
  {
    token: '--mo-comp-setting-row-label-weight',
    reason:
      "A text value read from the type scale; M3 holds it as the part's composite label-text token, which the check does not compare.",
  },
  {
    token: '--mo-comp-sheet-side-scrim',
    reason: 'The scrim of this part; M3 holds one scrim role (md.sys.color.scrim) and prints no token per part.',
  },
  {
    token: '--mo-comp-slider-active-track',
    reason: 'No M3 token of this name or role found in docs/m3-tokens/; to review in the component batch.',
  },
  {
    token: '--mo-comp-slider-handle-inset',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-slider-handle-line-width',
    reason:
      "The part's outline or divider in our own words; M3 names it per state (outline, active-indicator) and the mapping is not read yet.",
  },
  {
    token: '--mo-comp-slider-height',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-slider-inactive-track',
    reason: 'No M3 token of this name or role found in docs/m3-tokens/; to review in the component batch.',
  },
  {
    token: '--mo-comp-slider-large-track-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-slider-medium-track-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-slider-track-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-slider-value-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-slider-value-room',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-slider-xlarge-track-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-snackbar-action-hover',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  { token: '--mo-comp-snackbar-backdrop', reason: "The part's backdrop blur or filter; M3 prints none." },
  {
    token: '--mo-comp-snackbar-padding-block',
    reason:
      'A padding as one CSS value (block and inline together); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  { token: '--mo-comp-stack-gap', reason: 'A layout part of the CMS (docs/theme-grid.md); M3 has no component for it.' },
  { token: '--mo-comp-switch-disabled-opacity', reason: "The part's disabled opacity as one token; M3 prints it per element and state." },
  {
    token: '--mo-comp-text-field-disabled-opacity',
    reason: "The part's disabled opacity as one token; M3 prints it per element and state.",
  },
  {
    token: '--mo-comp-text-field-error',
    reason: 'No M3 token of this name or role found in docs/m3-tokens/; to review in the component batch.',
  },
  {
    token: '--mo-comp-text-field-filled-focus-line',
    reason:
      "The part's outline or divider in our own words; M3 names it per state (outline, active-indicator) and the mapping is not read yet.",
  },
  {
    token: '--mo-comp-text-field-filled-hover-line',
    reason:
      "The part's outline or divider in our own words; M3 names it per state (outline, active-indicator) and the mapping is not read yet.",
  },
  {
    token: '--mo-comp-text-field-filled-line',
    reason:
      "The part's outline or divider in our own words; M3 names it per state (outline, active-indicator) and the mapping is not read yet.",
  },
  {
    token: '--mo-comp-text-field-label-surface',
    reason:
      'A colour of the part by our own name; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-text-field-outlined-surface',
    reason:
      'A colour of the part by our own name; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-text-field-padding',
    reason:
      'A padding as one CSS value (block and inline together); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-text-field-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-theme-blog-first-space',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-blog-first-space-large',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-home-first-space',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-home-first-space-large',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-logo-mark',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-logo-mark-scale',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-logo-name-size',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-logo-name-weight',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-logo-role-display',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-logo-role-display-large',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-logo-tile',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-logo-tile-padding',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-logo-tile-radius',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-on-scrim-colour',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-page-fade',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-page-gutter',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-page-gutter-large',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-picture-radius',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-post-picture-radius',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-scrim-colour',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-section-space',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-section-space-large',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-side-gap',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-side-width',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-title-leading',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-title-size',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-title-size-large',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-time-picker-box-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-time-picker-box-selected-surface',
    reason:
      'A colour of the part by our own name; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-time-picker-box-selected-text',
    reason:
      'A colour of the part by our own name; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-time-picker-box-surface',
    reason:
      'A colour of the part by our own name; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-time-picker-dial-surface',
    reason:
      'A colour of the part by our own name; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  { token: '--mo-comp-toolbar-docked-backdrop', reason: "The part's backdrop blur or filter; M3 prints none." },
  {
    token: '--mo-comp-toolbar-floating-line',
    reason:
      "The part's outline or divider in our own words; M3 names it per state (outline, active-indicator) and the mapping is not read yet.",
  },
  {
    token: '--mo-comp-tooltip-rich-line',
    reason:
      "The part's outline or divider in our own words; M3 names it per state (outline, active-indicator) and the mapping is not read yet.",
  },
  { token: '--mo-comp-top-app-bar-backdrop', reason: "The part's backdrop blur or filter; M3 prints none." },
  {
    token: '--mo-comp-top-app-bar-line-width',
    reason:
      "The part's outline or divider in our own words; M3 names it per state (outline, active-indicator) and the mapping is not read yet.",
  },
  {
    token: '--mo-comp-top-app-bar-surface',
    reason:
      'A colour of the part by our own name; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-scroll-field-item-selected-label-text-weight',
    reason:
      'The weight of the selected value in a scroll field; M3 prints the selected value in a larger size (display-large), not a weight.',
  },
  {
    token: '--mo-comp-button-busy-delay',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-button-busy-from',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-button-elevated-hover-shadow',
    reason:
      'The default shadow of a state, read with no fallback (0.19.10, step 4.1); M3 holds an elevation as a level of the state (md.sys.elevation), not as a token of the part.',
  },
  {
    token: '--mo-comp-button-elevated-selected-hover',
    reason:
      'A state colour (a state layer over the container) the theme names itself; M3 holds it as the state layer token, which the check does not map yet.',
  },
  {
    token: '--mo-comp-button-elevated-selected-surface',
    reason:
      'A colour of the part by our own name, pointing at its role; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-button-elevated-selected-text',
    reason:
      'A colour of the part by our own name, pointing at its role; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-button-elevated-shadow',
    reason:
      'The default shadow of a state, read with no fallback (0.19.10, step 4.1); M3 holds an elevation as a level of the state (md.sys.elevation), not as a token of the part.',
  },
  {
    token: '--mo-comp-button-elevated-surface',
    reason:
      'A colour of the part by our own name, pointing at its role; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-button-group-between',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-button-large-label-text-line-height',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-button-large-label-text-size',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-button-large-label-text-tracking',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-button-large-label-text-weight',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-button-medium-label-text-line-height',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-button-medium-label-text-size',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-button-medium-label-text-tracking',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-button-medium-label-text-weight',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-button-outline-width',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-button-toggle-selected-hover-shadow',
    reason:
      'The default shadow of a state, read with no fallback (0.19.10, step 4.1); M3 holds an elevation as a level of the state (md.sys.elevation), not as a token of the part.',
  },
  {
    token: '--mo-comp-button-toggle-selected-shadow',
    reason:
      'The default shadow of a state, read with no fallback (0.19.10, step 4.1); M3 holds an elevation as a level of the state (md.sys.elevation), not as a token of the part.',
  },
  {
    token: '--mo-comp-button-tonal-hover-shadow',
    reason:
      'The default shadow of a state, read with no fallback (0.19.10, step 4.1); M3 holds an elevation as a level of the state (md.sys.elevation), not as a token of the part.',
  },
  {
    token: '--mo-comp-button-tonal-selected-hover',
    reason:
      'A state colour (a state layer over the container) the theme names itself; M3 holds it as the state layer token, which the check does not map yet.',
  },
  {
    token: '--mo-comp-button-tonal-selected-surface',
    reason:
      'A colour of the part by our own name, pointing at its role; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-button-tonal-selected-text',
    reason:
      'A colour of the part by our own name, pointing at its role; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-button-tonal-shadow',
    reason:
      'The default shadow of a state, read with no fallback (0.19.10, step 4.1); M3 holds an elevation as a level of the state (md.sys.elevation), not as a token of the part.',
  },
  {
    token: '--mo-comp-button-xlarge-label-text-line-height',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-button-xlarge-label-text-size',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-button-xlarge-label-text-tracking',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-button-xlarge-label-text-weight',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-choice-group-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-choice-group-max-width',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-choice-group-sample-button-height',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-choice-group-sample-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-choice-group-sample-max-width',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-fab-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-fab-label-font-size',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-fab-label-letter-spacing',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-fab-label-line-height',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-fab-label-weight',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-fab-large-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-fab-large-label-font-size',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-fab-large-label-letter-spacing',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-fab-large-label-line-height',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-fab-large-label-weight',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-fab-large-padding',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-fab-large-size',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-fab-medium-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-fab-medium-label-font-size',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-fab-medium-label-letter-spacing',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-fab-medium-label-line-height',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-fab-medium-label-weight',
    reason:
      'The label type of a size, pointing at its type-scale role (0.19.10, step 4.1); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-fab-medium-padding',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-fab-medium-size',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-fab-menu-close-icon-size',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-fab-menu-close-size',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-fab-menu-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-fab-menu-item-focus-shadow',
    reason:
      'The default shadow of a state, read with no fallback (0.19.10, step 4.1); M3 holds an elevation as a level of the state (md.sys.elevation), not as a token of the part.',
  },
  {
    token: '--mo-comp-fab-menu-item-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-fab-menu-item-hover-shadow',
    reason:
      'The default shadow of a state, read with no fallback (0.19.10, step 4.1); M3 holds an elevation as a level of the state (md.sys.elevation), not as a token of the part.',
  },
  {
    token: '--mo-comp-fab-menu-item-shadow',
    reason:
      'The default shadow of a state, read with no fallback (0.19.10, step 4.1); M3 holds an elevation as a level of the state (md.sys.elevation), not as a token of the part.',
  },
  {
    token: '--mo-comp-fab-padding',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-fab-primary-container-hover',
    reason:
      'A state colour (a state layer over the container) the theme names itself; M3 holds it as the state layer token, which the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-primary-container-pressed',
    reason:
      'A state colour (a state layer over the container) the theme names itself; M3 holds it as the state layer token, which the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-primary-pressed',
    reason:
      'A state colour (a state layer over the container) the theme names itself; M3 holds it as the state layer token, which the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-primary-surface',
    reason:
      'A colour of the part by our own name, pointing at its role; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-primary-text',
    reason:
      'A colour of the part by our own name, pointing at its role; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-secondary-container-hover',
    reason:
      'A state colour (a state layer over the container) the theme names itself; M3 holds it as the state layer token, which the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-secondary-container-pressed',
    reason:
      'A state colour (a state layer over the container) the theme names itself; M3 holds it as the state layer token, which the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-secondary-container-surface',
    reason:
      'A colour of the part by our own name, pointing at its role; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-secondary-container-text',
    reason:
      'A colour of the part by our own name, pointing at its role; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-secondary-hover',
    reason:
      'A state colour (a state layer over the container) the theme names itself; M3 holds it as the state layer token, which the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-secondary-pressed',
    reason:
      'A state colour (a state layer over the container) the theme names itself; M3 holds it as the state layer token, which the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-secondary-surface',
    reason:
      'A colour of the part by our own name, pointing at its role; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-secondary-text',
    reason:
      'A colour of the part by our own name, pointing at its role; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-size',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-fab-tertiary-container-hover',
    reason:
      'A state colour (a state layer over the container) the theme names itself; M3 holds it as the state layer token, which the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-tertiary-container-pressed',
    reason:
      'A state colour (a state layer over the container) the theme names itself; M3 holds it as the state layer token, which the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-tertiary-container-surface',
    reason:
      'A colour of the part by our own name, pointing at its role; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-tertiary-container-text',
    reason:
      'A colour of the part by our own name, pointing at its role; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-tertiary-hover',
    reason:
      'A state colour (a state layer over the container) the theme names itself; M3 holds it as the state layer token, which the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-tertiary-pressed',
    reason:
      'A state colour (a state layer over the container) the theme names itself; M3 holds it as the state layer token, which the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-tertiary-surface',
    reason:
      'A colour of the part by our own name, pointing at its role; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-fab-tertiary-text',
    reason:
      'A colour of the part by our own name, pointing at its role; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-icon-button-filled-hover',
    reason:
      'A state colour (a state layer over the container) the theme names itself; M3 holds it as the state layer token, which the check does not map yet.',
  },
  {
    token: '--mo-comp-icon-button-filled-line',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-icon-button-large-size',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-icon-button-large-square-radius',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-icon-button-narrow-ratio',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-icon-button-square-radius',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-icon-button-standard-line',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-icon-button-standard-selected-text',
    reason:
      'A colour of the part by our own name, pointing at its role; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-icon-button-standard-surface',
    reason:
      'A colour of the part by our own name, pointing at its role; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-icon-button-tonal-line',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-icon-button-wide-ratio',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-icon-button-xlarge-size',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-icon-button-xlarge-square-radius',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-icon-button-xsmall-square-radius',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-split-button-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-split-button-menu-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.1: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-chip-avatar-padding',
    reason:
      'A padding as one CSS value (0.19.10, step 4.2: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-chip-avatar-size',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-chip-disabled-line',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-chip-disabled-selected-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-chip-disabled-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-chip-dragged-shadow',
    reason:
      'The elevation of a state of the part by our own name, pointing at an elevation level (0.19.10, step 4.2: read with no fallback); M3 prints the level on its specs page, not as a token of this state.',
  },
  {
    token: '--mo-comp-chip-elevated-hover-shadow',
    reason:
      'The elevation of a state of the part by our own name, pointing at an elevation level (0.19.10, step 4.2: read with no fallback); M3 prints the level on its specs page, not as a token of this state.',
  },
  {
    token: '--mo-comp-chip-elevated-shadow',
    reason:
      'The elevation of a state of the part by our own name, pointing at an elevation level (0.19.10, step 4.2: read with no fallback); M3 prints the level on its specs page, not as a token of this state.',
  },
  {
    token: '--mo-comp-chip-elevated-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-chip-font-size',
    reason:
      'The label type of the part, pointing at its type-scale role (0.19.10, step 4.2: read with no fallback); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-chip-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-chip-icon-size',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-chip-selected-hover-shadow',
    reason:
      'The elevation of a state of the part by our own name, pointing at an elevation level (0.19.10, step 4.2: read with no fallback); M3 prints the level on its specs page, not as a token of this state.',
  },
  {
    token: '--mo-comp-chip-set-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-dropdown-menu-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-exposed-dropdown-menu-icon-color',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-exposed-dropdown-menu-icon-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-exposed-dropdown-menu-icon-padding',
    reason:
      'A padding as one CSS value (0.19.10, step 4.2: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-exposed-dropdown-menu-icon-size',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-filled-text-field-icon-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-filled-text-field-icon-padding',
    reason:
      'A padding as one CSS value (0.19.10, step 4.2: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-filled-text-field-icon-size',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-menu-divider-margin',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-menu-group-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-menu-group-label-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-menu-item-disabled-opacity',
    reason:
      'An opacity of a state of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it as a state layer or disabled opacity on its specs page, not as a token of the part.',
  },
  {
    token: '--mo-comp-menu-item-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-menu-item-icon-color',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-menu-item-supporting-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-menu-submenu-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-menu-vibrant-selected-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-menu-vibrant-selected-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-menu-vibrant-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-menu-vibrant-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-outlined-text-field-icon-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-outlined-text-field-icon-padding',
    reason:
      'A padding as one CSS value (0.19.10, step 4.2: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-outlined-text-field-icon-size',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-search-bar-font-size',
    reason:
      'The label type of the part, pointing at its type-scale role (0.19.10, step 4.2: read with no fallback); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-search-bar-shadow',
    reason:
      'The elevation of a state of the part by our own name, pointing at an elevation level (0.19.10, step 4.2: read with no fallback); M3 prints the level on its specs page, not as a token of this state.',
  },
  {
    token: '--mo-comp-search-bar-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-search-view-container-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-search-view-divided-container-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-search-view-divided-docked-header-height',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-search-view-divided-header-height',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-search-view-divider-thickness',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-search-view-docked-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-search-view-docked-shadow',
    reason:
      'The elevation of a state of the part by our own name, pointing at an elevation level (0.19.10, step 4.2: read with no fallback); M3 prints the level on its specs page, not as a token of this state.',
  },
  {
    token: '--mo-comp-search-view-docked-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-search-view-group-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-search-view-group-label-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-search-view-header-height',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-search-view-header-margin',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-search-view-header-radius',
    reason:
      'A corner radius of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints the shape on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-search-view-header-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-search-view-max-width',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-search-view-min-width',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-search-view-shadow',
    reason:
      'The elevation of a state of the part by our own name, pointing at an elevation level (0.19.10, step 4.2: read with no fallback); M3 prints the level on its specs page, not as a token of this state.',
  },
  {
    token: '--mo-comp-search-view-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-search-view-top-default',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-search-view-width-default',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-text-field-affix-color',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-text-field-font-size',
    reason:
      'The label type of the part, pointing at its type-scale role (0.19.10, step 4.2: read with no fallback); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-text-field-icon-color',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-text-field-icon-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-text-field-icon-padding',
    reason:
      'A padding as one CSS value (0.19.10, step 4.2: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-text-field-icon-size',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-text-field-label-color',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-text-field-multiline-radius',
    reason:
      'A corner radius of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints the shape on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-text-field-small-font-size',
    reason:
      'The label type of the part, pointing at its type-scale role (0.19.10, step 4.2: read with no fallback); M3 prints the role in the specs, not as a token of the part.',
  },
  {
    token: '--mo-comp-text-field-small-height',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-text-field-small-icon-gap',
    reason:
      'A size, space or timing of the part by our own name (0.19.10, step 4.2: read with no fallback); M3 prints it on its specs page, not as a token.',
  },
  {
    token: '--mo-comp-text-field-small-icon-padding',
    reason:
      'A padding as one CSS value (0.19.10, step 4.2: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-text-field-small-padding',
    reason:
      'A padding as one CSS value (0.19.10, step 4.2: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-text-field-supporting-color',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.2: read with no fallback); M3 holds it as a container.color or label-text.color token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-bar-horizontal-gap',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-navigation-bar-horizontal-indicator-height',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-navigation-bar-horizontal-indicator-padding',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-navigation-bar-horizontal-item-max-width',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-navigation-bar-horizontal-label-font-size',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-bar-indicator-height',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-navigation-bar-indicator-pressed',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-navigation-bar-item-gap',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-navigation-bar-label-font-size',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-bar-label-weight',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-bar-shadow',
    reason:
      'A lift shadow of the part by our own name, pointing at its elevation level (0.19.10, step 4.3: read with no fallback); M3 holds it as an elevation token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-drawer-badge-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-drawer-item-active-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-drawer-item-active-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-drawer-item-active-weight',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-drawer-item-font-size',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-drawer-item-gap',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-navigation-drawer-item-height',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-navigation-drawer-item-hover',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-navigation-drawer-item-letter-spacing',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-drawer-item-line-height',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-navigation-drawer-item-padding',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-navigation-drawer-item-padding-inline',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-drawer-item-pressed',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-navigation-drawer-item-radius',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-navigation-drawer-item-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-drawer-item-weight',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-drawer-radius',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-navigation-drawer-radius-rtl',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-navigation-drawer-section-gap',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-navigation-drawer-section-label-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-drawer-shadow',
    reason:
      'A lift shadow of the part by our own name, pointing at its elevation level (0.19.10, step 4.3: read with no fallback); M3 holds it as an elevation token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-drawer-standard-shadow',
    reason:
      'A lift shadow of the part by our own name, pointing at its elevation level (0.19.10, step 4.3: read with no fallback); M3 holds it as an elevation token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-drawer-standard-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-drawer-subitem-active-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-drawer-subitem-font-size',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-drawer-subitem-indent',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-navigation-drawer-subitem-line',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-drawer-subitem-padding',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-navigation-drawer-subitem-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-rail-expanded-indicator-height',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-navigation-rail-expanded-label-font-size',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-rail-indicator-height',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-navigation-rail-indicator-width',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-navigation-rail-item-gap',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-navigation-rail-label-font-size',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-rail-label-weight',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-rail-modal-shadow',
    reason:
      'A lift shadow of the part by our own name, pointing at its elevation level (0.19.10, step 4.3: read with no fallback); M3 holds it as an elevation token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-rail-modal-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-navigation-rail-radius',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-navigation-rail-scrim',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-navigation-rail-section-label-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-tabs-disabled-opacity',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-tabs-font-size',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-tabs-gap',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-tabs-height',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-tabs-hover-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-tabs-hover-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-tabs-icon-size',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-tabs-indicator',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-tabs-min-width',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-tabs-padding',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-tabs-pressed-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-tabs-primary-indicator-height',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-tabs-primary-indicator-radius',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-tabs-secondary-indicator-height',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-tabs-secondary-selected-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-tabs-selected-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-tabs-stacked-height',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-tabs-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-tabs-weight',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-toolbar-docked-padding-block',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-toolbar-docked-padding-inline',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-toolbar-fab-gap',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-toolbar-floating-padding',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-toolbar-floating-shadow',
    reason:
      'A lift shadow of the part by our own name, pointing at its elevation level (0.19.10, step 4.3: read with no fallback); M3 holds it as an elevation token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-toolbar-gap',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-toolbar-standard-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-toolbar-vibrant-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-toolbar-vibrant-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-top-app-bar-avatar-size',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-top-app-bar-gap',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-top-app-bar-headline-color',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-top-app-bar-headline-letter-spacing',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-top-app-bar-headline-weight',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-top-app-bar-height',
    reason: 'A size or measure M3 prints only on its specs page, not as a token (0.19.10, step 4.3: read with no fallback).',
  },
  {
    token: '--mo-comp-top-app-bar-large-headline-font-size',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-top-app-bar-large-padding-bottom',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-top-app-bar-large-subtitle-font-size',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-top-app-bar-line',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-top-app-bar-medium-headline-font-size',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-top-app-bar-medium-padding-bottom',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-top-app-bar-medium-subtitle-font-size',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-top-app-bar-padding',
    reason:
      'A padding or space as one CSS value (0.19.10, step 4.3: read with no fallback); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space or on its specs page only.',
  },
  {
    token: '--mo-comp-top-app-bar-small-headline-font-size',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-top-app-bar-small-subtitle-font-size',
    reason:
      'A type value of the part by our own name (0.19.10, step 4.3: read with no fallback); M3 holds it as a typescale token (md.sys.typescale) the check does not map yet.',
  },
  {
    token: '--mo-comp-top-app-bar-stuck-line',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-top-app-bar-stuck-shadow',
    reason:
      'A lift shadow of the part by our own name, pointing at its elevation level (0.19.10, step 4.3: read with no fallback); M3 holds it as an elevation token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-top-app-bar-stuck-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-top-app-bar-subtitle-color',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.3: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-bottom-sheet-handle-focus',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.4: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-bottom-sheet-keyboard-inset',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-bottom-sheet-margin-wide',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-bottom-sheet-max-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-bottom-sheet-shadow',
    reason:
      "The part's elevation shadow by our own name (0.19.10, step 4.4: read with no fallback); M3 holds it as an elevation level of the container.",
  },
  {
    token: '--mo-comp-bottom-sheet-shadow-large',
    reason:
      "The part's elevation shadow by our own name (0.19.10, step 4.4: read with no fallback); M3 holds it as an elevation level of the container.",
  },
  {
    token: '--mo-comp-bottom-sheet-start-max-height',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-bottom-sheet-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.4: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-bottom-sheet-top-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-bottom-sheet-visual-height',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-dialog-icon-color',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.4: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-dialog-max-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-dialog-min-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-dialog-padding',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-dialog-shadow',
    reason:
      "The part's elevation shadow by our own name (0.19.10, step 4.4: read with no fallback); M3 holds it as an elevation level of the container.",
  },
  {
    token: '--mo-comp-dialog-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.4: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-side-sheet-content-top',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-side-sheet-headline-size',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-side-sheet-headline-weight',
    reason: 'A typescale value of the part (0.19.10, step 4.4: read with no fallback); M3 holds it in a md.sys.typescale token.',
  },
  {
    token: '--mo-comp-side-sheet-line',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.4: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-side-sheet-modal-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.4: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-side-sheet-padding',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-side-sheet-shadow',
    reason:
      "The part's elevation shadow by our own name (0.19.10, step 4.4: read with no fallback); M3 holds it as an elevation level of the container.",
  },
  {
    token: '--mo-comp-side-sheet-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.4: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-side-sheet-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-snackbar-close-size',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-snackbar-close-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.4: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-snackbar-font-size',
    reason: 'A typescale value of the part (0.19.10, step 4.4: read with no fallback); M3 holds it in a md.sys.typescale token.',
  },
  {
    token: '--mo-comp-snackbar-line-height',
    reason: 'A typescale value of the part (0.19.10, step 4.4: read with no fallback); M3 holds it in a md.sys.typescale token.',
  },
  {
    token: '--mo-comp-snackbar-link-weight',
    reason: 'A typescale value of the part (0.19.10, step 4.4: read with no fallback); M3 holds it in a md.sys.typescale token.',
  },
  {
    token: '--mo-comp-snackbar-max-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-snackbar-padding-inline',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-snackbar-shadow',
    reason:
      "The part's elevation shadow by our own name (0.19.10, step 4.4: read with no fallback); M3 holds it as an elevation level of the container.",
  },
  {
    token: '--mo-comp-tooltip-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-tooltip-plain-font-size',
    reason: 'A typescale value of the part (0.19.10, step 4.4: read with no fallback); M3 holds it in a md.sys.typescale token.',
  },
  {
    token: '--mo-comp-tooltip-plain-max-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-tooltip-plain-padding',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-tooltip-plain-weight',
    reason: 'A typescale value of the part (0.19.10, step 4.4: read with no fallback); M3 holds it in a md.sys.typescale token.',
  },
  {
    token: '--mo-comp-tooltip-rich-max-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-tooltip-rich-padding',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-tooltip-rich-shadow',
    reason:
      "The part's elevation shadow by our own name (0.19.10, step 4.4: read with no fallback); M3 holds it as an elevation level of the container.",
  },
  {
    token: '--mo-comp-tooltip-rich-subhead-weight',
    reason: 'A typescale value of the part (0.19.10, step 4.4: read with no fallback); M3 holds it in a md.sys.typescale token.',
  },
  {
    token: '--mo-comp-tooltip-rich-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.4: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-tooltip-shift',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token (0.19.10, step 4.4: read with no fallback).',
  },
  {
    token: '--mo-comp-avatar-container-color',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-avatar-container-shape',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-avatar-label-text-color',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-avatar-label-weight',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-badge-anchor-inset',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-badge-font-size',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-badge-padding',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-badge-small-size',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-badge-weight',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-card-dragged-state-layer-opacity',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-card-elevated-dragged-shadow',
    reason:
      "The part's elevation shadow by our own name (0.19.10, step 4.5: read with no fallback); M3 holds it as an elevation level of the container.",
  },
  {
    token: '--mo-comp-card-elevated-line',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-card-elevated-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-card-filled-dragged-shadow',
    reason:
      "The part's elevation shadow by our own name (0.19.10, step 4.5: read with no fallback); M3 holds it as an elevation level of the container.",
  },
  {
    token: '--mo-comp-card-filled-hover-shadow',
    reason:
      "The part's elevation shadow by our own name (0.19.10, step 4.5: read with no fallback); M3 holds it as an elevation level of the container.",
  },
  {
    token: '--mo-comp-card-filled-line',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-card-filled-shadow',
    reason:
      "The part's elevation shadow by our own name (0.19.10, step 4.5: read with no fallback); M3 holds it as an elevation level of the container.",
  },
  {
    token: '--mo-comp-card-focus-layer',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-card-headline-color',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-card-headline-line-height',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-card-headline-size',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-card-headline-tracking',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-card-headline-weight',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-card-hover-layer',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-card-icon-color',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-card-icon-size',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-card-outlined-dragged-shadow',
    reason:
      "The part's elevation shadow by our own name (0.19.10, step 4.5: read with no fallback); M3 holds it as an elevation level of the container.",
  },
  {
    token: '--mo-comp-card-outlined-hover-shadow',
    reason:
      "The part's elevation shadow by our own name (0.19.10, step 4.5: read with no fallback); M3 holds it as an elevation level of the container.",
  },
  {
    token: '--mo-comp-card-outlined-shadow',
    reason:
      "The part's elevation shadow by our own name (0.19.10, step 4.5: read with no fallback); M3 holds it as an elevation level of the container.",
  },
  {
    token: '--mo-comp-card-padding',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-card-selected-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-card-selected-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-card-subhead-color',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-card-subhead-line-height',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-card-subhead-size',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-card-subhead-tracking',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-card-subhead-weight',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-card-supporting-color',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-card-supporting-line-height',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-card-supporting-size',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-card-supporting-tracking',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-card-supporting-weight',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-lightbox-ratio',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-lightbox-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-list-expand-body-padding-bottom',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-expand-gap',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-expand-gap-inline',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-list-expand-headline-letter-spacing',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-expand-headline-line-height',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-expand-headline-size',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-expand-headline-weight',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-expand-icon-open-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-list-expand-icon-radius',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-expand-icon-size',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-expand-item-radius',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-expand-item-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-list-expand-open-radius',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-expand-padding-block',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-expand-padding-inline',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-list-expand-shadow',
    reason:
      "The part's elevation shadow by our own name (0.19.10, step 4.5: read with no fallback); M3 holds it as an elevation level of the container.",
  },
  {
    token: '--mo-comp-list-expand-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-list-item-dragged-shadow',
    reason:
      "The part's elevation shadow by our own name (0.19.10, step 4.5: read with no fallback); M3 holds it as an elevation level of the container.",
  },
  {
    token: '--mo-comp-list-item-dragged-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-list-item-headline-letter-spacing',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-item-headline-line-height',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-item-headline-size',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-item-headline-weight',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-item-image-radius',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-item-image-size',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-item-leading-size',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-item-overline-line-height',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-item-overline-size',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-item-overline-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-list-item-supporting-line-height',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-item-supporting-size',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-item-supporting-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-list-item-trailing-supporting-size',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-item-trailing-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-list-item-video-height',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-item-video-width',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-segmented-dragged-radius',
    reason:
      'A size, space, type or timing value M3 prints only on its specs page, not as a token (0.19.10, step 4.5: read with no fallback).',
  },
  {
    token: '--mo-comp-list-segmented-focus-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-list-segmented-selected-surface',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
  {
    token: '--mo-comp-list-segmented-selected-text',
    reason:
      'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
  },
];
