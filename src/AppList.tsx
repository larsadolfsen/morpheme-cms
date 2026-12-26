import { useEffect, useId, useState, type ReactNode } from 'react';
import Screen from './editor/shell/Screen';
import { EmptyNote, Group, SupportingText, SearchRow, useKept, segmentedListClass } from './ui';
import type { TabChoice } from './editor/components/TabChoice';
import Button from '@theme/ui/Button';
import { pagesWith } from './BlockSettings';
import { ConflictError, type Change, type RepoFile, inCookieList } from './editor/data/save/github';
import { cookieChanges } from './editor/data/lists/cookieList';
import { cookiesInFiles } from '../lib/appCookies.mjs';
import type { Env } from './editor/shell/App';
import { ask, choose } from './ask';
import { appsState, activeApps, installedApps, savedSettings, settingsFile, type SiteApp } from './apps';
import { appsFileText, readAppsFile, withInstalled, withOff } from '../lib/appsFile.mjs';
import type { AppManifest } from '../lib/appManifest.mjs';
import { newAsks } from '../lib/newAsks.mjs';
import { rivalsOf, withRivalsOff } from '../lib/appTypes.mjs';
import { consentCategoriesOf, formFields } from '../lib/appDefinition.mjs';
import { applyChanges, firstStart, mergeChanges, parseInstalls, parseWorkers, withSaved } from '../lib/buildInstall.mjs';
import { CATEGORIES, categoryOf, roleOf, type Role } from '../lib/storeCategories.mjs';
import { mcpOf, serviceOf, namedService } from './editor/data/store/sectionChoice.mjs';
import { AnyIcon, Glyph, type IconComponent as Icon, type IconRef } from './icon';
import {
  appChanges,
  appFolder,
  appJsonIn,
  breaking,
  changedFiles,
  needsOf,
  notesSince,
  recordIn,
  themeChanges,
  themeFolder,
  DEVELOPER_ROUTE,
  newer,
  STORE_ROUTE,
  type AppCategory,
  type AppNeeds,
  type ShownApp,
  type StoreAdd,
  type StoreRecord,
} from './store';
import { apps, siteBlocks } from './editor/data/blocks/registry';
import { asWritten, backFrom, collections, companyParts, partScreens } from './editor/data/settings/site';
import { byText, slugify, type Part } from './schema';
import { headed, letterOf } from './Sheet';
import { config } from '@site/editor';
import { allThemes, ThemeRow, useThemeCatalog } from './ThemeStore';
import { siteT, siteText, t } from './i18n';
import { OwnerLicenses, StoreLicenseRows } from './Licenses';
import { StoreNotice, StoreRound, useStoreConnected, useStoreKey } from './StoreStatus';
import StoreSections from './StoreSections';
import type { Section } from './editor/data/store/sectionChoice.mjs';
import { StoreSearchRow, useStateFilter } from './StoreSearchRow';
import { sortChoice, useSort } from './editor/data/store/storeSort';
import { told } from './editor/data/notifications/notificationData';
import { kindAndName } from './editor/data/save/deploy';
import AppInfoTab, { needRows } from './AppInfoTab';
import { usePane } from './PaneHost';
import { useAtLeast } from './editor/hooks/useAtLeast';
import AppAdds from './AppAdds';
import AppFormPage from './AppFormPage';
import AppSettingsTab from './AppSettingsTab';
import AppEnabledSwitch from './AppEnabledSwitch';
import { INFO_KEY } from '../lib/appRoute.mjs';
import { useAppKeys } from './editor/hooks/useAppKeys';
import { busyFor } from './editor/data/save/busyAction.mjs';
import Card from '@theme/ui/Card';
import { ListItem } from '@theme/ui/List';

export const appHref = (app: SiteApp) => `#apps/${app.id}`;

export const inKinds = (screen: { apps?: AppCategory[] }, kind: AppCategory) => !!screen.apps?.some((k) => categoryOf(k).category === kind);

export function settingsHome(app: SiteApp): { route: string; label: string } | undefined {
  const kind = categoryOf(app.category).category;
  if (!kind) return undefined;
  const screen = partScreens.find((s) => inKinds(s, kind));
  if (screen) return { route: screen.id, label: screen.label };
  const company = companyParts.find((p) => p.parts && inKinds(p, kind));
  return company && { route: `company/${company.id}`, label: company.label };
}

export function settingsRoute(app: SiteApp): string | null {
  if (!app.settings || !app.identifier) return null;
  const home = settingsHome(app);
  return home && formFields(app.settings.fields).length ? `${home.route}/${app.id}` : `apps/${app.id}`;
}

export function appSettingsPart(app: SiteApp): Part | null {
  const fields = formFields(app.settings?.fields);
  if (!app.settings || !app.identifier || !fields.length) return null;
  const home = settingsHome(app);
  return {
    id: app.id,
    label: app.label,
    icon: app.icon,
    file: settingsFile(app.identifier),
    fields,
    defaults: app.settings.values,
    commit: siteT.apps.settingsOf(asWritten(app).label),
    changedTo: app.settings.changedTo,
    back: home ? { href: `#${home.route}`, label: home.label } : { href: appHref(app), label: app.label },
  };
}

export function appPartsIn(screen: { apps?: AppCategory[] }, files: RepoFile[]): Part[] {
  if (!screen.apps) return [];
  const installed = installedApps(files);
  return apps
    .filter((a) => {
      const kind = categoryOf(a.category).category;
      return !!kind && inKinds(screen, kind) && installed.includes(a.id);
    })
    .flatMap((a) => appSettingsPart(a) ?? [])
    .sort((a, b) => byText(a.label, b.label));
}

