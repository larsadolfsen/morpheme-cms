const SOLID = ['primary', 'secondary', 'tertiary', 'error'];
const FIXED = ['primary', 'secondary', 'tertiary'];
const SURFACES = [
  'surface-dim',
  'surface',
  'surface-bright',
  'surface-container-lowest',
  'surface-container-low',
  'surface-container',
  'surface-container-high',
  'surface-container-highest',
];

/** Material 3's matching color pairs: a container color, the content color on it, and the quieter content color, if it has one. */
export const COLOR_PAIRS = Object.fromEntries([
  ...SOLID.map((c) => [c, { on: `on-${c}` }]),
  ...SOLID.map((c) => [`${c}-container`, { on: `on-${c}-container` }]),
  ...SURFACES.map((c) => [c, { on: 'on-surface', quiet: 'on-surface-variant' }]),
  ['inverse-surface', { on: 'inverse-on-surface', quiet: 'inverse-primary' }],
  ...FIXED.flatMap((c) => ['fixed', 'fixed-dim'].map((f) => [`${c}-${f}`, { on: `on-${c}-fixed`, quiet: `on-${c}-fixed-variant` }])),
]);

/** The container colors a section or a filled card can have. */
export const CONTAINER_COLORS = Object.keys(COLOR_PAIRS);

/** The roles a section on a container color takes: what the page's roles become inside it (surface, text, quieter text and accent). A section
 * on a surface color keeps the page's text and accent. @param {string} color @returns {Record<string, string>} */
export function sectionRoles(color) {
  const { on, quiet } = COLOR_PAIRS[color];
  const roles = { surface: color };
  if (color.startsWith('surface')) return roles;
  roles['on-surface'] = on;
  roles['on-surface-variant'] = quiet && quiet !== 'inverse-primary' ? quiet : on;
  roles.primary = color === 'inverse-surface' ? 'inverse-primary' : on;
  roles['on-primary'] = color;
  return roles;
}

/** The roles a section or a card on a color swaps, so that what is read from the page is read from a token that is not swapped. */
export const PAGE_ROLES = new Set(['primary', 'on-primary', 'surface', 'on-surface', 'on-surface-variant']);

/** The custom property that holds the page's value of a role, or the role's own. @param {string} role */
export const roleVar = (role) => (PAGE_ROLES.has(role) ? `var(--mo-comp-block-page-${role})` : `var(--mo-sys-color-${role})`);
