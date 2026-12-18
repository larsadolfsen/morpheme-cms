export const m3Components = [
  'app-bar',
  'assist-chip',
  'badge',
  'bottom-app-bar',
  'button',
  'button-group',
  'card',
  'carousel',
  'carousel-item',
  'checkbox',
  'chip',
  'chip-set',
  'circular-progress-indicator',
  'date-input',
  'date-picker',
  'dialog',
  'divider',
  'elevated-button',
  'elevated-card',
  'extended-fab',
  'fab',
  'fab-menu',
  'filled-autocomplete',
  'filled-button',
  'filled-card',
  'filled-icon-button',
  'filled-select',
  'filled-text-field',
  'filled-tonal-button',
  'filled-tonal-icon-button',
  'filter-chip',
  'full-screen-dialog',
  'icon-button',
  'input-chip',
  'linear-progress-indicator',
  'list',
  'loading-indicator',
  'menu',
  'menus',
  'nav-bar',
  'nav-rail',
  'navigation-bar',
  'navigation-drawer',
  'navigation-rail',
  'outlined-autocomplete',
  'outlined-button',
  'outlined-card',
  'outlined-segmented-button',
  'outlined-select',
  'outlined-text-field',
  'plain-tooltip',
  'primary-navigation-tab',
  'progress-indicator',
  'radio-button',
  'rich-tooltip',
  'scroll-field',
  'search-bar',
  'search-view',
  'secondary-navigation-tab',
  'select',
  'sheet',
  'slider',
  'snackbar',
  'split-button',
  'suggestion-chip',
  'switch',
  'tabs',
  'text-button',
  'text-field',
  'time-input',
  'time-picker',
  'time-pickers',
  'toolbar',
  'tooltip',
  'top-app-bar',
];

export const m3TypeRoles = [
  'body-large',
  'body-medium',
  'body-small',
  'display-large',
  'display-medium',
  'display-small',
  'headline-large',
  'headline-medium',
  'headline-small',
  'label-large',
  'label-medium',
  'label-small',
  'title-large',
  'title-medium',
  'title-small',
];

export const customTypeRoles = [];