export function entriesOf(app: SiteApp, list: string, files: RepoFile[]): { href: string; title: string }[] {
  const c = collections.find((x) => x.id === list);
  if (c?.kind !== 'folder' || !c.kinds) return [];
  return files
    .filter((f) => f.path.startsWith(`${c.folder}/`) && f.path.endsWith('.json'))
    .flatMap((f) => {
      try {
        const data = JSON.parse(f.text) as Record<string, unknown>;
        return data[c.kinds!] === app.id ? [{ href: `#${f.path}`, title: c.summary(data) || f.path }] : [];
      } catch {
        return [];
      }
    });
}

export const listsOf = (app: SiteApp, files: RepoFile[]) =>
  (app.lists ?? []).map((l) => ({
    key: l.id,
    icon: l.icon,
    label: l.label,
    href: `#list/${l.id}`,
    count: files.filter((f) => f.path.startsWith(`${l.folder}/`) && f.path.endsWith('.json')).length,
  }));

export function usesOf(app: SiteApp, files: RepoFile[]): { href: string; title: string; icon: Icon }[] {
  const pages = new Map<string, { title: string; icon: Icon }>();
  for (const b of siteBlocks.filter((x) => x.app === app.id))
    for (const p of pagesWith(b.type, files)) if (!pages.has(p.path)) pages.set(p.path, { title: p.title, icon: b.icon });
  const entries = Object.entries(app.kinds ?? {}).flatMap(([list, kind]) =>
    entriesOf(app, list, files).map((e) => ({ ...e, icon: kind.icon })),
  );
  const lists = listsOf(app, files).flatMap((l) => (l.count ? [{ href: l.href, title: l.label, icon: l.icon }] : []));
  return [...[...pages].map(([path, p]) => ({ href: `#${path}`, ...p })), ...entries, ...lists];
}

export function kindsOf(app: SiteApp) {
  return Object.entries(app.kinds ?? {}).flatMap(([list, kind]) => {
    const c = collections.find((x) => x.id === list);
    return c
      ? [
          {
            key: list,
            icon: kind.icon,
            label: kind.label,
            hint: kind.hint,
            href: `#list/${c.id}`,
            one: c.singular,
            more: c.label,
            create: c.create,
          },
        ]
      : [];
  });
}

const isInstalled = (files: { path: string; text: string }[], id: string) =>
  installedApps(files).some((folder) => folder === id || apps.find((a) => a.id === folder)?.identifier === id);
const installedNow = async (env: Env, id: string) => isInstalled(await env.load([config.apps.installed]), id);

const awayStatus = (keys: boolean, data: RepoFile | undefined) => (keys || data ? t.apps.archived : t.apps.notInstalled);

const liveStatus = (off: boolean, update: boolean) => (off ? t.apps.deactivated : update ? t.apps.updateFound : undefined);

function useCatalog(env: Env, skip = false): ShownApp[] | null | 'failed' {
  const [catalog, setCatalog] = useState<ShownApp[] | null | 'failed'>(null);
  useEffect(() => {
    if (skip) return;
    let on = true;
    env.store.catalog().then(
      (apps) => on && setCatalog(apps),
      () => on && setCatalog('failed'),
    );
    return () => {
      on = false;
    };
  }, [skip]);
  return catalog;
}

const updated = new Map<string, string>();
const versionOf = (app: SiteApp) => updated.get(app.id) ?? app.store?.version ?? '';

const updateOf = (app: SiteApp, catalog: ShownApp[] | null | 'failed') => {
  const found = app.store && Array.isArray(catalog) ? catalog.find((a) => a.id === app.id) : undefined;
  return found && newer(found.version, versionOf(app)) ? found : undefined;
};

const storeIcon = (name?: string) => (name ? <AnyIcon name={name} /> : undefined);

export function Apps({ env, files, role }: { env: Env; files: RepoFile[]; role?: Role }) {
  const installed = installedApps(files);
  const { off } = appsState(files);
  const catalog = useCatalog(env);
  const store = Array.isArray(catalog) ? catalog : [];
  const [query, setQuery] = useKept('apps-search', '');
  const [sort, pickSort] = useSort();

  const rows = [
    ...apps
      .filter((a) => installed.includes(a.id))
      .map((a) => ({
        id: a.id,
        label: a.label,
        publisher: a.publisher,
        hint: a.hint,
        role: a.role,
        icon: <a.icon />,
        status: liveStatus(off.includes(a.id), !!updateOf(a, catalog)) ?? '',
      })),
    ...installed
      .filter((id) => !apps.some((a) => a.id === id))
      .map((id) => {
        const found = store.find((a) => a.id === id);
        return {
          id,
          label: found?.label ?? id,
          publisher: found?.publisher ?? '',
          hint: found?.hint ?? '',
          role: found?.role,
          icon: storeIcon(found?.icon),
          status: t.apps.pending,
        };
      }),
  ];
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const listed = rows.filter((a) => !role || (a.role ?? 'plugin') === role);
  const shown = listed
    .filter((a) => words.every((w) => `${a.label} ${a.publisher} ${a.hint}`.toLowerCase().includes(w)))
    .sort((a, b) => (sort === 'za' ? -1 : 1) * byText(a.label, b.label));
  const groups = headed(shown, (a) => letterOf(a.label));
  const title = role ? t.apps.sections[role === 'connector' ? 'connectors' : 'plugins'] : t.common.parts.apps;

  return (
    <Screen title={title} wide back={backFrom('apps')}>
      <SearchRow
        value={query}
        onChange={setQuery}
        label={t.common.searchIn(title)}
        sort={sortChoice(sort, pickSort)}
        className="mo-editor-app-list-search"
      />
      {groups.length ? (
        groups.map((g) => (
          <Group key={g.key ?? 'all'} title={g.key ?? undefined}>
            {g.items.map((a) => (
              <ListItem
                key={a.id}
                href={`#apps/${a.id}`}
                leadingIcon={a.icon}
                headline={a.label}
                supporting={[a.publisher, a.role && t.apps.roles[a.role]].filter(Boolean).join(' · ')}
                trailingSupporting={a.status}
                trailingIcon="keyboard_arrow_right"
              />
            ))}
          </Group>
        ))
      ) : !role || listed.length ? (
        <EmptyNote>{t.common.noMatch}</EmptyNote>
      ) : (
        <EmptyNote>{t.apps.noneInstalled(title)}</EmptyNote>
      )}
    </Screen>
  );
}

