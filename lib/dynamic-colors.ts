import {
  DislikeAnalyzer,
  DynamicScheme,
  Hct,
  QuantizerCelebi,
  SchemeContent,
  SchemeExpressive,
  SchemeFidelity,
  SchemeFruitSalad,
  SchemeMonochrome,
  SchemeNeutral,
  SchemeRainbow,
  SchemeTonalSpot,
  SchemeVibrant,
  Score,
  TonalPalette,
  argbFromHex,
  argbFromRgb,
  hexFromArgb,
  sanitizeDegreesDouble,
} from '@material/material-color-utilities';
import { contrast, isColor, MODES, type ColorSet, type Colors, type Mode } from './colors';

export const VARIANTS = [
  'tonalSpot',
  'neutral',
  'vibrant',
  'expressive',
  'fidelity',
  'content',
  'monochrome',
  'rainbow',
  'fruitSalad',
] as const;
export type Variant = (typeof VARIANTS)[number];

const SCHEMES: Record<Variant, new (source: Hct, isDark: boolean, contrast: number) => DynamicScheme> = {
  tonalSpot: SchemeTonalSpot,
  neutral: SchemeNeutral,
  vibrant: SchemeVibrant,
  expressive: SchemeExpressive,
  fidelity: SchemeFidelity,
  content: SchemeContent,
  monochrome: SchemeMonochrome,
  rainbow: SchemeRainbow,
  fruitSalad: SchemeFruitSalad,
};

export const CONTRASTS = { standard: 0, medium: 0.5, high: 1 } as const;
export type Contrast = keyof typeof CONTRASTS;

const LEGACY_HARMONIES = ['analogous', 'monochromatic', 'complementary', 'splitComplementary', 'triadic'];

export const CUSTOM = 'custom';

export const BASE_COLORS = ['source', 'secondary', 'tertiary'] as const;
export type BaseColor = (typeof BASE_COLORS)[number];

export type Dynamic = {
  source: string;
  harmony?: string;
  variant?: Variant;
  contrast: Contrast;
  sourceLocked?: boolean;
  secondary?: string;
  tertiary?: string;
  kept?: 'primary'[];
};

export type ContentBased = { variant: Variant; contrast: Contrast };

export const CONTENT_VARIANT: Variant = 'content';

export type Role =
  | 'surface'
  | 'surfaceDim'
  | 'surfaceBright'
  | 'surfaceContainerLowest'
  | 'surfaceContainerLow'
  | 'surfaceContainer'
  | 'surfaceContainerHigh'
  | 'surfaceContainerHighest'
  | 'onSurface'
  | 'onSurfaceVariant'
  | 'outline'
  | 'outlineVariant'
  | 'primary'
  | 'onPrimary'
  | 'primaryContainer'
  | 'onPrimaryContainer'
  | 'secondary'
  | 'onSecondary'
  | 'secondaryContainer'
  | 'onSecondaryContainer'
  | 'tertiary'
  | 'onTertiary'
  | 'tertiaryContainer'
  | 'onTertiaryContainer'
  | 'error'
  | 'onError'
  | 'errorContainer'
  | 'onErrorContainer'
  | 'inverseSurface'
  | 'inverseOnSurface'
  | 'inversePrimary'
  | 'primaryFixed'
  | 'primaryFixedDim'
  | 'onPrimaryFixed'
  | 'onPrimaryFixedVariant'
  | 'secondaryFixed'
  | 'secondaryFixedDim'
  | 'onSecondaryFixed'
  | 'onSecondaryFixedVariant'
  | 'tertiaryFixed'
  | 'tertiaryFixedDim'
  | 'onTertiaryFixed'
  | 'onTertiaryFixedVariant'
  | 'scrim'
  | 'shadow';

export type ColorRoles = Record<string, Role | Record<Mode, Role>>;

const GRAPHIC_MIN = 3;

function roleColor(scheme: DynamicScheme, role: Role): string {
  return hexFromArgb(scheme[role]);
}

const variantOf = (dynamic: Dynamic): Variant => (dynamic.harmony === undefined && dynamic.variant) || VARIANTS[0];

function schemeOf(dynamic: Dynamic, isDark: boolean): DynamicScheme {
  const source = Hct.fromInt(argbFromHex(dynamic.source));
  const contrastLevel = CONTRASTS[dynamic.contrast];
  if (dynamic.harmony !== CUSTOM) return new SCHEMES[variantOf(dynamic)](source, isDark, contrastLevel);
  const core = (hex: string) => {
    const own = Hct.fromInt(argbFromHex(hex));
    return TonalPalette.fromHueAndChroma(own.hue, own.chroma);
  };
  const tonal = new SchemeTonalSpot(source, isDark, contrastLevel);
  return new DynamicScheme({
    sourceColorArgb: source.toInt(),
    variant: tonal.variant,
    contrastLevel,
    isDark,
    primaryPalette: core(dynamic.source),
    secondaryPalette: core(dynamic.secondary ?? dynamic.source),
    tertiaryPalette: core(dynamic.tertiary ?? dynamic.source),
    neutralPalette: tonal.neutralPalette,
    neutralVariantPalette: tonal.neutralVariantPalette,
  });
}

