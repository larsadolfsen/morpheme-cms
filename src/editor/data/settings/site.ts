import * as site from '@site/editor';
import type { ColorPair } from '../../../../lib/colors';
import { backTarget, placeOf as menuPlaceOf } from '../../../../lib/menu.mjs';
import {
  activeApps,
  appFromManifest,
  appIdOf,
  scopedKinds,
  withKinds,
  type AppDefinition,
  type AppList,
  type SiteApp,
} from '../../../apps';
import {
  appBlocks,
  appEditors,
  appFiles,
  appFolders,
  appManifests,
  appImages,
  appShared,
  appStores,
  appTextFiles,
} from '../files/appFiles';
import type { AppManifest } from '../../../../lib/appManifest.mjs';
import type { BlockDefinition, SiteBlock } from '../../../blocks';
import type { ListRows } from '../../blocks/fields/context';
import { isEntryPath } from '../../../../lib/ownList.mjs';
import { ownListsOf } from '../lists/ownLists';
import { setRowLists } from '../../../standard/rows/lists';
import { inSiteLanguage, siteT, siteText, t, translatingSite } from '../../../i18n';
import { byText, type Block, type Collection, type DataFile, type Edit, type Field, type OwnedList, type Part } from '../../../schema';
import { blockTypeOf, type SharedTexts } from '../../../shared';
import { appFolder, needsOf, SCREENSHOTS, shotFiles } from '../../../store';

const written = new WeakMap<object, object>();

export const asWritten = <T extends object>(shown: T): T => (written.get(shown) as T | undefined) ?? shown;

function shownAs<T extends object>(from: T, texts: Partial<T>, link: boolean): T {
  const to = { ...from };
  for (const key of Object.keys(texts) as (keyof T)[]) if (from[key] !== undefined) to[key] = texts[key]!;
  if (link) written.set(to, from);
  return to;
}

export function translator(say: (text: string) => string, sayWritten?: (text: string) => string) {
  const shownTexts = build(say, !sayWritten);
  if (!sayWritten) return shownTexts;
  const writtenTexts = build(sayWritten, false);
  const both =
    <A extends object>(one: (x: A) => A, said: (x: A) => A) =>
    (x: A): A => {
      const to = one(x);
      written.set(to, said(x));
      return to;
    };
  return {
    ...shownTexts,
    block: both(shownTexts.block, writtenTexts.block),
    collection: both(shownTexts.collection, writtenTexts.collection),
    part: both(shownTexts.part, writtenTexts.part),
    app: both(shownTexts.app, writtenTexts.app),
  } as typeof shownTexts;
}