const backToStore = { href: `#${STORE_ROUTE}`, label: t.apps.find };

function allApps(catalog: ShownApp[] | null | 'failed') {
  const store = Array.isArray(catalog) ? catalog : [];
  return [
    ...store.map((a) => ({ ...a, glyph: storeIcon(a.icon) })),
    ...apps
      .filter((a) => !a.store && !store.some((s) => s.id === a.id))
      .map((a) => ({
        id: a.id,
        label: a.label,
        hint: a.hint,
        publisher: a.publisher,
        category: categoryOf(a.category).category,
        role: a.role ?? 'plugin',
        needs: a.needs,
        words: [a.label, a.hint, a.publisher, ...(a.keywords ?? [])].join(' ').toLowerCase(),
        glyph: <a.icon />,
      })),
  ];
}

function connectsOf(app: { role?: Role; service?: unknown; needs?: AppNeeds; mcp?: unknown }) {
  if (!app.needs || !app.role) return null;
  if (app.role !== 'connector') return { connector: false, service: '', name: '' };
  return { connector: true, service: serviceOf(app), name: namedService(app), mcp: mcpOf(app.mcp) };
}

const developerHref = (name: string) => `#${DEVELOPER_ROUTE}/${slugify(name)}`;

function AppRow({ app, installed, off }: { app: ReturnType<typeof allApps>[number]; installed: boolean; off: boolean }) {
  const service = app.role === 'connector' ? serviceOf(app) : '';
  const connects = service ? t.apps.connectsTo(service) : '';
  return (
    <ListItem
      href={`#apps/${app.id}`}
      leadingIcon={app.glyph}
      headline={app.label}
      supporting={connects ? `${app.hint} · ${connects}` : app.hint}
      trailingSupporting={installed && (liveStatus(off, false) ?? t.apps.installed)}
      trailingIcon="keyboard_arrow_right"
    />
  );
}

export function DeveloperPage({ slug, env, files }: { slug: string; env: Env; files: RepoFile[] }) {
  const installed = installedApps(files);
  const { off } = appsState(files);
  const catalog = useCatalog(env);
  const themeCatalog = useThemeCatalog(env);
  const theirs = allApps(catalog)
    .filter((a) => slugify(a.publisher) === slug)
    .sort((a, b) => byText(a.label, b.label));
  const theirThemes = allThemes(themeCatalog)
    .filter((x) => slugify(x.author) === slug)
    .sort((a, b) => byText(a.name, b.name));
  const name = theirs[0]?.publisher ?? theirThemes[0]?.author;
  return (
    <Screen title={name ?? t.apps.developer} wide back={backToStore}>
      {name && (
        <ul className={segmentedListClass}>
          <ListItem
            leadingIcon="account_circle"
            headline={name}
            supporting={[theirs.length && t.apps.appCount(theirs.length), theirThemes.length && t.library.themeCount(theirThemes.length)]
              .filter(Boolean)
              .join(' · ')}
            truncate
          />
        </ul>
      )}
      {theirs.length > 0 && (
        <Group title={t.apps.developerApps}>
          {theirs.map((a) => (
            <AppRow key={a.id} app={a} installed={installed.includes(a.id)} off={off.includes(a.id)} />
          ))}
        </Group>
      )}
      {theirThemes.length > 0 && (
        <Group title={t.common.parts.themes}>
          {theirThemes.map((x) => (
            <ThemeRow key={x.id} of={x} />
          ))}
        </Group>
      )}
      {!name &&
        (catalog === null || themeCatalog === null ? (
          <EmptyNote busy>{t.apps.loadingStore}</EmptyNote>
        ) : (
          <EmptyNote>{t.apps.noDeveloper}</EmptyNote>
        ))}
    </Screen>
  );
}

export function DeveloperRow({ name }: { name: string }) {
  return (
    <Group title={t.apps.developer}>
      <ListItem href={developerHref(name)} leadingIcon="account_circle" headline={name} trailingIcon="keyboard_arrow_right" />
    </Group>
  );
}

export function StorePage({ env, files, section }: { env: Env; files: RepoFile[]; section?: Section }) {
  return <StoreSections env={env} files={files} section={section} />;
}

export function RoleStore({ env, files, role, header }: { env: Env; files: RepoFile[]; role: Role; header: ReactNode }) {
  return <StoreRound>{(again) => <StoreScreen env={env} files={files} again={again} role={role} header={header} />}</StoreRound>;
}

