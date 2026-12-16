export const allow = [
  {
    token: '--mo-comp-navigation-rail-active-indicator-color',
    theme: '@role:surface-container-high',
    m3: '@role:secondary-container',
    class: 'fix',
    batch: 'app bars and navigation',
    reason:
      "The active item's indicator is surface-container-high; M3 (md.comp.navigation-rail.active-indicator.color, the baseline rail: the collapsed Expressive rail prints none) says secondary-container.",
  },
  {
    token: '--mo-comp-nav-bar-item-active-indicator-color',
    theme: '@role:surface-container-high',
    m3: '@role:secondary-container',
    class: 'fix',
    batch: 'app bars and navigation',
    reason:
      "The active item's indicator is surface-container-high; M3 (md.comp.nav-bar.item.active.indicator.color) says secondary-container.",
  },
  {
    token: '--mo-comp-nav-bar-item-active-label-text-color',
    theme: '@role:on-surface',
    m3: '@role:secondary',
    class: 'fix',
    batch: 'app bars and navigation',
    reason: "The active item's label is on-surface; M3 (md.comp.nav-bar.item.active.label-text.color) says secondary.",
  },
  {
    token: '--mo-comp-slider-label-label-text-color',
    theme: '@role:on-primary',
    m3: '@role:inverse-on-surface',
    class: 'fix',
    batch: 'the rest',
    reason: "The slider's value label text is on-primary; M3 (md.comp.slider.label.label-text.color) says inverse-on-surface.",
  },
];
