import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import colors from '@data/colors.json';
import { colorFields, colorPairs, colorRoles } from '@site/colors';
import { active, settingsOf } from './apps';
import { appIdOf, type AppDefinition } from '@morphemecms/cms/src/apps';
import { colorProblems, lowContrast, MODES, withMaterialNames, type Colors } from '@morphemecms/cms/lib/colors';
import { completeColors } from '@morphemecms/cms/lib/dynamic-colors';
import { contentColorsEngine } from '@morphemecms/cms/lib/contentColors';
import { pageColorsOutputProblems, type PageColorsHook } from '@morphemecms/cms/lib/hooks';
import oldHooks from 'virtual:old-page-colors';
import { buildProblems } from '@morphemecms/cms/lib/appProblems.mjs';
import { pageColorsHooks } from '@morphemecms/cms/lib/sandboxHooks.mjs';
import { splitPicture } from '@morphemecms/cms/lib/crop.mjs';

const site = completeColors(withMaterialNames(colors as Colors), colorRoles);
const PUBLIC = path.resolve('public');
const names = colorFields.map((f) => f.name);
const SIZE = 128;

const appFiles = import.meta.glob<{ default: AppDefinition }>('/src/apps/*/index.ts', { eager: true });

const read = new Map<string, Promise<Uint8ClampedArray | undefined>>();

function pixels(address: string): Promise<Uint8ClampedArray | undefined> {
  if (!read.has(address))
    read.set(
      address,
      (async () => {
        const file = path.join(PUBLIC, decodeURI(splitPicture(address).src));
        if (!file.startsWith(PUBLIC + path.sep)) return undefined;
        try {
          const { data } = await sharp(await fs.readFile(file))
            .resize(SIZE, SIZE, { fit: 'inside' })
            .ensureAlpha()
            .raw()
            .toBuffer({ resolveWithObject: true });
          return new Uint8ClampedArray(data.buffer, data.byteOffset, data.length);
        } catch {
          return undefined;
        }
      })(),
    );
  return read.get(address)!;
}

const readable = (c: Colors) => MODES.every((mode) => !lowContrast(c[mode], colorPairs).length);

const engine = contentColorsEngine({ pixels, roles: colorRoles, readable });

const said = new Set<string>();
const say = (id: string, why: string) => {
  if (!said.has(id)) console.warn(`[${id}] hooks/page-colors.ts: ${why}; the pages keep their colors.`);
  said.add(id);
};

function sandboxedProblems(value: unknown): string[] {
  const wrong = pageColorsOutputProblems(value, names);
  if (wrong.length || value === undefined) return wrong;
  const { light, dark } = value as Colors;
  return readable({ light, dark }) ? [] : ['The colors are hard to read in light or dark mode.'];
}

const sandbox = pageColorsHooks({ root: process.cwd(), active, problems: buildProblems(), check: sandboxedProblems });
let loaded: Promise<{ id: string; hook?: PageColorsHook; settings: Record<string, any>; sandboxed: boolean }[]> | undefined;
const hooksOfApps = () =>
  (loaded ??= (async () => {
    const old = await Promise.all(
      Object.entries(oldHooks)
        .filter(([id]) => active.includes(id))
        .map(async ([id, load]) => ({
          id,
          hook: ((await load()) as { default: PageColorsHook }).default,
          settings: settingsOf(id, Object.entries(appFiles).find(([f]) => appIdOf(f) === id)?.[1].default.settings?.values),
          sandboxed: false,
        })),
    );
    return [
      ...old,
      ...sandbox.apps.map((app) => ({ ...app, hook: undefined, settings: app.settings as Record<string, any>, sandboxed: true })),
    ].sort((a, b) => a.id.localeCompare(b.id));
  })());

export type PageColors = { colors: Colors; app?: string; picture?: string };

export async function pageColors(page: { path: string; pictures: (string | undefined)[] }): Promise<PageColors> {
  const pictures = page.pictures.filter((p): p is string => !!p);
  let found: PageColors = { colors: site };
  for (const { id, hook, settings, sandboxed } of await hooksOfApps()) {
    let made: Colors | undefined;
    let last: string | undefined;
    const reading = (picture: string) => {
      last = picture;
      return pixels(picture);
    };
    const onRead = (picture: string) => {
      last = picture;
    };
    try {
      if (sandboxed) {
        const input = { path: page.path, colors: found.colors, pictures, settings, roles: colorRoles };
        const own = new Set(pictures);
        const helpers = {
          pixels: (picture: string) => (own.has(picture) ? reading(picture) : undefined),
          readable,
          contentColors: engine.forPage(pictures, onRead),
        };
        made = (await sandbox.run(id, page.path, input, helpers)) as Colors | undefined;
        if (made) {
          found = { colors: { light: pick(made.light), dark: pick(made.dark) }, app: id, picture: last };
        }
        continue;
      }
      made = await hook!({
        path: page.path,
        colors: found.colors,
        pictures,
        settings,
        roles: colorRoles,
        pixels: reading,
        readable,
        contentColors: engine.forPage(pictures, onRead),
      });
    } catch (e) {
      say(id, `error (${(e as Error).message})`);
      continue;
    }
    if (!made) continue;
    const kept = { light: made.light, dark: made.dark };
    if (colorProblems(kept, names).length) say(id, "the colors are not the site's");
    else if (!readable(kept)) say(id, 'the colors are hard to read');
    else found = { colors: { light: pick(kept.light), dark: pick(kept.dark) }, app: id, picture: last };
  }
  return found;
}

const pick = (set: Record<string, string>) => Object.fromEntries(names.map((n) => [n, set[n]]));