export const customComponents = [
  {
    class: 'mo-editor-widget',
    reason: "A widget of the editor's start screen, from the widget thread; its BEM rename comes with the widget area's rebuild.",
  },
  {
    class: 'mo-editor-widgets',
    reason: "The grid of the editor's start-screen widgets, from the widget thread; its BEM rename comes with the widget area's rebuild.",
  },
  {
    class: 'mo-editor-list-loading-search-icon',
    reason: "The search icon of a list's loading state; goes with the StateNote block (migration step G4).",
  },
  {
    class: 'mo-editor-screen-heading-shown',
    reason: "The screen heading's shown state in the editor; goes with the layouts (migration step G5a).",
  },
  {
    class: 'mo-editor-wheel*',
    reason: "The colour picker's wheel and its dots (the owner approved the colour picker as a custom part, 16 Dec 2026).",
  },
  { class: 'mo-editor-score-ring*', reason: 'The score ring of the editor (the owner approved it as a custom part, 16 Dec 2026).' },
  {
    class: 'mo-skeleton*',
    reason:
      "The skeleton loader (M3 Skeleton loaders transition pattern, which has no component page, classes or tokens); new in the theme with the owner's approval, 1 Dec 2026.",
  },
  {
    class: 'mo-image-frame',
    reason:
      'The frame every image is drawn in, with its skeleton while the file loads (M3 Skeleton loaders transition pattern, which has no component page or classes); spec 2026-12-08-loading-states-design.md.',
  },
  { class: 'mo-action-bar', reason: 'The action bar of the editor; M3 has no component of this name.' },
  { class: 'mo-arrow-link', reason: 'A site link with an arrow; a site part, not an M3 component.' },
  {
    class: 'mo-avatar-placeholder',
    reason:
      "The placeholder thumbnail of the page list (task 24): the Avatar part at the list image's size and corner, in one light tone of the primary palette.",
  },
  { class: 'mo-avatar', reason: 'M3 prints the avatar on its Lists page, not as a component with tokens.' },
  { class: 'mo-back-link', reason: 'A site link; a site part.' },
  { class: 'mo-blog*', reason: "The blog's pages and lists; a site part, not an M3 component." },
  { class: 'mo-body', reason: 'The body of a page; a layout class.' },
  { class: 'mo-center', reason: 'A layout utility.' },
  { class: 'mo-clamp-2', reason: 'A text utility.' },
  { class: 'mo-container', reason: 'A layout utility.' },
  { class: 'mo-contents', reason: 'A layout utility.' },
  { class: 'mo-cover', reason: 'A layout utility.' },
  { class: 'mo-choice-group', reason: 'The choice group (buttons that fall back to a radio list); M3 has no such component.' },
  { class: 'mo-cookie', reason: 'The cookie notice of the site.' },
  {
    class: 'mo-search',
    reason:
      'The root of the Search component, round its bar and its view (Search `kind` sets the contained or divided style); M3 has the two parts, search-bar and search-view, not their wrapper.',
  },
  { class: 'mo-drawer', reason: 'The site header drawer; its M3 name is navigation-drawer, kept until the layout batch.' },
  { class: 'mo-dropdown-menu', reason: 'The script-driven dropdown of the site; M3 name menu, kept until the menu batch.' },
  { class: 'mo-elevated-*', reason: 'Elevation utility classes.' },
  { class: 'mo-elevation-*', reason: 'Elevation utility classes.' },
  { class: 'mo-end-block', reason: 'A layout utility.' },
  { class: 'mo-fill', reason: 'A layout utility.' },
  { class: 'mo-flush-top', reason: 'A layout utility.' },
  { class: 'mo-footer', reason: 'The site footer; a site part.' },
  { class: 'mo-grid*', reason: 'The layout grid utilities.' },
  { class: 'mo-header', reason: 'The site header; a site part.' },
  { class: 'mo-hidden', reason: 'A utility.' },
  { class: 'mo-home', reason: 'The home page; a site part.' },
  { class: 'mo-js', reason: 'A script flag.' },
  { class: 'mo-keep', reason: 'A utility.' },
  { class: 'mo-lightbox', reason: 'The image lightbox; M3 has no such component.' },
  { class: 'mo-link', reason: 'A link class.' },
  { class: 'mo-logo*', reason: 'The site logo; a site part.' },
  { class: 'mo-main', reason: 'The main landmark; a layout class.' },
  { class: 'mo-markdown', reason: 'The rendered text; a content class.' },
  { class: 'mo-mobile-nav', reason: 'The phone menu of the site header; a site part.' },
  { class: 'mo-new', reason: 'The what-is-new list of the editor.' },
  { class: 'mo-not-found', reason: 'The not-found page.' },
  { class: 'mo-page*', reason: 'The page and its headings; a site part.' },
  { class: 'mo-placed-block', reason: 'The block placement utility.' },
  { class: 'mo-popup*', reason: 'The site popup (an announcement); not an M3 dialog.' },
  { class: 'mo-post*', reason: "The blog post's header, author, list and meta; a site part." },
  { class: 'mo-prose', reason: 'The rendered text; a content class.' },
  { class: 'mo-radio-group', reason: 'The radio group; M3 prints it with the radio button.' },
  { class: 'mo-related', reason: 'The related posts list.' },
  { class: 'mo-ripple', reason: 'The ripple of M3 state layers; a script effect, not a component.' },
  { class: 'mo-row*', reason: 'A layout utility.' },
  { class: 'mo-section*', reason: "A section of the site's text; M3 has no sections." },
  { class: 'mo-setting-list', reason: 'The settings list of the editor.' },
  { class: 'mo-setting-row', reason: 'The settings row of the editor (a list item with a switch).' },
  { class: 'mo-share', reason: 'The share links of a post.' },
  { class: 'mo-site-*', reason: "The editor's drawing of a block and its parts." },
  { class: 'mo-skip-link', reason: 'The skip link of the site.' },
  { class: 'mo-space-*', reason: 'Spacing utilities.' },
  { class: 'mo-stack', reason: 'A layout utility.' },
  { class: 'mo-staggered-grid', reason: 'The staggered grid of cards (docs/theme-grid.md).' },
  { class: 'mo-text-*', reason: "The site's text section and its parts." },
  { class: 'mo-truncate', reason: 'A text utility.' },
  { class: 'mo-ui-components', reason: 'The components gallery of the editor.' },
  { class: 'mo-visually-hidden', reason: 'The accessibility utility.' },
];

