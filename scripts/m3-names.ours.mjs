// The names of the Material theme and the editor that Material 3 has no token or class for, each with the reason (spec 2026-11-20-material-3-names-design.md, rule 4).
// Made in batch 1 of 0.19.6: the entries of scripts/m3-tokens.ours.mjs that are still declared, then patterns (an entry ending with * is a prefix), then the classes.
// check:m3-names reads it; batch 8 of 0.19.6 makes an unlisted name fail and takes scripts/m3-tokens.ours.mjs over.
export const ours = {
  tokens: [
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
      token: '--mo-comp-list-item-inset-end',
      reason:
        'The divider inset on the right of a list item (M3 Lists > Specs: 24 dp; 16 dp on the left is --mo-comp-divider-inset); M3 prints it on its specs page only, not as a token.',
    },
    {
      token: '--mo-comp-divider-inset',
      reason:
        'The inset divider\'s distance from each edge (M3: "inset dividers, which don\'t run the full width", 16 dp); md.comp.divider holds only thickness and color.',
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
      token: '--mo-comp-sheet-bottom-scrim',
      reason: 'The scrim of this part; M3 holds one scrim role (md.sys.color.scrim) and prints no token per part.',
    },
    {
      token: '--mo-comp-sheet-side-icon-inset',
      reason: 'No M3 token of this name or role found in docs/m3-tokens/; to review in the component batch.',
    },
    {
      token: '--mo-comp-sheet-side-scrim',
      reason: 'The scrim of this part; M3 holds one scrim role (md.sys.color.scrim) and prints no token per part.',
    },
    {
      token: '--mo-sys-state-dragged-state-layer-color',
      reason:
        "The state layer's colour as one of our tokens; M3 holds states as an opacity token (md.sys.state.*.state-layer-opacity) and takes the colour from the part's role.",
    },
    {
      token: '--mo-sys-state-hover-state-layer-color',
      reason:
        "The state layer's colour as one of our tokens; M3 holds states as an opacity token (md.sys.state.*.state-layer-opacity) and takes the colour from the part's role.",
    },
    {
      token: '--mo-sys-state-pressed-state-layer-color',
      reason:
        "The state layer's colour as one of our tokens; M3 holds states as an opacity token (md.sys.state.*.state-layer-opacity) and takes the colour from the part's role.",
    },
    {
      token: '--mo-comp-avatar-container-color',
      reason:
        "M3 prints the leading avatar on its Lists page, not as a component with tokens; the avatar's colour, corner and label tokens are read with a role as their fallback (avatar.css), and the placeholder thumbnail of the page list (task 24, owner 27 Nov 2026) sets them from M3's primary tonal palette.",
    },
    {
      token: '--mo-comp-avatar-container-shape',
      reason:
        "M3 prints the leading avatar on its Lists page, not as a component with tokens; the avatar's colour, corner and label tokens are read with a role as their fallback (avatar.css), and the placeholder thumbnail of the page list (task 24, owner 27 Nov 2026) sets them from M3's primary tonal palette.",
    },
    {
      token: '--mo-comp-avatar-label-text-color',
      reason:
        "M3 prints the leading avatar on its Lists page, not as a component with tokens; the avatar's colour, corner and label tokens are read with a role as their fallback (avatar.css), and the placeholder thumbnail of the page list (task 24, owner 27 Nov 2026) sets them from M3's primary tonal palette.",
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
      token: '--mo-comp-carousel-height',
      reason:
        "How high a contained carousel is; M3 prints no height token for the carousel, only the layouts' item widths on its specs page.",
    },
    {
      token: '--mo-comp-carousel-rest-strip',
      reason: 'The strip at each side of a resting carousel, where no neighbouring item is drawn (M3: 16dp leading and trailing padding).',
    },
    {
      token: '--mo-comp-carousel-rest-out',
      reason:
        'How far a leaving item stands beyond the gap at rest (the strip less the gap: 8dp to 16dp); M3 prints the 8dp and 16dp, no token.',
    },
    {
      token: '--mo-comp-carousel-direction',
      reason:
        'The side a carousel row reads from: 1 for left to right, -1 for right to left, so the leaving item slides out the right way; M3 prints no token for it.',
    },
    {
      token: '--mo-comp-carousel-inset',
      reason:
        "How far the page's text is from the screen's edge on a wide screen, so a carousel reaches the edge; M3 prints no token for it.",
    },
    {
      token: '--mo-comp-carousel-bleed',
      reason: 'How far a part reaches past the page margin; M3 prints no token for it.',
    },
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
    {
      token: '--mo-comp-center-measure',
      reason: 'A layout part of the CMS (docs/theme-grid.md); M3 has no component for it.',
    },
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
    {
      token: '--mo-comp-chip-set-bleed',
      reason: 'How far a part reaches past the page margin; M3 prints no token for it.',
    },
    {
      token: '--mo-comp-chip-surface',
      reason:
        'A colour of the part by our own name; M3 holds it as a `container.color` or `label-text.color` token of a state the check does not map yet.',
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
    {
      token: '--mo-comp-grid-gap',
      reason: 'A layout part of the CMS (docs/theme-grid.md); M3 has no component for it.',
    },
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
      token: '--mo-comp-navigation-rail-surface',
      reason:
        "The collapsed rail's container: the Navigation rail page prints its Container role as Surface container (Specs, Color) while md.comp.nav-rail.collapsed.container.color is surface; the part reads this token.",
    },
    {
      token: '--mo-comp-navigation-drawer-bleed-default',
      reason: 'How far a part reaches past the page margin; M3 prints no token for it.',
    },
    {
      token: '--mo-comp-navigation-drawer-inset-default',
      reason: 'How far a part reaches past the page margin; M3 prints no token for it.',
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
      token: '--mo-comp-radio-button-gap',
      reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to docs/m3-tokens/printed.json in batch B.',
    },
    {
      token: '--mo-comp-radio-group-label-weight',
      reason:
        "A text value read from the type scale; M3 holds it as the part's composite label-text token, which the check does not compare.",
    },
    {
      token: '--mo-comp-row-gap',
      reason: 'A layout part of the CMS (docs/theme-grid.md); M3 has no component for it.',
    },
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
    {
      token: '--mo-comp-snackbar-backdrop',
      reason: "The part's backdrop blur or filter; M3 prints none.",
    },
    {
      token: '--mo-comp-snackbar-padding-block',
      reason:
        'A padding as one CSS value (block and inline together); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
    },
    {
      token: '--mo-comp-stack-gap',
      reason: 'A layout part of the CMS (docs/theme-grid.md); M3 has no component for it.',
    },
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
      token: '--mo-comp-time-picker-dial-surface',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-toolbar-docked-backdrop',
      reason: "The part's backdrop blur or filter; M3 prints none.",
    },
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
    {
      token: '--mo-comp-top-app-bar-backdrop',
      reason: "The part's backdrop blur or filter; M3 prints none.",
    },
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
      token: '--mo-comp-editor-*',
      reason: 'The page and post editor is outside Material 3 (CLAUDE.md); its parts keep editor tokens.',
    },
    {
      token: '--mo-comp-google-*',
      reason: 'The Google search preview of the SEO panel; not an M3 component.',
    },
    {
      token: '--mo-comp-prose-*',
      reason: "The prose of the site's text (headings, lists, quotes, code); M3 has no prose component.",
    },
    {
      token: '--mo-comp-block-*',
      reason: "A block's own token: blocks are not M3 components (spec, rule 4).",
    },
    {
      token: '--mo-sys-section-*',
      reason: "The section colours and panes of the site's text sections; M3 has no sections.",
    },
    {
      token: '--mo-sys-elevation-level*',
      reason: "Elevation shadows: M3's data has only shadow-color (specs/2026-11-20-elevation-design.md).",
    },
    {
      token: '--mo-sys-density*',
      reason: 'The density setting; M3 has density as a rule, not as a token.',
    },
    {
      token: '--mo-sys-motion-spring-*',
      reason: 'Spring easing and duration pairs; M3 prints the physics, not tokens named this way.',
    },
    {
      token: '--mo-sys-motion-ease*',
      reason: "Easing curves of the theme; M3's tokens are md.sys.motion.easing.*.",
    },
    {
      token: '--mo-sys-ease*',
      reason: 'An easing curve of the theme.',
    },
    {
      token: '--mo-sys-default-transition-*',
      reason: "The theme's default transition.",
    },
    {
      token: '--mo-sys-grid-*',
      reason: "The layout grid's margin, gutter and columns: M3 prints them as a table, not tokens.",
    },
    {
      token: '--mo-sys-column-*',
      reason: "A column's place in the layout grid.",
    },
    {
      token: '--mo-sys-target-*',
      reason: 'The touch target size and gap: M3 prints 48 dp in its accessibility text, not as a token.',
    },
    {
      token: '--mo-sys-tile-*',
      reason: "The image tile's fill and text colours.",
    },
    {
      token: '--mo-sys-state-focus-indicator-color',
      reason: 'The focus indicator colour; M3 prints the width and offset, not a colour token.',
    },
    {
      token: '--mo-sys-shape-corner-extra-extra-large',
      reason: 'A shape step beyond the steps of M3 shape tokens (extra-extra-large).',
    },
    {
      token: '--mo-sys-shape-corner-extra-large-increased',
      reason: 'An Expressive shape step M3 prints, not as a token in the copy.',
    },
    {
      token: '--mo-sys-color-primary-hover',
      reason: 'A hover colour of the primary role; M3 uses a state layer.',
    },
    {
      token: '--mo-sys-color-scrim-overlay',
      reason: 'The scrim colour with its opacity applied.',
    },
    {
      token: '--mo-sys-panel-shadow',
      reason: "The shadow of the editor's panels.",
    },
    {
      token: '--mo-sys-prose-space',
      reason: "The prose's vertical space.",
    },
    {
      token: '--mo-sys-mark-in',
      reason: "The editor's mark inset.",
    },
    {
      token: '--mo-ref-space-*',
      reason: 'The spacing scale of the theme; M3 prints 4 dp steps, not md.ref tokens.',
    },
    {
      token: '--mo-ref-breakpoint-*',
      reason: "The window size classes' widths; M3 prints them as a table.",
    },
    {
      token: '--mo-comp-badge-anchor-inset',
      reason: 'Where the badge sits on its anchor; M3 prints the offsets on its specs page.',
    },
    {
      token: '--mo-comp-fab-primary-container-hover',
      reason: 'A hover colour; M3 uses a state layer.',
    },
    {
      token: '--mo-comp-fab-room',
      reason: 'The room a FAB keeps at the screen edge.',
    },
    {
      token: '--mo-comp-grid-columns',
      reason: 'The columns of the staggered grid (docs/theme-grid.md).',
    },
    {
      token: '--mo-comp-icon-color',
      reason: "The colour of an icon in its part's context.",
    },
    {
      token: '--mo-comp-lightbox-ratio',
      reason: "A video's width / height in the lightbox, set on its box so the video is shown whole; M3 has no lightbox.",
    },
    {
      token: '--mo-comp-lightbox-ink',
      reason: "The lightbox's text colour; M3 has no lightbox.",
    },
    {
      token: '--mo-comp-scroll-field-item-selected-label-text-weight',
      reason: 'The weight of the selected value in a scroll field; M3 prints the selected value in a larger size, not a weight.',
    },
    {
      token: '--mo-comp-ripple-opacity',
      reason: "The ripple's opacity; the ripple is a script effect, not an M3 component.",
    },
    {
      token: '--mo-comp-side-panel-width',
      reason: "The editor's side panel width; M3's side sheet has its own tokens.",
    },
    {
      token: '--mo-comp-split-button-inner',
      reason:
        "The corner between the split button's two parts at rest: the size's md.comp.split-button.<size>.inner-corner.corner-size, set on the part.",
    },
    {
      token: '--mo-comp-split-button-inner-active',
      reason:
        "The corner between the two parts when one is hovered or pressed: the size's md.comp.split-button.<size>.inner-corner.hovered.corner-size (pressed has the same value), set on the part.",
    },
    {
      token: '--mo-comp-split-button-lead-start',
      reason: "The main action's leading space: the size's md.comp.split-button.<size>.leading-button.leading-space, set on the part.",
    },
    {
      token: '--mo-comp-split-button-lead-end',
      reason: "The main action's trailing space: the size's md.comp.split-button.<size>.leading-button.trailing-space, set on the part.",
    },
    {
      token: '--mo-comp-split-button-arrow',
      reason: "The arrow's size: the size's md.comp.split-button.<size>.trailing-button.icon.size, set on the part.",
    },
    {
      token: '--mo-comp-split-button-arrow-start',
      reason: "The space before the arrow: the size's md.comp.split-button.<size>.trailing-button.leading-space, set on the part.",
    },
    {
      token: '--mo-comp-split-button-arrow-end',
      reason: "The space after the arrow: the size's md.comp.split-button.<size>.trailing-button.trailing-space, set on the part.",
    },
    {
      token: '--mo-comp-switch-gap',
      reason: 'The gap of the switch row.',
    },
    {
      token: '--mo-comp-checkbox-box-margin',
      reason: 'A size or spacing M3 prints only on its specs page, not as a token.',
    },
    {
      token: '--mo-comp-checkbox-error-supporting-color',
      reason: 'The name and the line under it: a text value of the type scale and a colour; M3 prints no token for them on this part.',
    },
    {
      token: '--mo-comp-checkbox-label-weight',
      reason: 'The name and the line under it: a text value of the type scale and a colour; M3 prints no token for them on this part.',
    },
    {
      token: '--mo-comp-checkbox-padding-block',
      reason: 'A size or spacing M3 prints only on its specs page, not as a token.',
    },
    {
      token: '--mo-comp-checkbox-paint-container',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-checkbox-paint-focused-outline',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-checkbox-paint-hovered-outline',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-checkbox-paint-icon',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-checkbox-paint-outline',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-checkbox-paint-outline-width',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-checkbox-paint-pressed-outline',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-checkbox-pressed-state-layer-color',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-checkbox-selected-disabled-container-mix',
      reason: "A colour and its opacity as one colour, for what M3 prints as a pair; the pair's two tokens are the theme's to set.",
    },
    {
      token: '--mo-comp-checkbox-state-layer',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-checkbox-state-layer-color',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-checkbox-state-layer-mix',
      reason: "A colour and its opacity as one colour, for what M3 prints as a pair; the pair's two tokens are the theme's to set.",
    },
    {
      token: '--mo-comp-checkbox-state-layer-opacity',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-checkbox-supporting-color',
      reason: 'The name and the line under it: a text value of the type scale and a colour; M3 prints no token for them on this part.',
    },
    {
      token: '--mo-comp-checkbox-target-size',
      reason: 'A size or spacing M3 prints only on its specs page, not as a token.',
    },
    {
      token: '--mo-comp-checkbox-unselected-disabled-outline-mix',
      reason: "A colour and its opacity as one colour, for what M3 prints as a pair; the pair's two tokens are the theme's to set.",
    },
    {
      token: '--mo-comp-radio-button-box-margin',
      reason: 'A size or spacing M3 prints only on its specs page, not as a token.',
    },
    {
      token: '--mo-comp-radio-button-disabled-selected-icon-mix',
      reason: "A colour and its opacity as one colour, for what M3 prints as a pair; the pair's two tokens are the theme's to set.",
    },
    {
      token: '--mo-comp-radio-button-disabled-unselected-icon-mix',
      reason: "A colour and its opacity as one colour, for what M3 prints as a pair; the pair's two tokens are the theme's to set.",
    },
    {
      token: '--mo-comp-radio-button-dot-stop',
      reason: 'A size or spacing M3 prints only on its specs page, not as a token.',
    },
    {
      token: '--mo-comp-radio-button-focus-indicator-color',
      reason: "The focus indicator M3 prints for this part's siblings; the same three tokens, so the part draws it like them.",
    },
    {
      token: '--mo-comp-radio-button-focus-indicator-offset',
      reason: "The focus indicator M3 prints for this part's siblings; the same three tokens, so the part draws it like them.",
    },
    {
      token: '--mo-comp-radio-button-focus-indicator-thickness',
      reason: "The focus indicator M3 prints for this part's siblings; the same three tokens, so the part draws it like them.",
    },
    {
      token: '--mo-comp-radio-button-label-weight',
      reason: 'The name and the line under it: a text value of the type scale and a colour; M3 prints no token for them on this part.',
    },
    {
      token: '--mo-comp-radio-button-padding-block',
      reason: 'A size or spacing M3 prints only on its specs page, not as a token.',
    },
    {
      token: '--mo-comp-radio-button-paint-dot',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-radio-button-paint-icon',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-radio-button-pressed-state-layer-color',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-radio-button-ring-width',
      reason: 'A size or spacing M3 prints only on its specs page, not as a token.',
    },
    {
      token: '--mo-comp-radio-button-state-layer',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-radio-button-state-layer-color',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-radio-button-state-layer-mix',
      reason: "A colour and its opacity as one colour, for what M3 prints as a pair; the pair's two tokens are the theme's to set.",
    },
    {
      token: '--mo-comp-radio-button-state-layer-opacity',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-radio-button-supporting-color',
      reason: 'The name and the line under it: a text value of the type scale and a colour; M3 prints no token for them on this part.',
    },
    {
      token: '--mo-comp-radio-button-target-size',
      reason: 'A size or spacing M3 prints only on its specs page, not as a token.',
    },
    {
      token: '--mo-comp-radio-group-gap',
      reason: 'A size or spacing M3 prints only on its specs page, not as a token.',
    },
    {
      token: '--mo-comp-radio-group-label-margin',
      reason: 'A size or spacing M3 prints only on its specs page, not as a token.',
    },
    {
      token: '--mo-comp-setting-list-action-margin',
      reason: 'A size or spacing M3 prints only on its specs page, not as a token.',
    },
    {
      token: '--mo-comp-setting-row-gap',
      reason: 'A size or spacing M3 prints only on its specs page, not as a token.',
    },
    {
      token: '--mo-comp-setting-row-min-height',
      reason: 'A size or spacing M3 prints only on its specs page, not as a token.',
    },
    {
      token: '--mo-comp-setting-row-supporting-color',
      reason: 'The name and the line under it: a text value of the type scale and a colour; M3 prints no token for them on this part.',
    },
    {
      token: '--mo-comp-setting-row-two-line-min-height',
      reason: 'A size or spacing M3 prints only on its specs page, not as a token.',
    },
    {
      token: '--mo-comp-switch-disabled-selected-handle-mix',
      reason: "A colour and its opacity as one colour, for what M3 prints as a pair; the pair's two tokens are the theme's to set.",
    },
    {
      token: '--mo-comp-switch-disabled-selected-icon-mix',
      reason: "A colour and its opacity as one colour, for what M3 prints as a pair; the pair's two tokens are the theme's to set.",
    },
    {
      token: '--mo-comp-switch-disabled-selected-track-mix',
      reason: "A colour and its opacity as one colour, for what M3 prints as a pair; the pair's two tokens are the theme's to set.",
    },
    {
      token: '--mo-comp-switch-disabled-unselected-handle-mix',
      reason: "A colour and its opacity as one colour, for what M3 prints as a pair; the pair's two tokens are the theme's to set.",
    },
    {
      token: '--mo-comp-switch-disabled-unselected-icon-mix',
      reason: "A colour and its opacity as one colour, for what M3 prints as a pair; the pair's two tokens are the theme's to set.",
    },
    {
      token: '--mo-comp-switch-disabled-unselected-track-mix',
      reason: "A colour and its opacity as one colour, for what M3 prints as a pair; the pair's two tokens are the theme's to set.",
    },
    {
      token: '--mo-comp-switch-disabled-unselected-track-outline-mix',
      reason: "A colour and its opacity as one colour, for what M3 prints as a pair; the pair's two tokens are the theme's to set.",
    },
    {
      token: '--mo-comp-switch-paint-handle',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-switch-paint-handle-height',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-switch-paint-handle-start',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-switch-paint-handle-width',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-switch-paint-icon',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-switch-paint-outline-width',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-switch-paint-shadow',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-switch-paint-track',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-switch-paint-track-outline',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-switch-state-layer',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-switch-state-layer-color',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-switch-state-layer-mix',
      reason: "A colour and its opacity as one colour, for what M3 prints as a pair; the pair's two tokens are the theme's to set.",
    },
    {
      token: '--mo-comp-switch-state-layer-opacity',
      reason: "The part's current value: what its one paint rule reads; the selection and the states switch it to M3's tokens.",
    },
    {
      token: '--mo-comp-time-picker-ring',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-button-*',
      reason:
        'A part of the button the theme names by what it does (box, glyph, busy, corners); M3 has no token for it. Looked at again in the button batch.',
    },
    {
      token: '--mo-comp-icon-button-*',
      reason:
        'A part of the icon button the theme names by what it does (box, glyph, corners); M3 has no token for it. Looked at again in the button batch.',
    },
    {
      token: '--mo-comp-list-item-*',
      reason:
        "A part of the list item the theme names by what it does (box, density, lines); M3's list-item tokens name it differently. Looked at again in the list batch.",
    },
    {
      token: '--mo-comp-list-expand-*',
      reason: 'The expanding list (an accordion); M3 has no such list.',
    },
    {
      token: '--mo-comp-card-*',
      reason:
        'A part of the card the theme names by what it does (padding, supporting text); M3 prints it per kind. Looked at again in the card batch.',
    },
    {
      token: '--mo-comp-slider-*',
      reason: 'A part of the slider the theme names by what it does (reach, room, gap); M3 has no token for it.',
    },
    {
      token: '--mo-comp-text-field-*',
      reason: 'A part of the text field the theme names by what it does (box, icon gap); M3 has no token for it.',
    },
    {
      token: '--mo-comp-menu-*',
      reason: 'A part of the menu the theme names by what it does; M3 has no token for it.',
    },
    {
      token: '--mo-comp-search-view-*',
      reason: 'A part of the search view the theme names by what it does; M3 has no token for it.',
    },
    {
      token: '--mo-comp-navigation-drawer-*',
      reason: 'A part of the navigation drawer (inset, width); M3 prints them on the specs page.',
    },
    {
      token: '--mo-comp-progress-indicator-*',
      reason:
        "A current value, a value derived from the progress, a time or a keyframe's value of the linear or circular progress indicator (0.19.10, step 4.6: the token pattern, read with no fallback), by what it does; M3 has no token for it.",
    },
    {
      token: '--mo-comp-loading-indicator-*',
      reason:
        'A current value, a time or the turn of the loading indicator (0.19.10, step 4.6: the token pattern, read with no fallback), by what it does; M3 has no token for it.',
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
      token: '--mo-comp-avatar-label-weight',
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
      token: '--mo-comp-lightbox-surface',
      reason:
        'A colour of the part by our own name, pointing at its role (0.19.10, step 4.5: read with no fallback); M3 holds it as a container.color, label-text.color or outline token of a state the check does not map yet.',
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
    {
      token: '--mo-comp-date-picker-actions-gap',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-actions-padding',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-cell-band',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-cell-band-end',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-cell-band-image',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-cell-band-start',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-cell-height',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-container-elevation',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-container-shadow',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-container-shape',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-content-padding',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-controls-gap',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-controls-padding',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-day-color',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-day-container',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-day-disabled-opacity',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-day-fit',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-day-focused-layer-color',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-date-picker-day-focused-opacity',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-day-height',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-day-hovered-layer-color',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-date-picker-day-hovered-opacity',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-day-layer',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-date-picker-day-layer-color',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-date-picker-day-layer-opacity',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-date-picker-day-outline',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-day-outline-color',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-day-outline-width',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-day-shape',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-day-size',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-day-width',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-field-box',
      reason:
        'The calendar or clock button in the field: its size, its place and the room it takes in the input; M3 prints none, the field is the text field with a button in it.',
    },
    {
      token: '--mo-comp-date-picker-field-button-inset',
      reason:
        'The calendar or clock button in the field: its size, its place and the room it takes in the input; M3 prints none, the field is the text field with a button in it.',
    },
    {
      token: '--mo-comp-date-picker-field-button-size',
      reason:
        'The calendar or clock button in the field: its size, its place and the room it takes in the input; M3 prints none, the field is the text field with a button in it.',
    },
    {
      token: '--mo-comp-date-picker-field-button-top',
      reason:
        'The calendar or clock button in the field: its size, its place and the room it takes in the input; M3 prints none, the field is the text field with a button in it.',
    },
    {
      token: '--mo-comp-date-picker-field-input-end',
      reason:
        'The calendar or clock button in the field: its size, its place and the room it takes in the input; M3 prints none, the field is the text field with a button in it.',
    },
    {
      token: '--mo-comp-date-picker-header-padding',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-headline-gap',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-headline-size',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-headline-top',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-input-gap',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-input-padding',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-max-height',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-menu-button-color',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-menu-button-container',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-menu-button-gap',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-menu-button-height',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-menu-button-layer',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-date-picker-menu-button-layer-color',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-date-picker-menu-button-layer-opacity',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-date-picker-menu-button-padding',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-menu-button-turn',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-menu-item-color',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-menu-item-container',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-menu-item-gap',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-menu-item-height',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-menu-item-layer',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-date-picker-menu-item-layer-color',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-date-picker-menu-item-layer-opacity',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-date-picker-menu-item-padding',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-menu-item-shape',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-menu-padding',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-popover-enter',
      reason:
        'Where the docked picker opens (under the field, over the page, how it enters); M3 prints none for the placement of a docked picker.',
    },
    {
      token: '--mo-comp-date-picker-popover-top',
      reason:
        'Where the docked picker opens (under the field, over the page, how it enters); M3 prints none for the placement of a docked picker.',
    },
    {
      token: '--mo-comp-date-picker-popover-width',
      reason:
        'Where the docked picker opens (under the field, over the page, how it enters); M3 prints none for the placement of a docked picker.',
    },
    {
      token: '--mo-comp-date-picker-popover-z-index',
      reason:
        'Where the docked picker opens (under the field, over the page, how it enters); M3 prints none for the placement of a docked picker.',
    },
    {
      token: '--mo-comp-date-picker-range-headline-scale',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-row-height',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-text',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-weekday-color',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-date-picker-years-gap',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-years-max-height',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-date-picker-years-padding',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-actions-gap',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-actions-inline-justify',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-actions-inline-margin',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-actions-inline-padding',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-actions-justify',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-actions-margin',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-actions-padding',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-between-inset',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-box-color',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-time-picker-box-container',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-time-picker-box-focused-layer-color',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-time-picker-box-font-size',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-time-picker-box-hovered-layer-color',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-time-picker-box-layer',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-time-picker-box-layer-color',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-time-picker-box-layer-opacity',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-time-picker-box-pressed-layer-color',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-time-picker-box-weight',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-time-picker-column-gap',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-dial-between-size',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-dial-center-size',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-dial-gap',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-dial-knob',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-dial-size',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-dial-text',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-error-color',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-time-picker-error-margin',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-field-box',
      reason:
        'The calendar or clock button in the field: its size, its place and the room it takes in the input; M3 prints none, the field is the text field with a button in it.',
    },
    {
      token: '--mo-comp-time-picker-field-button-inset',
      reason:
        'The calendar or clock button in the field: its size, its place and the room it takes in the input; M3 prints none, the field is the text field with a button in it.',
    },
    {
      token: '--mo-comp-time-picker-field-button-size',
      reason:
        'The calendar or clock button in the field: its size, its place and the room it takes in the input; M3 prints none, the field is the text field with a button in it.',
    },
    {
      token: '--mo-comp-time-picker-field-button-top',
      reason:
        'The calendar or clock button in the field: its size, its place and the room it takes in the input; M3 prints none, the field is the text field with a button in it.',
    },
    {
      token: '--mo-comp-time-picker-field-input-end',
      reason:
        'The calendar or clock button in the field: its size, its place and the room it takes in the input; M3 prints none, the field is the text field with a button in it.',
    },
    {
      token: '--mo-comp-time-picker-gap-fields-periods',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-hand',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-hand-dot-offset',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-hand-dot-start',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-hand-length',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-hand-margin',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-hand-text',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-hand-transform',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-hand-width',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-headline-gap',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-horizontal-width',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-inline-padding',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-knob-start',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-knob-top',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-number-color',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-number-covered',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-number-fill',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-number-line-height',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-number-margin',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-number-paint',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-number-reach',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-number-size',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-number-tracking',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-number-transform',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-number-weight',
      reason:
        "The dial's geometry or the colour a number or the hand paints now (0.19.10, step 4.6); M3 draws the dial on its specs page and prints only the sizes and colours of its parts, switched here per ring and state.",
    },
    {
      token: '--mo-comp-time-picker-padding',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-period-button-color',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-time-picker-period-button-container',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-time-picker-period-button-layer',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-time-picker-period-button-layer-color',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-time-picker-period-button-layer-opacity',
      reason:
        'A state layer of the part (0.19.10, step 4.6): the layer colour and opacity switched per state, and the colour they make over the container; M3 prints the layers as per-state tokens, which the part reads from its own M3 tokens.',
    },
    {
      token: '--mo-comp-time-picker-period-button-shape',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-time-picker-period-button-title-size',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-time-picker-period-direction',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-time-picker-period-gap',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-period-height',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-period-start',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-period-width',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-row-gap',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-scroll-period-gap',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-scroll-period-height',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-scroll-separator-width',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-selector-horizontal-width',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-selector-row-gap',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-separator-width',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
    {
      token: '--mo-comp-time-picker-text',
      reason:
        "A current-value token (0.19.10, step 4.6): what the part paints now, switched per kind or state to M3's token (the token pattern, skill theme); M3 prints the values per kind and state, not this one.",
    },
    {
      token: '--mo-comp-time-picker-width',
      reason:
        'A size, space or position of the part (0.19.10, step 4.6); M3 prints it on its specs page only, not as a token, or prints it per kind and this is the one the part reads now.',
    },
  ],
  classes: [
    {
      class: 'mo-action-bar',
      reason: 'The action bar of the editor; M3 has no component of this name.',
    },
    {
      class: 'mo-arrow-link',
      reason: 'A site link with an arrow; a site part, not an M3 component.',
    },
    {
      class: 'mo-avatar-placeholder',
      reason:
        "The placeholder thumbnail of the page list (task 24): the Avatar part at the list image's size and corner, in one light tone of the primary palette.",
    },
    {
      class: 'mo-avatar',
      reason: 'M3 prints the avatar on its Lists page, not as a component with tokens.',
    },
    {
      class: 'mo-back-link',
      reason: 'A site link; a site part.',
    },
    {
      class: 'mo-blog*',
      reason: "The blog's pages and lists; a site part, not an M3 component.",
    },
    {
      class: 'mo-body',
      reason: 'The body of a page; a layout class.',
    },
    {
      class: 'mo-center',
      reason: 'A layout utility.',
    },
    {
      class: 'mo-clamp-2',
      reason: 'A text utility.',
    },
    {
      class: 'mo-container',
      reason: 'A layout utility.',
    },
    {
      class: 'mo-contents',
      reason: 'A layout utility.',
    },
    {
      class: 'mo-cover',
      reason: 'A layout utility.',
    },
    {
      class: 'mo-choice-group',
      reason: 'The choice group (buttons that fall back to a radio list); M3 has no such component.',
    },
    {
      class: 'mo-cookie',
      reason: 'The cookie notice of the site.',
    },
    {
      class: 'mo-search',
      reason:
        'The root of the Search component, round its bar and its view (Search `kind` sets the contained or divided style); M3 has the two parts, search-bar and search-view, not their wrapper.',
    },
    {
      class: 'mo-drawer',
      reason: 'The site header drawer; its M3 name is navigation-drawer, kept until the layout batch.',
    },
    {
      class: 'mo-dropdown-menu',
      reason: 'The script-driven dropdown of the site; M3 name menu, kept until the menu batch.',
    },
    {
      class: 'mo-elevated-*',
      reason: 'Elevation utility classes.',
    },
    {
      class: 'mo-elevation-*',
      reason: 'Elevation utility classes.',
    },
    {
      class: 'mo-end-block',
      reason: 'A layout utility.',
    },
    {
      class: 'mo-fill',
      reason: 'A layout utility.',
    },
    {
      class: 'mo-flush-top',
      reason: 'A layout utility.',
    },
    {
      class: 'mo-footer',
      reason: 'The site footer; a site part.',
    },
    {
      class: 'mo-grid*',
      reason: 'The layout grid utilities.',
    },
    {
      class: 'mo-header',
      reason: 'The site header; a site part.',
    },
    {
      class: 'mo-hidden',
      reason: 'A utility.',
    },
    {
      class: 'mo-home',
      reason: 'The home page; a site part.',
    },
    {
      class: 'mo-js',
      reason: 'A script flag.',
    },
    {
      class: 'mo-keep',
      reason: 'A utility.',
    },
    {
      class: 'mo-lightbox',
      reason: 'The image lightbox; M3 has no such component.',
    },
    {
      class: 'mo-link',
      reason: 'A link class.',
    },
    {
      class: 'mo-logo*',
      reason: 'The site logo; a site part.',
    },
    {
      class: 'mo-main',
      reason: 'The main landmark; a layout class.',
    },
    {
      class: 'mo-markdown',
      reason: 'The rendered text; a content class.',
    },
    {
      class: 'mo-mobile-nav',
      reason: 'The phone menu of the site header; a site part.',
    },
    {
      class: 'mo-new',
      reason: 'The what-is-new list of the editor.',
    },
    {
      class: 'mo-not-found',
      reason: 'The not-found page.',
    },
    {
      class: 'mo-page*',
      reason: 'The page and its headings; a site part.',
    },
    {
      class: 'mo-placed-block',
      reason: 'The block placement utility.',
    },
    {
      class: 'mo-popup*',
      reason: 'The site popup (an announcement); not an M3 dialog.',
    },
    {
      class: 'mo-post*',
      reason: "The blog post's header, author, list and meta; a site part.",
    },
    {
      class: 'mo-prose',
      reason: 'The rendered text; a content class.',
    },
    {
      class: 'mo-radio-group',
      reason: 'The radio group; M3 prints it with the radio button.',
    },
    {
      class: 'mo-related',
      reason: 'The related posts list.',
    },
    {
      class: 'mo-ripple',
      reason: 'The ripple of M3 state layers; a script effect, not a component.',
    },
    {
      class: 'mo-row*',
      reason: 'A layout utility.',
    },
    {
      class: 'mo-section*',
      reason: "A section of the site's text; M3 has no sections.",
    },
    {
      class: 'mo-setting-list',
      reason: 'The settings list of the editor.',
    },
    {
      class: 'mo-setting-row',
      reason: 'The settings row of the editor (a list item with a switch).',
    },
    {
      class: 'mo-share',
      reason: 'The share links of a post.',
    },
    {
      class: 'mo-site-*',
      reason: "The editor's drawing of a block and its parts.",
    },
    {
      class: 'mo-skip-link',
      reason: 'The skip link of the site.',
    },
    {
      class: 'mo-space-*',
      reason: 'Spacing utilities.',
    },
    {
      class: 'mo-stack',
      reason: 'A layout utility.',
    },
    {
      class: 'mo-staggered-grid',
      reason: 'The staggered grid of cards (docs/theme-grid.md).',
    },
    {
      class: 'mo-text-*',
      reason: "The site's text section and its parts.",
    },
    {
      class: 'mo-truncate',
      reason: 'A text utility.',
    },
    {
      class: 'mo-ui-components',
      reason: 'The components gallery of the editor.',
    },
    {
      class: 'mo-visually-hidden',
      reason: 'The accessibility utility.',
    },
  ],
};
