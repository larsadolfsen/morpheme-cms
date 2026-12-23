export const DENSITIES = ['medium', 'small'];
export const DEFAULT_DENSITY = 'medium';

export const DENSITY_ATTRIBUTE = { medium: '0', small: '-1' };

export const readDensity = (value) => (value === 'large' ? 'medium' : DENSITIES.includes(value) ? value : null);

export function validSettings(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const clean = {};
  if ('density' in value) {
    const density = readDensity(value.density);
    if (!density) return null;
    clean.density = density;
  }
  return clean;
}