function build(say: (text: string) => string, link: boolean) {
  const shown = <T extends object>(from: T, texts: Partial<T>): T => shownAs(from, texts, link);
  const maybe = (text?: string) => (text === undefined ? text : say(text));
  const edit = (e?: Edit) => e && { ...e, text: say(e.text) };
  const field = (f: Field): Field =>
    shown(f, {
      label: say(f.label),
      hint: maybe(f.hint),
      edit: edit(f.edit),
      pattern: f.pattern && [f.pattern[0], say(f.pattern[1])],
      options: f.options?.map((o) => ({ ...o, label: say(o.label), hint: maybe(o.hint) })),
      add: maybe(f.add),
      singular: maybe(f.singular),
      heading: f.heading && { label: say(f.heading.label), hint: maybe(f.heading.hint) },
      toggle: f.toggle && [say(f.toggle[0]), say(f.toggle[1])],
      fields: f.fields?.map(field),
      field: f.field && field(f.field),
      blocks: f.blocks?.map(block),
    });
  const block = <B extends Block | SiteBlock>(b: B): B =>
    shown<Block | SiteBlock>(b, { label: say(b.label), hint: maybe(b.hint), edit: edit(b.edit), fields: b.fields.map(field) }) as B;
  const file = (f: DataFile): DataFile => shown(f, { label: say(f.label), fields: f.fields.map(field), root: f.root && field(f.root) });
  const collection = (c: Collection): Collection =>
    c.kind === 'files'
      ? shown(c, { label: say(c.label), singular: say(c.singular), create: maybe(c.create), files: c.files.map(file) })
      : shown(c, { label: say(c.label), singular: say(c.singular), create: maybe(c.create), fields: c.fields.map(field) });
  const part = (p: Part): Part =>
    shown(p, {
      label: say(p.label),
      fields: p.fields?.map(field),
      back: p.back && { ...p.back, label: say(p.back.label) },
      parts: p.parts?.map(part),
    });
  const group = (g: (typeof site.groups)[number]) => ({ ...g, title: say(g.title) });
  const color = (c: ColorField): ColorField => ({ ...c, label: say(c.label), hint: say(c.hint) });
  const pair = (p: ColorPair): ColorPair => ({ ...p, what: say(p.what) });
  const app = <A extends AppDefinition>(a: A): A =>
    shown<AppDefinition>(a, {
      label: say(a.label),
      hint: say(a.hint),
      description: maybe(a.description),
      releaseNotes: a.releaseNotes && Object.fromEntries(Object.entries(a.releaseNotes).map(([v, x]) => [v, say(x)])),
      screenshots: a.screenshots?.map((x) => ({ ...x, label: say(x.label) })),
      cookieList: a.cookieList?.map((c) => ({ ...c, purpose: say(c.purpose), lasts: maybe(c.lasts) })),
      settings: a.settings && { ...a.settings, fields: a.settings.fields.map(field) },
      kinds:
        a.kinds &&
        Object.fromEntries(
          Object.entries(a.kinds).map(([list, k]) => [
            list,
            {
              ...k,
              label: say(k.label),
              hint: maybe(k.hint),
              fields: k.fields?.map(field),
              variants: k.variants?.map((v) => ({ ...v, label: say(v.label) })),
            },
          ]),
        ),
      lists: a.lists?.map((l) => collection(l) as AppList),
    }) as A;
  return { block, collection, part, group, color, pair, app };
}

type ColorField = (typeof site.colorFields)[number];

const local = translator(siteText, inSiteLanguage);
const each = <T>(all: T[], one: (x: T) => T) => (translatingSite ? all.map(one) : all);

type Folders<T> = Record<string, { default: T }>;
function sharedPartsOf(blocks: Folders<BlockDefinition>, shared: Folders<SharedTexts>): Part[] {
  return Object.entries(shared).flatMap(([path, m]): Part[] => {
    const block = blocks[path.replace(/shared\.ts$/, 'index.tsx')]?.default;
    if (!block) return [];
    const type = blockTypeOf(path);
    const { fields, values, preview, upgradeValues } = m.default;
    return [
      {
        id: type,
        label: block.label,
        icon: block.icon,
        file: site.config.blockTexts,
        at: type,
        fields,
        defaults: values,
        upgradeValues,
        preview: { type, ...preview },
        back: { href: '#blocks', label: t.common.parts.blocks },
      },
    ];
  });
}
export const sharedParts = sharedPartsOf(appBlocks, appShared);
const owned = new Set(Object.keys(appBlocks).map(blockTypeOf));
const standardParts = sharedPartsOf(
  import.meta.glob<{ default: BlockDefinition }>('../../../standard/*/index.tsx', { eager: true }),
  import.meta.glob<{ default: SharedTexts }>('../../../standard/*/shared.ts', { eager: true }),
)
  .filter((p) => !owned.has(p.id))
  .map((p) => {
    const label = (siteT.blocks as Record<string, { label?: string }>)[p.id]?.label;
    if (label) written.set(p, { ...p, label });
    return p;
  });

export const writtenBlockParts: Part[] = [...site.blockParts, ...sharedParts, ...standardParts];

