import { type Breakpoint, atLeast } from '../../../lib/breakpoints.mjs';

export const atLeastNow = (name: Exclude<Breakpoint, 'compact'>) => matchMedia(atLeast(name)).matches;