function StoreScreen({
  env,
  files,
  again,
  role,
  header,
}: {
  env: Env;
  files: RepoFile[];
  again: () => void;
  role: Role;
  header: ReactNode;
}) {
  const installed = installedApps(files);
  const { off } = appsState(files);
  const key = useStoreKey();
  const catalog = useCatalog(env);
  const connected = useStoreConnected(env);
  const [query, setQuery] = useKept('store-search', '');
  const [sort, pickSort] = useSort();
  const [kept, setCategory] = useKept<AppCategory | ''>('store-category', '');
  const category = categoryOf(kept).category ?? '';
  const stateFilter = useStateFilter('store');

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const order = (a: string, b: string) => (sort === 'za' ? -1 : 1) * byText(a, b);
  const appGroups = headed(
    allApps(catalog)
      .filter((a) => a.role === role)
      .filter((a) => words.every((w) => a.words.includes(w)))
      .filter((a) => !category || a.category === category)
      .filter((a) => !stateFilter.state || installed.includes(a.id) === (stateFilter.state === 'installed'))
      .sort((a, b) => order(a.label, b.label)),
    (a) => letterOf(a.label),
  );
  const categoryGroup = {
    title: t.apps.categoryFilter,
    value: category,
    options: [{ value: '', label: t.apps.allCategories }, ...CATEGORIES.map((value) => ({ value, label: t.apps.categories[value] }))],
    onChange: (v: string) => setCategory(v as AppCategory | ''),
  };
  const categoryChip = category && { key: 'category', label: t.apps.categories[category], clear: () => setCategory('') };

  return (
    <Screen title={t.apps.find} wide back={backFrom('appstore')}>
      {header}
      <StoreSearchRow
        query={query}
        onQuery={setQuery}
        label={t.apps.searchStore}
        sort={sort}
        pickSort={pickSort}
        groups={[categoryGroup, stateFilter.group]}
        chips={[categoryChip, stateFilter.chip]}
      />
      <StoreNotice connected={connected} read={catalog} mayChange={key?.mayChange ?? false} again={again} />
      {catalog === null ? null : !appGroups.length ? (
        <EmptyNote>{t.common.noMatch}</EmptyNote>
      ) : (
        appGroups.map((g) => (
          <Group key={g.key ?? 'all'} title={g.key ?? undefined}>
            {g.items.map((a) => (
              <AppRow key={a.id} app={a} installed={installed.includes(a.id)} off={off.includes(a.id)} />
            ))}
          </Group>
        ))
      )}
    </Screen>
  );
}

const recordOf = (app: ShownApp): StoreRecord => ({ version: app.version, ref: app.version, files: app.files });

type AppFile = { path: string; content: string | Uint8Array };

function newAskRows(id: string, current: RepoFile[], next: AppFile[], all: { path: string }[] = next) {
  const content = next.find((f) => f.path === 'app.json')?.content ?? 'null';
  const wanted = JSON.parse(typeof content === 'string' ? content : new TextDecoder().decode(content)) ?? {};
  const root = appFolder(id);
  const had = current.map(({ path }) => path.slice(root.length + 1));
  const asks = newAsks({ ...appJsonIn(current, root), files: had }, { ...wanted, files: all.map(({ path }) => path) });
  if (!asks) return null;
  const connects = asks.mcp && { connector: true, service: '', name: '', mcp: mcpOf(asks.mcp) };
  return needRows(needsOf(asks.files ?? [], false, asks as AppManifest), connects, wanted.permissions);
}

async function saveApp(env: Env, message: string, change: string, changes: Change[], apps: RepoFile | undefined) {
  const oids = await env.commit(message, changes, change);
  const site = changes.filter((c) => c.path === config.apps.installed || inCookieList(c.path));
  const saved = site.flatMap((c) => (typeof c.content === 'string' ? [{ path: c.path, oid: oids[c.path], text: c.content }] : []));
  const removed = site.filter((c) => c.content === null).map((c) => c.path);
  const [first, ...more] = saved.length ? saved : apps ? [apps] : [];
  if (first) env.onSaved(first, { files: more, removed });
  return { saved, removed };
}

let autoUpdated = false;

export async function autoUpdate(env: Env, files: RepoFile[]) {
  if (autoUpdated) return;
  autoUpdated = true;
  const installed = installedApps(files);
  const file = files.find((f) => f.path === config.apps.installed);
  const catalog = await env.store.catalog().catch(() => [] as ShownApp[]);
  let state = files;
  const waits = ({ id, version }: ShownApp, text: string) => {
    if (!told('updates', `${id}@${version}`)) env.notify({ text, edit: { text: t.apps.whatsNew, to: `apps/${id}` }, kind: 'updates' });
  };
  for (const app of apps.filter((a) => a.store && installed.includes(a.id))) {
    const next = catalog.find((a) => a.id === app.id);
    if (!next || !newer(next.version, versionOf(app))) continue;
    try {
      const current = await env.folder(appFolder(app.id));
      const record = recordIn(current, appFolder(app.id)) ?? app.store!;
      if (!newer(next.version, record.version)) continue;
      if (breaking(next.version, record.version)) {
        waits(next, t.apps.breakingFound(next.label, next.version));
        continue;
      }
      if (changedFiles(app.id, record, current).length) continue;
      const appJson = await env.store.files({ ...next, files: next.files.filter(({ path }) => path === 'app.json') });
      if (newAskRows(app.id, current, appJson, next.files)) {
        waits(next, t.apps.asksFound(next.label, next.version));
        continue;
      }
      const wanted = { files: await env.store.files(next), record: recordOf(next) };
      const changes = [...appChanges(app.id, current, wanted, file), ...cookieChanges(app.id, cookiesInFiles(wanted.files), state)];
      const change = t.app.changes.updated(kindAndName(t.app.changes.app, next.label), next.version);
      const { saved, removed } = await saveApp(env, siteT.apps.commit.update(next.written, next.version), change, changes, file);
      state = withSaved(state, saved, removed);
      updated.set(app.id, next.version);
      env.notify({
        text: t.apps.autoUpdated(next.label, next.version),
        edit: { text: t.apps.whatsNew, to: `apps/${app.id}` },
        kind: 'updates',
      });
    } catch (e) {
      console.warn(`${app.id}:`, e);
    }
  }
}

let buildInstalled = false;