export function dynamicColors(dynamic: Dynamic, roles: ColorRoles): Colors {
  const set = (mode: Mode): ColorSet => {
    const scheme = schemeOf(dynamic, mode === 'dark');
    return Object.fromEntries(
      Object.entries(roles).map(([name, role]) => [name, roleColor(scheme, typeof role === 'string' ? role : role[mode])]),
    );
  };
  return { light: set('light'), dark: set('dark') };
}

const MIXED: Record<string, (set: ColorSet, mode: Mode) => string | undefined> = {
  'surface-dim': (c, mode) => (mode === 'light' ? mix(c['on-surface'], 0.12, c.surface) : c.surface),
  'surface-bright': (c, mode) => (mode === 'dark' ? mix(c['on-surface'], 0.15, c.surface) : c.surface),
  'surface-container-lowest': (c) => c.surface,
  'surface-container-low': (c) => mix(c['on-surface'], 0.03, c.surface),
  'surface-container': (c) => mix(c['on-surface'], 0.05, c.surface),
  'surface-container-high': (c) => mix(c['on-surface'], 0.08, c.surface),
  'surface-container-highest': (c) => mix(c['on-surface'], 0.11, c.surface),
  outline: (c) => mix(c['on-surface-variant'], 0.7, c.surface),
  'inverse-surface': (c) => c['on-surface'],
  'inverse-on-surface': (c) => c.surface,
  'inverse-primary': (c) => c['primary-container'],
  error: (c) => c.primary,
  'on-error': (c) => c['on-primary'],
  'error-container': (c) => c['primary-container'],
  'on-error-container': (c) => c['on-primary-container'],
  scrim: () => '#000000',
  shadow: () => '#000000',
  ...Object.fromEntries(
    ['primary', 'secondary', 'tertiary'].flatMap((f) => [
      [`${f}-fixed`, (c: ColorSet) => c[`${f}-container`]],
      [`${f}-fixed-dim`, (c: ColorSet) => mix(c[`on-${f}-container`], 0.1, c[`${f}-container`])],
      [`on-${f}-fixed`, (c: ColorSet) => c[`on-${f}-container`]],
      [`on-${f}-fixed-variant`, (c: ColorSet) => c[`on-${f}-container`]],
    ]),
  ),
};

