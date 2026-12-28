import { check } from './check';
import {
  appearance,
  collections,
  colorFields,
  colorRoles,
  companyParts,
  config,
  frontLeads,
  partScreens,
  seoParts,
  siteProblems,
} from '@site/editor';
import { colorProblems, lowContrast, MODES, withMaterialNames } from '../../../../lib/colors';
import { completeColors, dynamicProblems } from '../../../../lib/dynamic-colors';
import { APP_HOOKS, hooksOf } from '../../../../lib/hooks';
import { slugOf, type OwnedList, type Part } from '../../../schema';
import { apps, asStandardTemplate, blockProblems, siteBlocks, standardPageOf, withPageBlocks } from '../blocks/registry';
import { installedApps, settingsFile } from '../../../apps';
import { formFields } from '../../../../lib/appDefinition.mjs';
import { appFolder, SCREENSHOTS, shotFiles, shotOf } from '../../../store';
import { appFolders } from '../files/appFiles';
import { widgetsWithoutComponent } from '../dashboard/widgets';
import { colorPairs as shownPairs, writtenApps, writtenBlockParts, writtenCollections } from '../settings/site';
import { splitBlocks } from '../../../../lib/blocks.mjs';
import { ownListProblems } from '../../../../lib/ownList.mjs';
import { isRecordPath, recordProblems } from '../../../fileRecords.mjs';
import { HEADERS, SITE } from '../../../../lib/storage/pagePaths.mjs';
import { isDraftPage } from '../../../../lib/versions.mjs';
import { t } from '../../../i18n';
import { flatten, readAll, REDIRECT_FILES, type AllRedirects } from '../lists/redirectData';

const ratio = (n: number) => n.toLocaleString(config.locale, { maximumFractionDigits: 1 });

export type SiteFile = { path: string; text: string };