export const customTokens = [
  {
    token: '--mo-comp-fab-margin',
    reason:
      "The page FAB's distance to the window's edge; M3 prints it in its layout guidance, not as a FAB token. Goes with the FAB revert (PR 1866).",
  },
  {
    token: '--mo-comp-fab-clearance-bottom',
    reason:
      'The height of a bar that stays at the bottom of the screen, above which the page FAB stands. Goes with the FAB revert (PR 1866).',
  },
  {
    token: '--mo-comp-fab-end-offset',
    reason: "How far a panel at the window's end pushes the page FAB in from the edge. Goes with the FAB revert (PR 1866).",
  },
  {
    token: '--mo-comp-fab-safe-end',
    reason: "The device cut-out at the page FAB's end edge, by the text direction. Goes with the FAB revert (PR 1866).",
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
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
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
    reason: 'No M3 token of this name or role found in scripts/m3-tokens/; to review in the component batch.',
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
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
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
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-card-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-card-media-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-card-subhead-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-card-text-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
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
  { token: '--mo-comp-carousel-bleed', reason: 'How far a part reaches past the page margin; M3 prints no token for it.' },
  {
    token: '--mo-comp-carousel-dot-colour',
    reason: 'No M3 token of this name or role found in scripts/m3-tokens/; to review in the component batch.',
  },
  {
    token: '--mo-comp-carousel-dot-selected-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-carousel-full-screen-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-carousel-large-item-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-carousel-small-item-max-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-carousel-small-item-min-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  { token: '--mo-comp-center-measure', reason: 'A layout part of the CMS (docs/theme-grid.md); M3 has no component for it.' },
  {
    token: '--mo-comp-checkbox-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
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
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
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
    reason: 'No M3 token of this name or role found in scripts/m3-tokens/; to review in the component batch.',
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
    reason: 'No M3 token of this name or role found in scripts/m3-tokens/; to review in the component batch.',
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
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-list-item-leading-icon-selected-color',
    reason: 'No M3 token of this name or role found in scripts/m3-tokens/; to review in the component batch.',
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
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-menu-max-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-menu-min-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-menu-padding',
    reason:
      'A padding as one CSS value (block and inline together); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-menu-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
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
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-navigation-drawer-toggle-hover',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-navigation-drawer-toggle-size',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-navigation-drawer-width-min-default',
    reason: 'How far a part reaches past the page margin; M3 prints no token for it.',
  },
  {
    token: '--mo-comp-radio-button-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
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
    reason: 'No M3 token of this name or role found in scripts/m3-tokens/; to review in the component batch.',
  },
  {
    token: '--mo-comp-slider-handle-inset',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-slider-handle-line-width',
    reason:
      "The part's outline or divider in our own words; M3 names it per state (outline, active-indicator) and the mapping is not read yet.",
  },
  {
    token: '--mo-comp-slider-height',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-slider-inactive-track',
    reason: 'No M3 token of this name or role found in scripts/m3-tokens/; to review in the component batch.',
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
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-slider-value-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-slider-value-room',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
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
    reason: 'No M3 token of this name or role found in scripts/m3-tokens/; to review in the component batch.',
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
  { token: '--mo-sys-section-*', reason: "The section colours and panes of the site's text sections; M3 has no sections." },
  {
    token: '--mo-sys-elevation-level*',
    reason: "Elevation shadows: M3's data has only shadow-color (specs/2026-11-20-elevation-design.md).",
  },
  { token: '--mo-sys-density*', reason: 'The density setting; M3 has density as a rule, not as a token.' },
  { token: '--mo-sys-motion-spring-*', reason: 'Spring easing and duration pairs; M3 prints the physics, not tokens named this way.' },
  { token: '--mo-sys-motion-ease*', reason: "Easing curves of the theme; M3's tokens are md.sys.motion.easing.*." },
  { token: '--mo-sys-ease*', reason: 'An easing curve of the theme.' },
  { token: '--mo-sys-default-transition-*', reason: "The theme's default transition." },
  { token: '--mo-sys-grid-*', reason: "The layout grid's margin, gutter and columns: M3 prints them as a table, not tokens." },
  { token: '--mo-sys-column-*', reason: "A column's place in the layout grid." },
  { token: '--mo-sys-target-*', reason: 'The touch target size and gap: M3 prints 48 dp in its accessibility text, not as a token.' },
  { token: '--mo-sys-tile-*', reason: "The image tile's fill and text colours." },
  {
    token: '--mo-sys-state-focus-indicator-color',
    reason: 'The focus indicator colour; M3 prints the width and offset, not a colour token.',
  },
  { token: '--mo-sys-shape-corner-extra-extra-large', reason: 'A shape step beyond the steps of M3 shape tokens (extra-extra-large).' },
  { token: '--mo-sys-shape-corner-extra-large-increased', reason: 'An Expressive shape step M3 prints, not as a token in the copy.' },
  { token: '--mo-sys-color-primary-hover', reason: 'A hover colour of the primary role; M3 uses a state layer.' },
  { token: '--mo-sys-color-scrim-overlay', reason: 'The scrim colour with its opacity applied.' },
  { token: '--mo-sys-panel-shadow', reason: "The shadow of the editor's panels." },
  { token: '--mo-sys-prose-space', reason: "The prose's vertical space." },
  { token: '--mo-sys-mark-in', reason: "The editor's mark inset." },
  { token: '--mo-ref-space-*', reason: 'The spacing scale of the theme; M3 prints 4 dp steps, not md.ref tokens.' },
  { token: '--mo-ref-breakpoint-*', reason: "The window size classes' widths; M3 prints them as a table." },
  { token: '--mo-comp-badge-anchor-inset', reason: 'Where the badge sits on its anchor; M3 prints the offsets on its specs page.' },
  { token: '--mo-comp-checkbox-offset', reason: "The checkbox's offset in its target; M3 prints it on the specs page." },
  { token: '--mo-comp-fab-primary-container-hover', reason: 'A hover colour; M3 uses a state layer.' },
  { token: '--mo-comp-fab-room', reason: 'The room a FAB keeps at the screen edge.' },
  { token: '--mo-comp-grid-columns', reason: 'The columns of the staggered grid (docs/theme-grid.md).' },
  { token: '--mo-comp-icon-color', reason: "The colour of an icon in its part's context." },
  {
    token: '--mo-comp-lightbox-ratio',
    reason: "A video's width / height in the lightbox, set on its box so the video is shown whole; M3 has no lightbox.",
  },
  { token: '--mo-comp-lightbox-ink', reason: "The lightbox's text colour; M3 has no lightbox." },
  { token: '--mo-comp-loading-indicator-shape-size', reason: "The loading indicator's shape size; M3 prints it on the specs page." },
  {
    token: '--mo-comp-scroll-field-item-selected-label-text-weight',
    reason: 'The weight of the selected value in a scroll field; M3 prints the selected value in a larger size, not a weight.',
  },
  { token: '--mo-comp-radio-button-offset', reason: "The radio button's offset in its target; M3 prints it on the specs page." },
  { token: '--mo-comp-ripple-opacity', reason: "The ripple's opacity; the ripple is a script effect, not an M3 component." },
  { token: '--mo-comp-side-panel-width', reason: "The editor's side panel width; M3's side sheet has its own tokens." },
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
  { token: '--mo-comp-switch-gap', reason: 'The gap of the switch row.' },
  { token: '--mo-comp-time-picker-ring', reason: "The time picker's ring; M3 prints it on the specs page." },
];

export const customCompTokens = [
  {
    token: '--mo-comp-fab-margin',
    reason:
      "The page FAB's distance to the window's edge; M3 prints 16 dp (24 dp from medium) in its layout guidance, not as a FAB token. Goes with the FAB revert (PR 1866).",
  },
  {
    token: '--mo-comp-fab-room',
    reason:
      'The room the end of a footer row leaves for the page FAB: its size and both margins; M3 has no token for the space beside a FAB. Goes with the FAB revert (PR 1866).',
  },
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
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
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
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-card-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-card-media-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-card-subhead-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-card-text-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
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
    reason: 'No M3 token of this name or role found in scripts/m3-tokens/; to review in the component batch.',
  },
  {
    token: '--mo-comp-carousel-dot-selected-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-carousel-full-screen-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-carousel-large-item-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-carousel-small-item-max-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-carousel-small-item-min-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  { token: '--mo-comp-center-measure', reason: 'A layout part of the CMS (docs/theme-grid.md); M3 has no component for it.' },
  {
    token: '--mo-comp-checkbox-gap',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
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
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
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
    reason: 'No M3 token of this name or role found in scripts/m3-tokens/; to review in the component batch.',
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
    reason: 'No M3 token of this name or role found in scripts/m3-tokens/; to review in the component batch.',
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
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-list-item-leading-icon-selected-color',
    reason: 'No M3 token of this name or role found in scripts/m3-tokens/; to review in the component batch.',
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
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-menu-max-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-menu-min-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-menu-padding',
    reason:
      'A padding as one CSS value (block and inline together); M3 prints its spaces as leading-space, trailing-space, top-space and bottom-space.',
  },
  {
    token: '--mo-comp-menu-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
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
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-navigation-drawer-toggle-hover',
    reason:
      'A state of the part drawn as one mixed colour; M3 holds states as a state layer colour and opacity token (md.sys.state) per state.',
  },
  {
    token: '--mo-comp-navigation-drawer-toggle-size',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-navigation-drawer-width-min-default',
    reason: 'How far a part reaches past the page margin; M3 prints no token for it.',
  },
  {
    token: '--mo-comp-nav-rail-expanded-width',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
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
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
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
    reason: 'No M3 token of this name or role found in scripts/m3-tokens/; to review in the component batch.',
  },
  {
    token: '--mo-comp-slider-handle-inset',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-slider-handle-line-width',
    reason:
      "The part's outline or divider in our own words; M3 names it per state (outline, active-indicator) and the mapping is not read yet.",
  },
  {
    token: '--mo-comp-slider-height',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-slider-inactive-track',
    reason: 'No M3 token of this name or role found in scripts/m3-tokens/; to review in the component batch.',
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
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
  },
  {
    token: '--mo-comp-slider-value-radius',
    reason: "A corner of a part state or size; M3 holds it as the part's shape token for that state, which the check does not map yet.",
  },
  {
    token: '--mo-comp-slider-value-room',
    reason: 'A size or spacing M3 prints only on its specs page, not as a token; it goes to scripts/m3-tokens/printed.json in batch B.',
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
    reason: 'No M3 token of this name or role found in scripts/m3-tokens/; to review in the component batch.',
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
