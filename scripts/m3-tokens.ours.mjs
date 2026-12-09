// The `--mo-comp-*` tokens of the Material theme that map to no Material 3 token, neither by name nor by scripts/m3-tokens.renames.mjs, and so are ours (batch A of
// plans/2026-11-21-0-19-5-measured-m3-check.md). `npm run check:m3-tokens` fails on a new token of that kind that is not listed here, and on an entry here that now maps to an M3
// token or is no longer declared, so the list only shrinks: a rename-map entry or a deleted token removes its line. Each line says why M3 has no token for it;
// the generic reasons ("review in the component batch") are looked at again when the component's batch fixes its tokens. 0.20.0's scripts/m3-names.ours.mjs takes this list over.
export const ours = [
  {
    token: '--mo-comp-skeleton-*',
    reason:
      'M3 has no skeleton loader component, only the Skeleton loaders transition pattern, which prints no tokens, shapes or sizes; the shapes come from its shape scale, typescale and list item (PM decision, 8 Dec 2026).',
  },
  {
    token: '--mo-comp-list-item-image-size',
    reason:
      'The leading image of a list item: 56 dp (M3 Lists > Specs prints the image size on its specs page only, not as a token); a post list sets a larger one.',
  },
  {
    token: '--mo-comp-list-item-inset-end',
    reason:
      'The divider inset on the right of a list item (M3 Lists > Specs: "Divider inset right padding 24dp"); M3 prints it on its specs page only, not as a token.',
  },
  {
    token: '--mo-comp-list-item-inset-start',
    reason:
      'The divider inset on the left of a list item (M3 Lists > Specs: "Divider inset left padding 16dp"); M3 prints it on its specs page only, not as a token.',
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
      "The navigation drawer, standard and modal: the Navigation drawer page prints its color role as Surface container low (https://m3.material.io/components/navigation-drawer/specs, Color); the token table prints md.comp.nav-rail.expanded.container.color as surface, the page's own colour, so the part reads this one.",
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
    token: '--mo-comp-theme-lateral-slide-end',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-lateral-slide-start',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-page-slide-direction',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-page-slide-distance',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-page-slide-end',
    reason: "The site theme's own page, logo and layout values (page gutter, section space, title size); a page is not an M3 component.",
  },
  {
    token: '--mo-comp-theme-page-slide-start',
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
];