export function problemsOf(files: SiteFile[]): { problems: string[]; warnings: string[]; files: number; blocks: number } {
  const problems: string[] = [];
  const warnings: string[] = [];
  const byPath = new Map(files.map((f) => [f.path, f]));
  const checked = new Set<string>();
  let blocks = 0;

  const data = (
    path: string,
    fields: Parameters<typeof check>[0],
    at?: string,
    defaults?: Record<string, unknown>,
    values?: Record<string, unknown>,
    upgrade?: (value: Record<string, unknown>) => Record<string, unknown>,
  ) => {
    const file = byPath.get(path);
    if (!file) return;
    checked.add(path);
    let value: unknown;
    try {
      value = JSON.parse(file.text);
    } catch {
      return problems.push(`${path}: ${t.app.invalidJson}`);
    }
    if (at) value = { ...defaults, ...((value as Record<string, unknown>)[at] ?? {}) };
    else if (values) value = { ...values, ...(value as Record<string, unknown>) };
    if (upgrade) value = upgrade(value as Record<string, unknown>);
    const problem = check(fields, value as Record<string, unknown>);
    if (problem) problems.push(`${path}: ${problem}`);
  };

  for (const f of files) if (f.path === SITE || f.path.startsWith(HEADERS)) data(f.path, []);

  for (const c of writtenCollections) {
    if (c.kind === 'files') for (const f of c.files) data(f.file, f.root ? [...f.fields, f.root] : withPageBlocks(f.fields));
    if (c.kind === 'folder')
      for (const f of files)
        if (f.path.startsWith(`${c.folder}/`) && f.path.endsWith('.json'))
          data(f.path, c.fields, undefined, undefined, undefined, c.upgrade && ((v) => c.upgrade!(v, files)));
  }
  for (const part of [
    ...companyParts.flatMap((p) => [p, ...(p.parts ?? [])]),
    ...partScreens.flatMap((s) => s.parts),
    ...appearance,
    ...seoParts,
    ...writtenBlockParts,
  ] as Part[])
    if (part.file && part.fields) data(part.file, part.fields, part.at, part.defaults, undefined, part.upgrade);
  data(config.blockSettings, [
    { name: 'off', label: t.app.blocksOff, type: 'list', field: { name: 'type', label: t.app.block, type: 'string' } },
  ]);
  data(config.apps.installed, [
    { name: 'installed', label: t.app.appsInstalled, type: 'list', field: { name: 'id', label: t.app.app, type: 'string' } },
  ]);
  for (const app of apps)
    if (app.settings && app.identifier)
      data(settingsFile(app.identifier), formFields(app.settings.fields), undefined, undefined, app.settings.values);
  for (const id of installedApps(files))
    if (!apps.some((a) => a.id === id)) problems.push(`${config.apps.installed}: ${t.apps.missing(id, appFolder(id))}`);
  for (const app of writtenApps)
    for (const file of hooksOf(appFolders[app.id]?.files ?? []).unknown)
      problems.push(`${appFolder(app.id)}/${file}: ${t.apps.unknownHook(APP_HOOKS.map((h) => `hooks/${h}.ts`).join(', '))}`);
  for (const { app, key } of widgetsWithoutComponent(writtenApps))
    problems.push(`${appFolder(app)}/index.ts: ${t.apps.widgetNoComponent(key)}`);
  for (const app of writtenApps) {
    const blocks = siteBlocks.filter((b) => b.app === app.id).map((b) => b.type);
    const files = (appFolders[app.id]?.files ?? []).filter((f) => f.startsWith(`${SCREENSHOTS}/`));
    const wanted = (app.screenshots ?? []).map((x, i) => shotFiles(i, x.shows).map((f) => `${SCREENSHOTS}/${f}`));
    for (const x of app.screenshots ?? [])
      if (!shotOf(x.shows, app, blocks)) problems.push(`${appFolder(app.id)}: ${t.apps.unknownScreenshot(x.shows)}`);
    for (const names of wanted.filter((names) => !names.some((f) => files.includes(f))))
      problems.push(`${appFolder(app.id)}: ${t.apps.noScreenshot(names[0])}`);
    for (const file of files.filter((f) => !wanted.some((names) => names.includes(f))))
      problems.push(`${appFolder(app.id)}/${file}: ${t.apps.unlistedScreenshot}`);
  }

  const colorsFile = byPath.get(config.colors);
  if (colorsFile) {
    checked.add(colorsFile.path);
    try {
      const colors = completeColors(withMaterialNames(JSON.parse(colorsFile.text)), colorRoles);
      const bad = colorProblems(
        colors,
        colorFields.map((f) => f.name),
      );
      for (const where of bad) problems.push(`${colorsFile.path}: ${t.colors.notAColorAt(where)}`);
      if (colors.dynamic !== undefined)
        for (const where of dynamicProblems(colors.dynamic)) problems.push(`${colorsFile.path}: ${t.colors.dynamic.wrongAt(where)}`);
      if (!bad.length)
        for (const mode of MODES)
          for (const pair of lowContrast(colors[mode], shownPairs, colors.dynamic?.kept))
            problems.push(`${colorsFile.path}: ${t.colors[mode]}: ${t.colors.tooLow(pair.what, ratio(pair.ratio), ratio(pair.min))}`);
    } catch {
      problems.push(`${colorsFile.path}: ${t.app.invalidJson}`);
    }
  }

  const redirectFiles = files.filter((f) => REDIRECT_FILES.includes(f.path));
  if (redirectFiles.length) {
    redirectFiles.forEach((f) => checked.add(f.path));
    try {
      const all = readAll(redirectFiles.map((f) => ({ ...f, oid: '' })));
      const flat = flatten(all);
      if (typeof flat === 'string') problems.push(flat);
      else for (const line of chainsOf(all, flat)) problems.push(line);
    } catch {
      problems.push(`${config.siteRedirects.map}: ${t.app.invalidJson}`);
    }
  }

  for (const f of files) {
    if (!f.path.endsWith('.md')) continue;
    checked.add(f.path);
    blocks += splitBlocks(f.text, null).filter((part) => 'type' in part).length;
    const collection = collections.find((c) => c.kind === 'markdown' && f.path.startsWith(`${c.folder}/`));
    const template = collection?.kind === 'markdown' ? collection.template : undefined;
    const standard = standardPageOf(f, files);
    const front = standard?.key === 'front';
    for (const problem of blockProblems(f.text, asStandardTemplate(template, standard), front ? frontLeads : undefined))
      (isDraftPage(f.text) ? warnings : problems).push(`${f.path}: ${problem}`);
  }
  const tagList = collections.find((c) => c.id === 'categories');
  const own = ownListProblems(files, {
    dataFolder: config.folders.data,
    tags:
      tagList?.kind === 'folder'
        ? files.filter((f) => f.path.startsWith(`${tagList.folder}/`)).map((f) => slugOf(f.path, tagList.folder))
        : [],
    known: ['posts', 'testimonials', ...collections.filter((c) => c.kind === 'folder' && (c as OwnedList).asRows).map((c) => c.id)],
    blocks: files.flatMap((f) =>
      f.path.endsWith('.md') && !isDraftPage(f.text)
        ? splitBlocks(f.text, null).flatMap((part) =>
            'type' in part && part.props?.entryMode !== 'dynamic' && typeof part.props?.from === 'string' && part.props.from.trim()
              ? [{ path: f.path, from: part.props.from.trim() }]
              : [],
          )
        : [],
    ),
  });
  problems.push(...own.problems);
  own.paths.forEach((path) => checked.add(path));
  problems.push(...siteProblems(files));
  for (const f of files) if (isRecordPath(f.path, config.fileRecords)) checked.add(f.path);
  for (const p of recordProblems(files, config.fileRecords)) {
    const text =
      p.problem === 'shape'
        ? t.check.recordShape
        : p.problem === 'overlap'
          ? t.check.recordOverlap(p.value!)
          : t.check.recordDuplicate(p.value!);
    problems.push(`${p.path}: ${text}`);
  }
  return { problems, warnings, files: checked.size, blocks };
}

function chainsOf(all: AllRedirects, flat: AllRedirects): string[] {
  const lines: string[] = [];
  const compare = (file: string, was: Record<string, string>, now: Record<string, string>) => {
    for (const [from, to] of Object.entries(was)) if (now[from] !== to) lines.push(`${file}: ${t.redirects.chain(from, to, now[from])}`);
  };
  compare(config.redirects, all.own, flat.own);
  compare(config.siteRedirects.map, all.map.paths, flat.map.paths);
  compare(config.siteRedirects.map, all.map.ids, flat.map.ids);
  all.rules.forEach((line, i) => {
    if (line !== flat.rules[i]) lines.push(`${config.siteRedirects.rules}: ${t.redirects.chainRule(line.trim(), flat.rules[i].trim())}`);
  });
  return lines;
}