export async function commitBuildInstalls(env: Env, files: RepoFile[]) {
  if (buildInstalled) return;
  buildInstalled = true;
  const res = await fetch('/editor/build-installs.json', { cache: 'no-store' }).catch(() => null);
  const text = res?.ok ? await res.text() : null;
  const list = parseInstalls(text);
  const workers = parseWorkers(text);
  const file = files.find((f) => f.path === config.apps.installed);
  let state = files;
  const done: typeof list = [];
  const all: Change[] = [];
  for (const install of list) {
    try {
      const root = install.kind === 'theme' ? themeFolder(install.id) : appFolder(install.id);
      const current = await env.folder(root);
      const record = recordIn(current, root);
      if (firstStart(install, record, record ? changedFiles(install.id, record, current, root) : [], newer) !== 'commit') continue;
      const wanted = {
        files: await env.store.files({ files: install.files, label: install.label }),
        record: { version: install.version, ref: install.version, files: install.files },
      };
      const changes =
        install.kind === 'theme'
          ? themeChanges(install.id, current, wanted)
          : [
              ...appChanges(
                install.id,
                current,
                wanted,
                state.find((f) => f.path === config.apps.installed),
              ),
              ...cookieChanges(install.id, cookiesInFiles(wanted.files), state),
            ];
      all.push(...changes);
      state = applyChanges(state, changes);
      done.push(install);
    } catch (e) {
      console.warn(`${install.id}:`, e);
    }
  }
  if (!done.length) return;
  try {
    const changes = mergeChanges(all);
    if (workers && done.some((i) => i.kind === 'app')) {
      const [now] = await env.load(['worker/apps.js']);
      if (now?.text !== workers) changes.push({ path: 'worker/apps.js', content: workers, oid: now?.oid ?? null });
    }
    const messages = done.map((i) =>
      i.kind === 'theme' ? siteT.library.themeCommits.update(i.label, i.version) : siteT.apps.commit.update(i.label, i.version),
    );
    const message = [messages[0], ...(messages.length > 1 ? ['', ...messages.slice(1)] : [])].join('\n');
    const change = done
      .map((i) => t.app.changes.updated(kindAndName(i.kind === 'theme' ? t.app.changes.theme : t.app.changes.app, i.label), i.version))
      .join(', ');
    if (done.some((i) => i.kind === 'app')) await saveApp(env, message, change, changes, file);
    else await env.commit(message, changes, change);
    for (const i of done) env.notify({ text: t.apps.autoUpdated(i.label, i.version), kind: 'updates' });
  } catch (e) {
    console.warn('build installs:', e);
  }
}

async function confirmRivals(
  app: { id: string; label: string; category?: string; subcategory?: string },
  files: RepoFile[],
): Promise<string[] | null> {
  const rivals = rivalsOf(app, apps, activeApps(files));
  if (!rivals.length) return [];
  const others = rivals.map((id) => apps.find((a) => a.id === id)?.label ?? id);
  const type = categoryOf(app.category, app.subcategory).subcategory as keyof typeof t.apps.subcategories;
  const yes = await ask(t.apps.oneOfType(t.apps.subcategories[type], app.label, others.join(', ')), t.apps.activate);
  return yes ? rivals : null;
}

type StoreAction = 'install' | 'update' | 'uninstall';

function useStoreActions(env: Env, files: RepoFile[]) {
  const [running, setRunning] = useState<{ id: string; action: StoreAction; asking: boolean } | null>(null);
  const saving = !!running;
  const file = files.find((f) => f.path === config.apps.installed);

  async function change(
    id: string,
    action: StoreAction,
    text: { busy: string; done: string; commit: string; change: string; kind?: 'saved' | 'updates' },
    next: () => Promise<Parameters<typeof appChanges>[2]>,
    go: (current: RepoFile[], wanted: AppFile[]) => Promise<boolean> = async () => true,
    rivals: string[] = [],
  ): Promise<boolean> {
    setRunning({ id, action, asking: false });
    env.notify({ text: text.busy });
    try {
      const [current, wanted] = await Promise.all([env.folder(appFolder(id)), next()]);
      if (!(await go(current, wanted?.files ?? []))) {
        env.notify(null);
        return false;
      }
      setRunning({ id, action, asking: false });
      env.notify({ text: text.busy });
      const withRivals = file && rivals.length ? { ...file, text: appsFileText(withRivalsOff(readAppsFile(file.text), rivals)) } : file;
      const cookies = cookieChanges(id, wanted ? cookiesInFiles(wanted.files) : null, files);
      await saveApp(env, text.commit, text.change, [...appChanges(id, current, wanted, withRivals), ...cookies], file);
      env.notify({ text: text.done, kind: text.kind ?? 'saved' });
      return true;
    } catch (e) {
      env.notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
      return false;
    } finally {
      setRunning(null);
    }
  }

  return {
    saving,
    busy: (id: string, action: StoreAction) => busyFor(running, id, action),
    async install(app: ShownApp) {
      const rivals = await confirmRivals(app, files);
      if (!rivals) return false;
      return change(
        app.id,
        'install',
        {
          busy: t.apps.installing,
          done: t.apps.isInstalledSoon(app.label),
          commit: siteT.apps.commit.install(app.written),
          change: t.app.changes.installed(kindAndName(t.app.changes.app, app.label), app.version),
        },
        async () => ({ files: await env.store.files(app), record: recordOf(app) }),
        undefined,
        rivals,
      );
    },
    async update(app: ShownApp, record: StoreRecord) {
      const done = await change(
        app.id,
        'update',
        {
          busy: t.apps.updating,
          done: t.apps.isUpdatedSoon(app.label, app.version),
          commit: siteT.apps.commit.update(app.written, app.version),
          change: t.app.changes.updated(kindAndName(t.app.changes.app, app.label), app.version),
          kind: 'updates',
        },
        async () => ({ files: await env.store.files(app), record: recordOf(app) }),
        async (current, wanted) => {
          env.notify(null);
          setRunning({ id: app.id, action: 'update', asking: true });
          return askUpdate(
            app.label,
            record.version,
            app.version,
            notesSince(app.releaseNotes, record.version, app.version),
            changedFiles(app.id, record, current),
            newAskRows(app.id, current, wanted),
          );
        },
      );
      if (done) updated.set(app.id, app.version);
      return done;
    },
    uninstall: (id: string, label: string, written: string) =>
      change(
        id,
        'uninstall',
        {
          busy: t.apps.uninstalling,
          done: t.apps.isUninstalled(label),
          commit: siteT.apps.commit.uninstall(written),
          change: t.app.changes.uninstalled(kindAndName(t.app.changes.app, label)),
        },
        async () => null,
      ),
  };
}

