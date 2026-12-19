import { MOTION_SCHEMES } from './motion-schemes.mjs';

export { MOTION_SCHEMES };
export type MotionScheme = (typeof MOTION_SCHEMES)[number];
export const DEFAULT_SCHEME: MotionScheme = 'expressive';

export const MOTION_KINDS = ['spatial', 'effects'] as const;
export type MotionKind = (typeof MOTION_KINDS)[number];
export const MOTION_SPEEDS = ['fast', 'default', 'slow'] as const;
export type MotionSpeed = (typeof MOTION_SPEEDS)[number];

export type Spring = { damping: number; stiffness: number };
type Springs = Record<MotionKind, Record<MotionSpeed, Spring>>;

const EFFECTS: Record<MotionSpeed, Spring> = {
  fast: { damping: 1, stiffness: 3800 },
  default: { damping: 1, stiffness: 1600 },
  slow: { damping: 1, stiffness: 800 },
};

export const SPRINGS: Record<MotionScheme, Springs> = {
  expressive: {
    spatial: { fast: { damping: 0.6, stiffness: 800 }, default: { damping: 0.8, stiffness: 380 }, slow: { damping: 0.8, stiffness: 200 } },
    effects: EFFECTS,
  },
  standard: {
    spatial: { fast: { damping: 0.9, stiffness: 1400 }, default: { damping: 0.9, stiffness: 700 }, slow: { damping: 0.9, stiffness: 300 } },
    effects: EFFECTS,
  },
  calm: { spatial: EFFECTS, effects: EFFECTS },
};

export const isMotionScheme = (value: unknown): value is MotionScheme => MOTION_SCHEMES.includes(value as MotionScheme);

export function schemeInUse(chosen: unknown, theme: unknown, standard?: unknown): MotionScheme {
  return [chosen, theme, standard].find(isMotionScheme) ?? DEFAULT_SCHEME;
}

const SETTLED = 0.001;
const STEP = 1 / 60;

function position({ damping, stiffness }: Spring, t: number): number {
  const w = Math.sqrt(stiffness);
  if (damping >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const wd = w * Math.sqrt(1 - damping * damping);
  return 1 - Math.exp(-damping * w * t) * (Math.cos(wd * t) + ((damping * w) / wd) * Math.sin(wd * t));
}

export function springCss(spring: Spring): { duration: number; easing: string } {
  let settled = 0;
  for (let t = 0; t < 3; t += 0.001) if (Math.abs(1 - position(spring, t)) >= SETTLED) settled = t;
  const duration = Math.ceil(settled * 100) / 100;
  const steps = Math.max(Math.round(duration / STEP), 8);
  const points = Array.from({ length: steps + 1 }, (_, i) => (i === steps ? 1 : +position(spring, (i / steps) * duration).toFixed(3)));
  return { duration: Math.round(duration * 1000), easing: `linear(${points.join(',')})` };
}

export const motionVariable = (kind: MotionKind, speed: MotionSpeed) => `--mo-sys-motion-spring-${speed}-${kind}`;

export function motionCss(scheme: MotionScheme): string {
  const springs = SPRINGS[scheme];
  const declarations = MOTION_KINDS.flatMap((kind) =>
    MOTION_SPEEDS.map((speed) => {
      const { duration, easing } = springCss(springs[kind][speed]);
      const name = motionVariable(kind, speed);
      return `${name}:${duration}ms ${easing};${name}-duration:${duration}ms;`;
    }),
  );
  const ease = springCss(springs.spatial.default).easing;
  const quick = springCss(springs.effects.default).easing;
  return `:root{${declarations.join('')}--mo-sys-motion-ease:${ease};--mo-sys-motion-ease-quick:${quick};}${commonTransitionCss(scheme)}`;
}

function commonTransitionCss(scheme: MotionScheme): string {
  if (scheme !== 'expressive') return '';
  const declarations = MOTION_SPEEDS.map((speed) => {
    const { duration, easing } = springCss(SPRINGS.standard.spatial[speed]);
    const name = motionVariable('spatial', speed);
    return `${name}:${duration}ms ${easing};${name}-duration:${duration}ms;`;
  });
  const pages = ':root:active-view-transition-type(forward,backward)';
  const peers = ':root:active-view-transition-type(lateral-next,lateral-previous)';
  const tabs = ':root:active-view-transition-type(tab-next,tab-previous)';
  return (
    `${pages}::view-transition-old(root),${pages}::view-transition-new(root){${declarations.join('')}}` +
    `${peers}::view-transition-old(mo-lateral),${peers}::view-transition-new(mo-lateral){${declarations.join('')}}` +
    `${tabs}::view-transition-old(mo-lateral-tabs),${tabs}::view-transition-new(mo-lateral-tabs){${declarations.join('')}}`
  );
}

export function motionSpring(kind: MotionKind, speed: MotionSpeed = 'default', scheme: MotionScheme = pageScheme()) {
  const { damping, stiffness } = SPRINGS[scheme][kind][speed];
  return { type: 'spring' as const, stiffness, damping: 2 * damping * Math.sqrt(stiffness), mass: 1 };
}

export function motionTiming(kind: MotionKind, speed: MotionSpeed = 'default', scheme: MotionScheme = pageScheme()) {
  return springCss(SPRINGS[scheme][kind][speed]);
}

export function pageScheme(): MotionScheme {
  if (typeof document === 'undefined') return DEFAULT_SCHEME;
  const scheme = document.documentElement.dataset.motionScheme;
  return isMotionScheme(scheme) ? scheme : DEFAULT_SCHEME;
}

export function inTransition(): boolean {
  return typeof document !== 'undefined' && document.documentElement.matches(':active-view-transition');
}

export function motionReduced(): boolean {
  if (typeof document === 'undefined') return true;
  return pageScheme() === 'calm' || matchMedia('(prefers-reduced-motion: reduce)').matches;
}