function mix(a: string | undefined, share: number, b: string | undefined): string | undefined {
  if (!isColor(a) || !isColor(b)) return undefined;
  const channel = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  return `#${[1, 3, 5]
    .map((i) =>
      Math.round(channel(a, i) * share + channel(b, i) * (1 - share))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

export function completeColors(colors: Colors, roles: ColorRoles): Colors {
  const missing = (set: ColorSet | undefined) => !!set && Object.keys(roles).some((name) => !isColor(set[name]));
  if (!MODES.some((mode) => missing(colors[mode]))) return colors;
  const made = colors.dynamic !== undefined && !dynamicProblems(colors.dynamic).length ? dynamicColors(colors.dynamic, roles) : undefined;
  const complete = (mode: Mode): ColorSet => {
    const set = colors[mode];
    if (!missing(set)) return set;
    const from = (name: string) => (made ? made[mode][name] : MIXED[name]?.(set, mode));
    const added = Object.keys(roles)
      .filter((name) => !isColor(set[name]))
      .map((name) => [name, from(name)])
      .filter(([, value]) => isColor(value));
    return { ...set, ...Object.fromEntries(added) };
  };
  return { ...colors, light: complete('light'), dark: complete('dark') };
}

export function dynamicProblems(value: unknown, key: 'dynamic' | 'contentBased' = 'dynamic'): string[] {
  const d = (value ?? {}) as Record<string, unknown>;
  const bad = (name: string) => `${key}.${name}: ${JSON.stringify(d[name] ?? null)}`;
  const harmony = key === 'dynamic' && d.harmony !== undefined;
  const custom = key === 'dynamic' && d.harmony === CUSTOM;
  return [
    ...(key === 'contentBased' || isColor(d.source) ? [] : [bad('source')]),
    ...(harmony ? (custom || LEGACY_HARMONIES.includes(d.harmony as string) ? [] : [bad('harmony')]) : []),
    ...((harmony ? d.variant === undefined : VARIANTS.includes(d.variant as Variant)) ? [] : [bad('variant')]),
    ...(Object.hasOwn(CONTRASTS, d.contrast as string) ? [] : [bad('contrast')]),
    ...(d.kept === undefined || (custom && Array.isArray(d.kept) && d.kept.length === 1 && d.kept[0] === 'primary') ? [] : [bad('kept')]),
    ...(d.sourceLocked === undefined || (key === 'dynamic' && !custom && d.sourceLocked === true) ? [] : [bad('sourceLocked')]),
    ...(['secondary', 'tertiary'] as const).flatMap((name) =>
      custom ? (isColor(d[name]) ? [] : [bad(name)]) : d[name] === undefined ? [] : [bad(name)],
    ),
  ];
}

export function pageContrast(dynamic: Dynamic, which: 'secondary' | 'tertiary'): Record<Mode, number> {
  const of = (mode: Mode) => {
    const scheme = schemeOf(dynamic, mode === 'dark');
    return contrast(roleColor(scheme, which), roleColor(scheme, 'surface'));
  };
  return { light: of('light'), dark: of('dark') };
}

export function lowOnPage(dynamic: Dynamic, which: 'secondary' | 'tertiary'): boolean {
  const { light, dark } = pageContrast(dynamic, which);
  return light < GRAPHIC_MIN || dark < GRAPHIC_MIN;
}

function seeded<T>(run: () => T): T {
  const random = Math.random;
  let seed = 0x42688;
  Math.random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let n = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
  try {
    return run();
  } finally {
    Math.random = random;
  }
}

export function sourceColorsOf(bytes: Uint8ClampedArray): string[] {
  const pixels: number[] = [];
  for (let i = 0; i < bytes.length; i += 4) if (bytes[i + 3] === 255) pixels.push(argbFromRgb(bytes[i], bytes[i + 1], bytes[i + 2]));
  const population = seeded(() => QuantizerCelebi.quantize(pixels, 128));
  return Score.score(population, { desired: 4 })
    .filter((color) => population.has(color))
    .map(hexFromArgb);
}

const most = new Map<number, { chroma: number; tone: number }>();
function mostChroma(hue: number): { chroma: number; tone: number } {
  const key = Math.round(sanitizeDegreesDouble(hue)) % 360;
  let found = most.get(key);
  if (!found) {
    found = { chroma: 0, tone: 50 };
    for (let tone = 5; tone <= 95; tone += 2.5) {
      const chroma = Hct.from(key, 200, tone).chroma;
      if (chroma > found.chroma) found = { chroma, tone };
    }
    most.set(key, found);
  }
  return found;
}

export type WheelDot = { x: number; y: number; color: string };

function colorAt(hue: number, chroma: number, tone?: number): string {
  const most = mostChroma(hue);
  const wanted = Math.min(chroma, most.chroma);
  const inTone = tone === undefined ? undefined : Hct.from(hue, wanted, tone);
  return hexFromArgb((inTone && inTone.chroma >= wanted - 1 ? inTone : Hct.from(hue, wanted, most.tone)).toInt());
}

function onWheel(hue: number, chroma: number, tone?: number): WheelDot {
  const r = Math.min(1, chroma / mostChroma(hue).chroma);
  const angle = (hue * Math.PI) / 180;
  return { x: r * Math.sin(angle), y: -r * Math.cos(angle), color: colorAt(hue, chroma, tone) };
}

export function wheelDots(dynamic: Dynamic): WheelDot[] {
  const scheme = schemeOf(dynamic, false);
  const { tone } = Hct.fromInt(argbFromHex(dynamic.source));
  const custom = dynamic.harmony === CUSTOM;
  return [scheme.primaryPalette, scheme.secondaryPalette, scheme.tertiaryPalette].map((p, i) => {
    if (custom)
      return onWheel(
        p.hue,
        p.chroma,
        Hct.fromInt(argbFromHex([dynamic.source, dynamic.secondary, dynamic.tertiary][i] ?? dynamic.source)).tone,
      );
    const dot = onWheel(p.hue, p.chroma, i ? undefined : tone);
    return i ? { ...dot, color: hexFromArgb(DislikeAnalyzer.fixIfDisliked(Hct.fromInt(argbFromHex(dot.color))).toInt()) } : dot;
  });
}

export const canSetBaseColor = (dynamic: Dynamic, which: BaseColor) => which === 'source' || dynamic.harmony === CUSTOM;

export function withBaseColor(dynamic: Dynamic, which: BaseColor, color: string): Dynamic {
  if (dynamic.harmony === CUSTOM) return { ...dynamic, [which]: color };
  if (which !== 'source') return dynamic;
  const { harmony: _, sourceLocked: __, ...rest } = dynamic;
  return { ...rest, source: color, variant: variantOf(dynamic) };
}

export function wheelColor(x: number, y: number): string {
  const hue = sanitizeDegreesDouble((Math.atan2(x, -y) * 180) / Math.PI);
  const { chroma, tone } = mostChroma(hue);
  return hexFromArgb(Hct.from(hue, chroma * Math.min(1, Math.hypot(x, y)), tone).toInt());
}

export const toneOf = (hex: string): number => Hct.fromInt(argbFromHex(hex)).tone;

export function wheelColorAt(x: number, y: number, tone: number): string {
  const hue = sanitizeDegreesDouble((Math.atan2(x, -y) * 180) / Math.PI);
  return hexFromArgb(Hct.from(hue, mostChroma(hue).chroma * Math.min(1, Math.hypot(x, y)), tone).toInt());
}

export function wheelColors(steps = 36): { edge: string[]; middle: string } {
  const edge = Array.from({ length: steps }, (_, i) => onWheel((i * 360) / steps, 200).color);
  return { edge, middle: hexFromArgb(Hct.from(0, 0, 70).toInt()) };
}
