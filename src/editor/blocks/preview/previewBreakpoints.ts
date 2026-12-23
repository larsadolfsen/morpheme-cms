import { BREAKPOINTS, type Breakpoint } from '../../../../lib/breakpoints.mjs';

export const SIZES: Breakpoint[] = ['compact', 'medium', 'expanded', 'large', 'extraLarge'];

const VARIABLE: Record<Exclude<Breakpoint, 'compact'>, string> = {
  medium: '--mo-ref-breakpoint-medium',
  expanded: '--mo-ref-breakpoint-expanded',
  large: '--mo-ref-breakpoint-large',
  extraLarge: '--mo-ref-breakpoint-extra-large',
};

export function siteBreakpoints(doc: Document | null | undefined): Record<Breakpoint, number> {
  const found: Record<Breakpoint, number> = { ...BREAKPOINTS };
  const root = doc?.documentElement;
  if (!root || !doc?.defaultView) return found;
  const style = doc.defaultView.getComputedStyle(root);
  const rem = parseFloat(style.fontSize) || 16;
  for (const name of Object.keys(VARIABLE) as (keyof typeof VARIABLE)[]) {
    const m = style
      .getPropertyValue(VARIABLE[name])
      .trim()
      .match(/^([\d.]+)(rem|px)$/);
    if (m) found[name] = parseFloat(m[1]) * (m[2] === 'rem' ? rem : 1);
  }
  return found;
}

export const sizeAt = (width: number, at: Record<Breakpoint, number>): Breakpoint =>
  SIZES.findLast((name) => width >= at[name]) ?? 'compact';

export const widthOf = (size: Breakpoint, at: Record<Breakpoint, number>) => (size === 'compact' ? 390 : at[size]);

export const HEIGHT: Record<Breakpoint, number> = { compact: 844, medium: 1024, expanded: 800, large: 800, extraLarge: 900 };

export const MIN_WIDTH = 320;
export const MAX_WIDTH = 2560;
