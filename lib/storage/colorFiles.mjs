const camel = (name) => name.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
const kebab = (name) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const renamed = (roles = {}, rename) => Object.fromEntries(Object.entries(roles).map(([name, value]) => [rename(name), value]));

/** The fields a `ColorScheme` takes from a site's colors as `src/data/colors.json` has them. @param {Record<string, any>} colors */
export function schemeFields({ light, dark, dynamic = {} }) {
  const { source, harmony, variant, secondary, tertiary, kept, sourceLocked } = dynamic;
  return {
    ...(source ? { colorSource: source } : {}),
    ...(variant && variant !== 'tonalSpot' ? { variant } : {}),
    ...(harmony === 'custom' ? { harmony, secondary, tertiary } : {}),
    ...(kept ? { kept } : {}),
    ...(sourceLocked ? { sourceLocked } : {}),
    colors: { light: renamed(light, camel), dark: renamed(dark, camel) },
  };
}

/** The colors of a `ColorScheme` as `src/data/colors.json` has them, at standard contrast. @param {Record<string, any>} scheme */
export function colorsOfScheme({ colorSource, variant, harmony, secondary, tertiary, kept, sourceLocked, colors = {} }) {
  const dynamic = colorSource && {
    source: colorSource,
    ...(harmony === 'custom' ? { harmony, secondary, tertiary } : { variant: variant ?? 'tonalSpot' }),
    contrast: 'standard',
    ...(sourceLocked ? { sourceLocked } : {}),
    ...(kept ? { kept } : {}),
  };
  return { light: renamed(colors.light, kebab), dark: renamed(colors.dark, kebab), ...(dynamic ? { dynamic } : {}) };
}