export async function askUpdate(
  name: string,
  from: string,
  version: string,
  notes: { version: string; text: string }[],
  changed: string[],
  asks: ReactNode[] | null = null,
) {
  const big = breaking(version, from);
  if (!notes.length && !changed.length && !big && !asks) return true;
  const answer = await choose({
    title: t.apps.askUpdate(name, version),
    notes: [
      ...(asks ? [{ title: t.apps.newPermissions, rows: asks }] : []),
      ...notes.map((n) => ({ title: t.apps.version(n.version), text: n.text })),
    ],
    text: [asks && t.apps.asksMore, big && t.apps.breaking, changed.length && t.apps.overwrites].filter(Boolean).join(' '),
    choices: [{ value: 'yes', label: asks ? t.apps.allowAndUpdate : t.apps.updateNow }],
  });
  return !!answer;
}

const newsOf = (notes: Record<string, string> | undefined, version: string) => notesSince(notes, '0', version).slice(0, 3);

function AppHead({
  icon,
  label,
  publisher,
  status,
  version,
  hint,
}: {
  icon?: IconRef;
  label: string;
  publisher: string;
  status: string;
  version?: string;
  hint: string;
}) {
  return (
    <div className="mo-grid mo-grid-2">
      <Card
        kind="outlined"
        icon={icon && <Glyph icon={icon} size={24} />}
        headline={label}
        subhead={[t.apps.publisher(publisher), status, version && t.apps.version(version)].filter(Boolean).join(' · ')}
        supporting={hint}
      />
    </div>
  );
}

function useStoreImages(env: Env, app: ShownApp | undefined) {
  const [images, setImages] = useState<{ src: string; label: string }[]>([]);
  useEffect(() => {
    if (!app?.screenshots?.length) return;
    let on = true;
    let made: string[] = [];
    env.store.screenshots(app).then((found) => {
      made = found.map((x) => x.src);
      if (on) setImages(found);
      else made.forEach((src) => URL.revokeObjectURL(src));
    });
    return () => {
      on = false;
      made.forEach((src) => URL.revokeObjectURL(src));
    };
  }, [app?.id, app?.version]);
  return images;
}

function useStoreNeeds(env: Env, app: ShownApp | undefined) {
  const [read, setRead] = useState<{ needs?: AppNeeds; failed: boolean }>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let on = true;
    setRead(undefined);
    if (app)
      env.store.needs(app).then(
        (needs) => on && setRead({ needs, failed: false }),
        () => {
          if (!on) return;
          setRead({ failed: true });
          env.notify({ text: t.apps.storeFailed, error: true });
        },
      );
    return () => {
      on = false;
    };
  }, [app?.id, app?.version, attempt]);
  return { ...read, ready: read?.failed === false, retry: () => setAttempt((n) => n + 1) };
}

function PageActions({ main, children }: { main?: ReactNode; children: ReactNode }) {
  const headlineId = useId();
  const beside = useAtLeast('large');
  const stacked = (
    <div className="mo-stack mo-row-start">
      {main}
      {children}
    </div>
  );
  const pane = usePane(beside ? { headline: t.apps.actions, headlineId, permanent: true, children: stacked } : null);
  return (
    <>
      {pane.portal}
      {!beside && (
        <div className="mo-row mo-row-wrap">
          {children}
          {main}
        </div>
      )}
    </>
  );
}

type AwayProps = {
  id: string;
  env: Env;
  label: string;
  written: string;
  keys: ReturnType<typeof useAppKeys>;
  data: RepoFile | undefined;
  disabled: boolean;
  install?: (disabled: boolean) => ReactNode;
};