export const companyParts = each(
  site.companyParts.map((p) =>
    p.parts ? { ...p, parts: p.parts.map((s) => ({ ...s, back: { href: `#company/${p.id}`, label: p.label } })) } : p,
  ),
  local.part,
);
export const partScreens = site.partScreens.map((s) => ({
  ...s,
  label: translatingSite ? siteText(s.label) : s.label,
  parts: each(
    s.parts.map((p) => ({ ...p, back: { href: `#${s.id}`, label: s.label } })),
    local.part,
  ),
}));
export const appearance = each(
  site.appearance.map((p) => ({ ...p, back: { href: '#appearance', label: t.common.parts.appearance } })),
  local.part,
);
export const backFrom = (id: string) => backTarget(id, site.settings, { settingsTitle: t.common.parts.settings, siteName: site.siteName });

export const seoParts = each(
  site.seoParts.map((p) => ({ ...p, back: backFrom(p.id) })),
  local.part,
);
export const blockParts = [
  ...each(site.blockParts, local.part),
  ...[...each(sharedParts, local.part), ...standardParts].sort((a, b) => byText(a.label, b.label)),
];
export const groups = each(site.groups, local.group);
export const colorFields = each(site.colorFields, local.color);
export const colorPairs = each(site.colorPairs, local.pair);
export const settings: string[] = site.settings;

export const placeOf = (id: string): string | undefined => menuPlaceOf(id, groups, settings, t.common.parts.settings);

export function standardPageAt(key: string): string {
  const chosenIn = (p: Part) => p.file === site.config.standardPages && !!p.fields?.some((f) => f.name === key);
  const screen = [{ id: 'appearance', label: t.common.parts.appearance, parts: appearance }, ...partScreens].find((s) =>
    s.parts.some(chosenIn),
  );
  if (!screen) return '';
  return [placeOf(screen.id), screen.label, screen.parts.find(chosenIn)!.label].filter(Boolean).join(' › ');
}

export const localSiteBlock = (b: SiteBlock): SiteBlock => (translatingSite ? local.block(b) : b);

export const localApp = <A extends AppDefinition>(a: A): A => (translatingSite ? local.app(a) : a);

const appBlockPaths = Object.keys(appBlocks);
const inFolder = <T>(files: Record<string, T>, id: string) => Object.entries(files).find(([path]) => appIdOf(path) === id)?.[1];
const fromManifests: [string, AppDefinition, AppManifest][] = Object.entries(appManifests).map(([path, manifest]) => {
  const id = appIdOf(path);
  const editor = inFolder(appEditors, id)?.default;
  return [id, appFromManifest(manifest, editor, inFolder(appTextFiles, id), id), manifest];
});
const fromIndexes: [string, AppDefinition, null][] = Object.entries(appFiles)
  .map(([path, m]): [string, AppDefinition, null] => [appIdOf(path), m.default, null])
  .filter(([id]) => !fromManifests.some(([own]) => own === id));
export const writtenApps: SiteApp[] = [...fromManifests, ...fromIndexes]
  .map(([id, definition, manifest]) => {
    const store = Object.entries(appStores).find(([p]) => appIdOf(p) === id)?.[1].default;
    return {
      ...definition,
      ...(definition.kinds ? { kinds: scopedKinds(id, definition.kinds) } : {}),
      id,
      blocks: appBlockPaths.filter((p) => appIdOf(p) === id).map((p) => p.split('/').at(-2)!),
      needs: needsOf(
        appFolders[id]?.files ?? [],
        manifest ? manifest.csp : appFolders[id]?.csp,
        Object.keys(definition.widgets ?? {}).length > 0,
        manifest,
      ),
      images: [],
      ...(store ? { store } : {}),
    };
  })
  .map((a) => withImages(a))
  .sort((a, b) => byText(a.label, b.label));
export const apps: SiteApp[] = writtenApps.map((a) => withImages(localApp(a))).sort((a, b) => byText(a.label, b.label));

function withImages(app: SiteApp): SiteApp {
  const folder = `/${appFolder(app.id)}/${SCREENSHOTS}/`;
  const images = (app.screenshots ?? []).flatMap((x, i) => {
    const file = shotFiles(i, x.shows).find((f) => appImages[folder + f]);
    const src = file && appImages[folder + file];
    return src ? [{ src, label: x.label }] : [];
  });
  return { ...app, images };
}

