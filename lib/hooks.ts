import { colorProblems, MODES, type Colors } from './colors.ts';
import type { ColorRoles, ContentBased } from './dynamic-colors';
import { APP_HOOKS } from './appHooks.mjs';

export { APP_HOOKS };
export type AppHook = (typeof APP_HOOKS)[number];

export function hooksOf(files: string[]): { hooks: AppHook[]; unknown: string[] } {
  const there = files.filter((f) => f.startsWith('hooks/'));
  const name = (f: string) => f.slice('hooks/'.length).replace(/\.ts$/, '');
  return {
    hooks: APP_HOOKS.filter((h) => there.includes(`hooks/${h}.ts`)),
    unknown: there.filter((f) => !f.endsWith('.ts') || !(APP_HOOKS as readonly string[]).includes(name(f))),
  };
}

export type PageColorsPage = {
  path: string;
  colors: Colors;
  pictures: string[];
  settings: Record<string, any>;
  roles: ColorRoles;
  pixels: (picture: string) => Promise<Uint8ClampedArray | undefined>;
  readable: (colors: Colors) => boolean;
  contentColors: (picture: string, choice: ContentBased) => Promise<Colors | undefined>;
};

export type PageColorsHook = (page: PageColorsPage) => Colors | undefined | Promise<Colors | undefined>;
export const definePageColors = (hook: PageColorsHook) => hook;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export function pageColorsOutputProblems(value: unknown, names: string[]): string[] {
  if (value === undefined) return [];
  if (!isObject(value)) return ['The hook must give an object with the sets "light" and "dark", or undefined.'];
  const problems: string[] = [];
  for (const mode of MODES) {
    const set = value[mode];
    if (!isObject(set)) problems.push(`The set "${mode}" must be an object of colors.`);
    else for (const name of Object.keys(set)) if (!names.includes(name)) problems.push(`"${mode}.${name}" is not a color of the site.`);
  }
  if (problems.length) return problems;
  return colorProblems(value, names).map((line) => `The color ${line} is missing or is not a hex color like #a3345a.`);
}