function AwayActions({ id, env, label, written, keys, data, disabled, install }: AwayProps) {
  const [deleting, setDeleting] = useState(false);
  const off = disabled || deleting || keys.busy;

  async function deleteData({ path, oid }: RepoFile) {
    const sure = await choose({
      title: t.apps.deleteDataTitle(label),
      text: t.apps.deleteDataText,
      choices: [{ value: 'delete', label: t.apps.deleteData }],
    });
    if (!sure) return;
    setDeleting(true);
    env.notify({ text: t.common.deleting });
    try {
      if (await installedNow(env, id)) throw new Error(t.apps.installedAgain);
      const change = t.app.changes.deleted(t.apps.dataOf(label));
      await env.commit(siteT.apps.commit.deleteData(written), [{ path, content: null, oid }], change);
      env.forget([path]);
      env.notify({ text: t.apps.dataDeleted(label), kind: 'saved' });
    } catch (e) {
      env.notify({ text: t.apps.dataNotDeleted((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setDeleting(false);
    }
  }

  const start = install?.(off);
  if (!keys.saved && !data && !start) return null;
  return (
    <PageActions main={start}>
      {keys.saved && (
        <Button kind="text" disabled={off} busy={keys.busy} onClick={keys.remove}>
          {t.apps.deleteKeys}
        </Button>
      )}
      {data && (
        <Button kind="text" disabled={off} busy={deleting} onClick={() => deleteData(data)}>
          {t.apps.deleteData}
        </Button>
      )}
    </PageActions>
  );
}

export function StoreAppPage({ id, env, files }: { id: string; env: Env; files: RepoFile[] }) {
  const catalog = useCatalog(env);
  const { saving, busy, install, uninstall } = useStoreActions(env, files);
  const pending = installedApps(files).includes(id);
  const app = Array.isArray(catalog) ? catalog.find((a) => a.id === id) : undefined;
  const images = useStoreImages(env, app);
  const { needs, failed, ready, retry } = useStoreNeeds(env, app);
  const here = isInstalled(files, id);
  const keys = useAppKeys(here ? undefined : id, app?.label ?? id, () => installedNow(env, id));
  const data = here ? undefined : savedSettings(id, files);

  const row = (a: StoreAdd, key: string) => <ListItem key={key} leadingIcon={storeIcon(a.icon)} headline={a.label} supporting={a.hint} />;
  const kinds = app?.adds.kinds ?? [];
  const listName = (list: string) => collections.find((c) => c.id === list)?.label ?? list;

  return (
    <Screen title={app?.label ?? (pending ? id : t.apps.find)} wide back={pending ? backToApps : backToStore}>
      {app && (
        <div className="mo-stack">
          <AppHead
            icon={storeIcon(app.icon)}
            label={app.label}
            publisher={app.publisher}
            status={pending ? t.apps.pending : awayStatus(keys.saved, data)}
            version={app.version}
            hint={app.hint}
          />
          <AppInfoTab
            images={images}
            description={app.description}
            news={newsOf(app.releaseNotes, app.version)}
            needs={needs}
            connects={connectsOf({ ...app, role: roleOf({ needs }), needs })}
            notifies={app.notifies?.map((label) => ({ label }))}
            cookies={app.cookies ?? []}
            consent={!!app.consent}
            publisher={app.publisher}
            licenses={<StoreLicenseRows licenses={app.licenses} name={app.label} author={app.publisher} version={app.version} />}
          >
            {app.adds.blocks.length > 0 && <Group title={t.apps.blocks}>{app.adds.blocks.map((a, i) => row(a, `${i}`))}</Group>}
            {app.adds.lists.length > 0 && <Group title={t.apps.lists}>{app.adds.lists.map((a, i) => row(a, `${i}`))}</Group>}
            {[...new Set(kinds.map((k) => k.list))].map((list) => (
              <Group key={list} title={listName(list)}>
                {kinds.filter((k) => k.list === list).map((k, i) => row(k, `${i}`))}
              </Group>
            ))}
          </AppInfoTab>
        </div>
      )}
      {!app &&
        (catalog === null ? (
          <EmptyNote busy>{t.apps.loadingStore}</EmptyNote>
        ) : (
          <EmptyNote>{catalog === 'failed' ? t.apps.storeFailed : t.apps.notInStore}</EmptyNote>
        ))}
      {pending ? (
        <PageActions>
          <Button
            kind="outlined"
            disabled={saving}
            busy={busy(id, 'uninstall')}
            onClick={async () => {
              const label = app?.label ?? id;
              if (await ask(t.apps.askUninstall(label), t.apps.uninstall)) uninstall(id, label, app?.written ?? id);
            }}
          >
            {t.apps.uninstall}
          </Button>
          <SupportingText>{t.apps.pendingHint}</SupportingText>
        </PageActions>
      ) : (
        <AwayActions
          id={id}
          env={env}
          label={app?.label ?? id}
          written={app?.written ?? id}
          keys={keys}
          data={data}
          disabled={saving}
          install={(off) =>
            app &&
            (failed ? (
              <Button disabled={off} onClick={retry}>
                {t.apps.tryAgain}
              </Button>
            ) : (
              <Button disabled={off || !ready} busy={busy(app.id, 'install')} onClick={() => install(app)}>
                {t.apps.install}
              </Button>
            ))
          }
        />
      )}
    </Screen>
  );
}

const backToApps = { href: '#apps', label: t.common.parts.apps };

type AppProps = { app: SiteApp; env: Env; files: RepoFile[] };

type AppTab = 'settings' | 'information';

const tabsOf = (app: SiteApp, tab: AppTab): TabChoice<AppTab> => ({
  kind: 'secondary',
  label: t.apps.tabs,
  value: tab,
  options: [
    { value: 'settings', label: t.apps.tabSettings },
    { value: 'information', label: t.apps.tabInfo },
  ],
  onChange: (v) => (location.hash = v === 'settings' ? appHref(app) : `${appHref(app)}/${INFO_KEY}`),
});

export function AppPage({ app, env, files, tab, page }: AppProps & { tab: AppTab; page?: string }) {
  if (!installedApps(files).includes(app.id))
    return (
      <Screen title={app.label} wide back={backToStore}>
        <AppContent app={app} env={env} files={files} tab="information" />
      </Screen>
    );
  const part = appSettingsPart(app);
  const content = (fields?: ReactNode) => <AppContent app={app} env={env} files={files} tab={tab} fields={fields} />;
  return part ? (
    <AppFormPage app={app} part={part} env={env} files={files} page={page} tabs={tabsOf(app, tab)} back={backToApps}>
      {content}
    </AppFormPage>
  ) : (
    <Screen title={app.label} wide back={backToApps} tabs={tabsOf(app, tab)}>
      {content()}
    </Screen>
  );
}

export function AppScreenPage({ app, id, env }: { app: SiteApp; id: string; env: Env }) {
  const screen = app.screens![id];
  return (
    <Screen title={siteText(screen.title)} wide back={{ href: `#apps/${app.id}`, label: app.label }}>
      <div data-app-page={app.id}>
        <screen.page api={(path, init) => env.appApi(app.id, path, init)} />
      </div>
    </Screen>
  );
}

function AppContent({ app, env, files, tab, fields }: AppProps & { tab: AppTab; fields?: ReactNode }) {
  const notify = env.notify;
  const [toggling, setToggling] = useState<'install' | 'uninstall' | 'switch' | null>(null);
  const store = useStoreActions(env, files);
  const saving = !!toggling || store.saving;
  const catalog = useCatalog(env);
  const update = updateOf(app, catalog);
  const inStore = Array.isArray(catalog) ? catalog.find((a) => a.id === app.id) : undefined;
  const installed = installedApps(files);
  const on = installed.includes(app.id);
  const off = on && appsState(files).off.includes(app.id);
  const uses = on ? usesOf(app, files) : [];
  const stuck = uses.length > 0;
  const keys = useAppKeys(on ? undefined : app.identifier, app.label, () => installedNow(env, app.id));
  const data = savedSettings(app.identifier, files);

  async function install(yes: boolean) {
    if (!yes && stuck) return notify({ text: t.apps.stuck, error: true });
    if (!yes && !(await ask(t.apps.askUninstall(app.label), t.apps.uninstall))) return;
    if (!yes && app.store) return store.uninstall(app.id, app.label, asWritten(app).label);
    const file = files.find((f) => f.path === config.apps.installed);
    let text = appsFileText(withInstalled(appsState(files), app.id, yes));
    if (text === file?.text) return;
    if (yes) {
      const rivals = await confirmRivals(app, files);
      if (!rivals) return;
      text = appsFileText(withRivalsOff(withInstalled(appsState(files), app.id, true), rivals));
    }
    setToggling(yes ? 'install' : 'uninstall');
    notify({ text: yes ? t.apps.installing : t.apps.uninstalling });
    try {
      const changes = [
        { path: config.apps.installed, content: text, oid: file?.oid || null },
        ...cookieChanges(app.id, yes ? (asWritten(app).cookieList ?? []) : null, files),
      ];
      const change = t.app.changes[yes ? 'installed' : 'uninstalled'](kindAndName(t.app.changes.app, app.label));
      await saveApp(env, siteT.apps.commit[yes ? 'install' : 'uninstall'](asWritten(app).label), change, changes, file);
      notify({ text: yes ? t.apps.isInstalled(app.label) : t.apps.isUninstalled(app.label), kind: 'saved' });
    } catch (e) {
      notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setToggling(null);
    }
  }

  async function turn(enabled: boolean) {
    const file = files.find((f) => f.path === config.apps.installed);
    let text = appsFileText(withOff(appsState(files), app.id, !enabled));
    if (text === file?.text) return;
    if (enabled) {
      const rivals = await confirmRivals(app, files);
      if (!rivals) return;
      text = appsFileText(withRivalsOff(withOff(appsState(files), app.id, false), rivals));
    }
    setToggling('switch');
    try {
      const change = t.app.changes[enabled ? 'turnedOn' : 'turnedOff'](kindAndName(t.app.changes.app, app.label));
      const content = { path: config.apps.installed, content: text, oid: file?.oid || null };
      await saveApp(env, siteT.apps.commit[enabled ? 'turnOn' : 'turnOff'](asWritten(app).label), change, [content], file);
      notify({ text: change, kind: 'saved' });
    } catch (e) {
      notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setToggling(null);
    }
  }

  return (
    <div className="mo-stack">
      <AppHead
        icon={<app.icon />}
        label={app.label}
        publisher={app.publisher}
        status={on ? (liveStatus(off, !!update) ?? t.apps.installed) : awayStatus(keys.saved, data)}
        version={versionOf(app) || app.version}
        hint={app.hint}
      />
      {on && tab === 'settings' ? (
        <div>
          <AppEnabledSwitch enabled={!off} busy={saving} onEnabled={turn} />
          {fields}
          <AppSettingsTab app={app} env={env} files={files} enabled={!off} />
        </div>
      ) : (
        <AppInfoTab
          id={app.id}
          images={app.images}
          description={app.description}
          news={app.store ? newsOf(inStore?.releaseNotes ?? app.releaseNotes, update?.version ?? versionOf(app)) : []}
          needs={app.needs}
          connects={connectsOf({ ...app, service: inStore?.service })}
          notifies={Object.values(app.notifications?.types ?? {}).map((label) => ({ label: siteText(label) }))}
          cookies={app.cookieList ?? []}
          consent={consentCategoriesOf(app.cookieList).length > 0}
          publisher={app.publisher}
          licenses={
            <OwnerLicenses
              id={`app/${app.id}`}
              name={app.label}
              author={app.publisher}
              version={versionOf(app) || app.version}
              declared={app}
            />
          }
          uses={uses}
        >
          {!on && <AppAdds app={app} env={env} files={files} on={false} />}
        </AppInfoTab>
      )}
      {on ? (
        <PageActions>
          {update && app.store && (
            <Button disabled={saving} busy={store.busy(app.id, 'update')} onClick={() => store.update(update, app.store!)}>
              {t.apps.update(update.version)}
            </Button>
          )}
          <Button
            kind="outlined"
            disabled={saving || stuck}
            busy={toggling === 'uninstall' || store.busy(app.id, 'uninstall')}
            onClick={() => install(false)}
          >
            {t.apps.uninstall}
          </Button>
          <SupportingText>{stuck ? t.apps.stuck : t.apps.uninstallHint}</SupportingText>
        </PageActions>
      ) : (
        <AwayActions
          id={app.id}
          env={env}
          label={app.label}
          written={asWritten(app).label}
          keys={keys}
          data={data}
          disabled={saving}
          install={(off) => (
            <Button disabled={off} busy={toggling === 'install' || store.busy(app.id, 'install')} onClick={() => install(true)}>
              {t.apps.install}
            </Button>
          )}
        />
      )}
    </div>
  );
}