const appOfType = new Map(appBlockPaths.map((p) => [blockTypeOf(p), appIdOf(p)]));
const standardIds = new Set(standardParts.map((p) => p.id));
export const blockGroups: { title: string; parts: Part[] }[] = [
  { title: t.blockSettings.standard, parts: blockParts.filter((p) => standardIds.has(p.id) || !appOfType.has(p.id)) },
  ...apps.map((a) => ({ title: a.label, parts: blockParts.filter((p) => !standardIds.has(p.id) && appOfType.get(p.id) === a.id) })),
]
  .map((g) => ({ ...g, parts: [...g.parts].sort((a, b) => byText(a.label, b.label)) }))
  .filter((g) => g.parts.length > 0);

const standardLists = Object.values(
  import.meta.glob<{ default: (say: typeof t) => OwnedList }>('../../../standard/ownedLists/*.ts', { eager: true }),
).map((m) => {
  const shown = m.default(t);
  written.set(shown, m.default(siteT));
  return shown;
});

const listsOf = (all: SiteApp[]) => all.flatMap((a) => a.lists ?? []);

export const writtenCollections = [...site.collections, ...standardLists.map(asWritten), ...listsOf(writtenApps)].map((c) =>
  withKinds(c, writtenApps),
);
export const collections = [...each(site.collections, local.collection), ...standardLists, ...listsOf(apps)].map((c) => {
  const merged = withKinds(c, apps);
  if (merged !== c) written.set(merged, withKinds(asWritten(c), writtenApps));
  return merged;
});

const ownedLists = [...standardLists, ...listsOf(writtenApps)];
setRowLists(ownedLists);

export const setOwnRowLists = (files: { path: string; text: string }[]) => setRowLists([...ownedLists, ...ownListsOf(files)]);

export const listExamples: ListRows = Object.fromEntries(
  ownedLists.flatMap((l) => (l.examples ? [[l.id, l.examples.map((row, i) => ({ ...row, slug: String(i + 1) }))]] : [])),
);

export const listRowsOf = (files: { path: string; text: string }[]): ListRows =>
  Object.fromEntries(
    [...ownedLists, ...ownListsOf(files)].map((l) => [
      l.id,
      files
        .filter((f) => f.path.startsWith(`${l.folder}/`) && f.path.endsWith('.json') && isEntryPath(f.path))
        .sort((a, b) => a.path.localeCompare(b.path))
        .flatMap((f): Record<string, unknown>[] => {
          try {
            return [{ ...(JSON.parse(f.text) as Record<string, unknown>), slug: f.path.slice(l.folder.length + 1, -'.json'.length) }];
          } catch {
            return [];
          }
        })
        .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0)),
    ]),
  );

export const collectionsFor = (files: { path: string; text: string }[]): Collection[] => {
  const mine = ownListsOf(files).filter((l) => !collections.some((c) => c.id === l.id));
  return mine.length ? [...collections, ...mine] : collections;
};

export const isOwnList = (files: { path: string; text: string }[], id: string) =>
  ownListsOf(files).some((l) => l.id === id) && !collections.some((c) => c.id === id);

export const icons = {
  ...site.icons,
  ...Object.fromEntries(ownedLists.map((l) => [l.id, l.icon])),
  ...Object.fromEntries(
    [...appearance, ...seoParts, ...partScreens.flatMap((s) => s.parts)].flatMap((p) => (p.icon ? [[p.id, p.icon]] : [])),
  ),
};

export const lists = [...site.lists, ...ownedLists.map((l) => l.id)];

export const listsShown = (files: { path: string; text: string }[]) => {
  const installed = activeApps(files);
  const own = ownListsOf(files).map((l) => l.id);
  return [
    ...site.lists,
    ...[...standardLists, ...listsOf(writtenApps.filter((a) => installed.includes(a.id)))].map((l) => l.id),
    ...own.filter((id) => !collections.some((c) => c.id === id)),
  ].filter((id) => id !== site.config.lists.cookies);
};
