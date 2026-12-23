import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AuthError,
  commit,
  ConflictError,
  deletedFiles,
  loadBytes,
  loadFiles,
  head,
  loadFolders,
  login,
  logout,
  rememberTexts,
  savedAt,
  versionsOf,
  versionText,
  viewer,
  type Change,
  type DeletedFile,
  type Version,
  type RepoFile,
  type Viewer,
} from '../data/save/github';
import {
  changesText,
  hasUnsaved,
  kindAndName,
  lower,
  nameOf,
  savedText,
  setUnsaved,
  keepCurrent,
  registerWorker,
  waitForSite,
} from '../data/save/deploy';
import { SiteCard } from '../../themeUi';
import { readCache, writeCache } from '../data/save/cache';
import { trackPopupButtons } from '../data/notifications/popupState';
import { forgetNotFound, loadNotFound, type Missing } from './notFound';
import { isEntryPath } from '../../../lib/ownList.mjs';
import { collectionOf, slugOf, type Collection, type FolderCollection, type Part, type Relation } from '../../schema';
import OwnList from '../../OwnList';
import { listDraftOf, pendingOf, restoreKeptLists, settleListDrafts, useListDrafts, withListDrafts } from '../data/lists/listDraft';
import EntryForm, { newMarkdown } from '../../EntryForm';
import DataForm from '../../DataForm';
import CompanyForm from '../../CompanyForm';
import Media from '../screens/files/Media';
import { mediaOf } from '../screens/files/files';
import Redirects, { REDIRECTS_ROUTE, TAB_ROUTES } from '../../Redirects';
import Consents from '../../Consents';
import SeoScores, { SEO_SCORES_ROUTE } from '../../SeoScores';
import Deleted from '../../Deleted';
import Parts from '../screens/developer/Parts';
import { BlocksParts, ComponentParts, KindParts } from '../../BlockParts';
import { StylePage, type StyleKind } from '../../Tokens';
import BrandForm from '../../BrandForm';
import BlockSettings from '../../BlockSettings';
import Advanced, { CACHING_ROUTE } from '../../Advanced';
import CmsPage, { CMS_ROUTE } from '../../CmsPage';
import { VersionLinePage } from '../../VersionLinePage';
import Assistants, { ASSISTANTS_ROUTE } from '../../Assistants';
import Licenses, { LICENSES_ROUTE, LicensePage } from '../../Licenses';
import ServiceStatus, { STATUS_ROUTE } from '../../ServiceStatus';
import { StoreThemePage } from '../../ThemeStore';
import { ThemeStoreScreen } from '../../ThemeStoreScreen';
import {
  AppPage,
  AppScreenPage,
  Apps,
  appPartsIn,
  autoUpdate,
  commitBuildInstalls,
  DeveloperPage,
  settingsHome,
  settingsRoute,
  StoreAppPage,
  StorePage,
} from '../../AppList';
import { isSection, type Section } from '../data/store/sectionChoice.mjs';
import { activeApps, installedApps } from '../../apps';
import {
  DEVELOPER_ROUTE,
  readApp,
  readCatalog,
  readScreenshots,
  storeConnected,
  readThemes,
  readIconPacks,
  readThemeScreenshots,
  STORE_ROUTE,
  STORE_THEMES,
  INSTALLED_ROUTE,
  type ShownApp,
  type ShownTheme,
  type ShownIconPack,
  type StoreApp,
  type StoreFile,
  type StoreTheme,
} from '../../store';
import Colors, { colorsOf, FALLBACK_ROUTE } from '../../Colors';
import { applyColors, applyMotion } from '../../theme';
import SideColumn from '../../SideColumn';
import HeaderSettings from '../../HeaderSettings';
import FooterSettings from '../../FooterSettings';
import { apps, notOffered } from '../data/blocks/registry';
import { Account } from '../screens/settings/Account';
import { Blocks } from '../screens/lists/Blocks';
import { Company } from '../screens/settings/Company';
import { SETTINGS_ROUTE, SettingsScreen } from '../screens/settings/SettingsScreen';
import { List } from '../screens/lists/List';
import { Lists } from '../screens/lists/Lists';
import { PartsHome } from '../screens/settings/PartsHome';
import { PartsScreen } from '../screens/settings/PartsScreen';
import { Seo } from '../screens/lists/Seo';
import { Start } from '../screens/home/Start';
import { Theme } from '../screens/style/Theme';
import { ThemePage } from '../screens/style/ThemePage';
import { Themes } from '../screens/style/Themes';
import { IconPacks } from '../screens/style/IconPacks';
import { MotionSchemes } from '../screens/style/MotionSchemes';
import { StyleIcons } from '../screens/style/StyleIcons';
import { motionOf } from '../screens/style/motionOf';
import {
  appearance,
  asWritten,
  blockParts,
  collections,
  collectionsFor,
  companyParts,
  isOwnList,
  listRowsOf,
  setOwnRowLists,
  partScreens,
  seoParts,
} from '../data/settings/site';
import { config, relationsOf, type SiteData, siteName, siteOf, testimonialsOf, usedBy, whatIsAt } from '@site/editor';
import { themes } from '../data/store/themes';
import Screen from './Screen';
import ListLoading from '../../ListLoading';
import { StartStatus } from '../screens/home/StartStatus';
import { LoadAnnounce } from '../hooks/useAnnounce';
import { EmptyNote, ProblemNote } from '../../ui';
import { startRipples } from '../components/startRipples';
import { useAtLeast } from '../hooks/useAtLeast';
import { atLeastNow } from '../components/atLeastNow';
import Button from '@theme/ui/Button';
import { useMenuOpen } from './menuOpen';
import { useFocus } from '../hooks/focus';
import { MainMenu } from './MainMenu';
import { CommandPalette } from './CommandPalette';
import { TopBarLayout } from './topBarSlot';
import { rememberEdit } from '../data/dashboard/startStorage';
import { bulkDeletion } from '../data/files/bulkDelete.mjs';
import { Ask, ask } from '../../ask';
import CropViewHost from '../blocks/fields/CropView';
import { LinkAsk } from '../blocks/fields/LinkSheet';
import { rowSources } from '../../standard/rows/view';
import type { ListRows, Option, TestimonialRow } from '../blocks/fields/context';
import { endOf, entriesOf, lookup, readAll } from '../data/lists/redirectData';
import { inForm, leaveTo, type Status } from '../../FormFrame';
import { arrived, restoreScroll, screenOf, up } from './nav';
import { moveScreen, type Move } from './transitions';
import { siteT, siteText, t } from '../../i18n';
import { setBuildState } from '../data/save/buildState';
import { buildFailedSnackbar } from '../../buildFailed';
import { snackbar } from '../../../lib/snackbar';
import { ensureAnnouncer } from '../../../lib/announce';
import { appRouteOf } from '../../../lib/appRoute.mjs';
import { movedRoute } from './movedRoutes.mjs';
import {
  appType,
  clearNotifications,
  isOn,
  remember,
  signOff,
  stopServerWait,
  syncDevice,
  told,
  waitOnServer,
} from '../data/notifications/notificationData';
import { syncDensity } from '../data/settings/density';
import Notifications, { NotificationsPage } from '../../Notifications';
import PaneHost from '../../PaneHost';
import { openNotifications } from './notificationsOpen';
import { forgetRecent } from './paletteRecent';
import { ShortcutsPage } from '../../ShortcutsSheet';
import { EditorOwn, InEditor } from '../../standard/view';
import { cmsNotice } from '../data/save/cmsNotice.mjs';
import { followVisualViewport } from './visualViewportBars';
import '../../editor.css';

export type Env = {
  relations: Record<Relation, Option[]>;
  lists: ListRows;
  testimonials: TestimonialRow[];
  site: SiteData;
  media: RepoFile[];
  files: RepoFile[];
  notify: (status: Status) => void;
  commit: (message: string, changes: Change[], change: string, onSite?: boolean) => Promise<Record<string, string>>;
  savedAt: (paths: string[]) => Promise<Record<string, Date>>;
  versions: (path: string, after?: string) => Promise<{ versions: Version[]; more: string | null }>;
  versionText: (version: Version, path: string) => Promise<string | null>;
  deleted: (folder: string, options?: { text?: boolean }) => Promise<DeletedFile[]>;
  taken: (address: string, redirects: RepoFile[]) => Taken | null;
  load: (paths: string[]) => Promise<RepoFile[]>;
  folder: (path: string) => Promise<RepoFile[]>;
  store: {
    connected: () => Promise<boolean>;
    catalog: () => Promise<ShownApp[]>;
    themes: () => Promise<ShownTheme[]>;
    iconPacks: () => Promise<ShownIconPack[]>;
    files: (of: { files: StoreFile[]; label?: string; name?: string }) => Promise<{ path: string; content: string | Uint8Array }[]>;
    screenshots: (app: StoreApp) => Promise<{ src: string; label: string }[]>;
    themeScreenshots: (theme: Pick<StoreTheme, 'screenshots' | 'files'>) => Promise<{ key: string; src: string }[]>;
  };
  bytes: (oid: string, address?: string) => Promise<Uint8Array>;
  notFound: { list: () => Promise<Missing[] | null>; forget: (paths: string[]) => Promise<void> };
  appApi: (app: string, path?: string, init?: RequestInit) => Promise<Response>;
  forget: (paths: string[]) => void;
  onSaved: (file: RepoFile, more?: { files: RepoFile[]; removed: string[] }) => void;
  remove: (collection: Collection & { folder: string }, file: RepoFile, deleting: (b: boolean) => void) => void;
  removeMany: (collection: Collection & { folder: string }, files: RepoFile[]) => Promise<boolean>;
  nextOrder: (collection: FolderCollection) => number;
  reorder: (collection: Collection, files: RepoFile[]) => Promise<string>;
};

const FOLDERS = config.folders;
const FOLDERS_KEY = JSON.stringify(FOLDERS);

const json = (file: RepoFile) => JSON.parse(file.text) as Record<string, unknown>;

const RESERVED = config.reserved;

export type Taken = { text: string; redirect?: { end: string; name: string; via: number } };

function taken(address: string, relations: Record<Relation, Option[]>, redirects: RepoFile[]): Taken | null {
  const pages = [...relations.pages, ...relations.fixed].map((o) => o.value);
  const posts = relations.blog.map((o) => `/${o.value}/`);
  if (pages.includes(address) || posts.includes(address) || RESERVED.includes(address)) return { text: t.app.addressTaken(address) };
  const all = readAll(redirects);
  const look = lookup(all);
  if (look(address) === undefined) return null;
  const { end } = endOf(address, look);
  const via = entriesOf(all).filter((e) => e.from !== address && e.to.split('#')[0] === address).length;
  const name = whatIsAt(end, relations);
  return { text: t.app.addressRedirects(address, name), redirect: { end, name, via } };
}

function routeOf(hash: string) {
  const route = movedRoute(screenOf(hash));
  const app = apps.find((a) => route === `apps/${a.id}/settings` || route.startsWith(`apps/${a.id}/settings/`));
  const rest = app ? route.slice(`apps/${app.id}/settings`.length) : '';
  const kindScreen = app && settingsHome(app) && settingsRoute(app);
  const moved = !app ? route : kindScreen ? `${kindScreen}${rest}` : rest ? route : `apps/${app.id}`;
  if (moved !== screenOf(hash)) history.replaceState(history.state, '', `#${moved}`);
  return moved;
}

export default function App() {
  useEffect(() => trackPopupButtons(), []);
  useEffect(() => {
    ensureAnnouncer();
  }, []);
  return (
    <InEditor>
      <EditorOwn>
        <Editor />
      </EditorOwn>
    </InEditor>
  );
}

function Editor() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [user, setUser] = useState<Viewer | null>(null);
  const [files, setFiles] = useState<RepoFile[] | null>(null);
  useListDrafts();
  useEffect(() => {
    if (files) void restoreKeptLists();
  }, [!!files]);
  useEffect(() => {
    if (files) settleListDrafts(files);
  }, [files]);
  const [error, setError] = useState('');
  const [route, setRoute] = useState(() => routeOf(location.hash));
  const loadingTitle =
    route === 'files'
      ? t.common.parts.media
      : route === 'list/pages' || route === 'list/blog'
        ? (collectionsFor([]).find((c) => c.id === route.slice(5))?.label ?? null)
        : null;
  const [visit, setVisit] = useState(0);
  const [move, setMove] = useState<Move | null>(null);
  const { open: menuOpen } = useMenuOpen();
  const focus = useFocus();
  useEffect(() => {
    document.documentElement.dataset.sidebar = menuOpen && !focus ? 'open' : 'closed';
  }, [menuOpen, focus]);
  const stopWaiting = useRef<() => void>(undefined);
  const waitingFor = useRef<string[]>([]);

  useEffect(registerWorker, []);
  useEffect(followVisualViewport, []);
  useEffect(startRipples, []);
  useEffect(() => {
    if (signedIn) syncDevice();
  }, [signedIn]);
  useEffect(() => {
    if (signedIn) syncDensity();
  }, [signedIn]);
  useEffect(() => {
    const onMessage = (e: MessageEvent) => typeof e.data?.to === 'string' && leaveTo(`#${e.data.to}`);
    navigator.serviceWorker?.addEventListener('message', onMessage);
    return () => navigator.serviceWorker?.removeEventListener('message', onMessage);
  }, []);
  const notificationsSheet = useAtLeast('medium');
  useEffect(() => {
    if (route === 'notifications' && notificationsSheet) openNotifications();
  }, [route, notificationsSheet]);
  const [builtAt, setBuiltAt] = useState<Date | null>(null);
  useEffect(() => keepCurrent((v) => v.builtAt && setBuiltAt(new Date(v.builtAt))), []);

  const here = useRef(route);
  here.current = route;
  const filesNow = useRef(files);
  filesNow.current = files;
  useEffect(() => {
    const onHash = () => {
      const step = arrived(here.current);
      if (!step) return;
      const next = routeOf(location.hash);
      if (inForm(here.current, next)) return setRoute(next);
      if (hasUnsaved()) {
        step.undo();
        return leaveTo(step.redo);
      }
      moveScreen(here.current, next, filesNow.current, step.back, (kind) => {
        setRoute(next);
        setVisit((v) => v + 1);
        setMove(kind);
        restoreScroll(step.scroll);
      });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const commitOf = useRef('');
  const saves = useRef(0);

  const signedOut = signedIn === false;
  useEffect(() => {
    if (signedOut) return;
    let stopped = false;
    let checked = 0;
    async function refresh() {
      if (stopped || hasUnsaved() || Date.now() - checked < 30_000) return;
      checked = Date.now();
      try {
        const [user, at] = await Promise.all([viewer(), head()]);
        if (stopped) return;
        setUser(user);
        setSignedIn(true);
        if (at.commit !== commitOf.current) {
          const before = saves.current;
          const loaded = await loadFolders(FOLDERS, 3, at);
          if (stopped) return;
          if (saves.current !== before) {
            checked = 0;
            return;
          }
          commitOf.current = loaded.commit;
          setFiles(Object.values(loaded.folders).flat());
        }
      } catch (e) {
        if (e instanceof AuthError) signOut();
        else if (!commitOf.current) setError((e as Error).message);
        checked = 0;
      }
    }
    readCache().then((cached) => {
      if (stopped) return;
      if (cached) {
        commitOf.current = cached.folders === FOLDERS_KEY ? cached.commit : '';
        rememberTexts(cached.files);
        setUser(cached.user);
        setFiles(cached.files);
        setSignedIn(true);
      }
      refresh();
    });
    const onShow = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', onShow);
    return () => {
      stopped = true;
      document.removeEventListener('visibilitychange', onShow);
    };
  }, [signedOut]);

  useEffect(() => {
    if (files && user && commitOf.current) writeCache({ commit: commitOf.current, files, user, folders: FOLDERS_KEY });
  }, [files, user]);

  const relations = useMemo<Record<Relation, Option[]>>(() => {
    setOwnRowLists(files ?? []);
    return {
      ...relationsOf(files ?? []),
      rowSources: rowSources(t.blocks.rows),
      contentTypes: [{ value: '/blog/', label: t.blocks.dynamicBlock.blog }],
    };
  }, [files]);
  const linkGroups = useMemo(() => {
    const fixed = relations.fixed.filter((f) => !relations.pages.some((o) => o.value === f.value));
    return [
      { title: t.forms.fixedPages, options: fixed },
      { title: t.forms.pages, options: relations.pages },
      { title: t.text.linkPosts, options: relations.blog.map((o) => ({ ...o, value: `/${o.value}/` })) },
    ].filter((g) => g.options.length);
  }, [relations]);
  const listRows = useMemo(() => listRowsOf(files ?? []), [files]);
  const testimonials = useMemo(() => testimonialsOf(files ?? []), [files]);

  const colorsFile = files?.find((f) => f.path === config.colors)?.text;
  useEffect(() => {
    if (colorsFile !== undefined) applyColors(colorsOf(files!));
  }, [colorsFile]);
  const motionFile = files?.find((f) => f.path === config.motion)?.text;
  useEffect(() => {
    if (files) applyMotion(motionOf(files));
  }, [motionFile, files === null]);

  const siteData = useMemo(() => siteOf(files ?? []), [files]);
  const media = useMemo(() => mediaOf(files ?? []), [files]);

  function notify(next: Status, device = true, toast = true) {
    const edit = next?.edit;
    if (next?.kind)
      remember({ text: next.text, type: next.kind, error: next.error, link: edit && { text: edit.text, href: `#${edit.to}` } }, device);
    if (!toast) return;
    snackbar(
      next && {
        text: next.text,
        error: next.error,
        links: [
          ...(edit
            ? [
                {
                  text: edit.text,
                  href: `#${edit.to}`,
                  onClick: (e: MouseEvent) => {
                    e.preventDefault();
                    leaveTo(`#${edit.to}`);
                  },
                },
              ]
            : []),
        ],
      },
    );
  }

  async function save(message: string, changes: Change[], change: string, onSite = true) {
    const saved = await commit(message, changes);
    if (!onSite || !saved.commit) return saved.blobs;
    stopWaiting.current?.();
    if (!waitingFor.current.includes(change)) waitingFor.current.push(change);
    const what = changesText(waitingFor.current);
    setBuildState('updating');
    const onServer = waitOnServer(saved.commit, t.app.siteUpdated(what), t.app.siteNotUpdated(what));
    stopWaiting.current = waitForSite(saved.commit, async (online, buildUrl) => {
      waitingFor.current = [];
      setBuildState('idle');
      const text = online ? t.app.siteUpdated(what) : t.app.siteNotUpdated(what);
      const byServer = document.visibilityState !== 'visible' && (await onServer);
      if (!byServer) stopServerWait();
      notify({ text, error: !online, kind: 'site', edit: online ? undefined : { text: t.footer.status, to: 'status' } }, !byServer, false);
      if (!online) buildFailedSnackbar(buildUrl ?? null);
    });
    return saved.blobs;
  }

  function signOut() {
    forgetRecent();
    stopWaiting.current?.();
    setBuildState('idle');
    waitingFor.current = [];
    void signOff()
      .catch(() => {})
      .then(logout);
    commitOf.current = '';
    writeCache(null);
    clearNotifications();
    setSignedIn(false);
    setUser(null);
    setFiles(null);
  }

  const replace = (saved: RepoFile[], removed: string[] = []) => {
    saves.current++;
    setFiles((all) => [...(all ?? []).filter((f) => !saved.some((s) => s.path === f.path) && !removed.includes(f.path)), ...saved]);
  };

  const env: Env = {
    relations,
    lists: listRows,
    testimonials,
    site: siteData,
    media,
    files: files ?? [],
    forget: (paths) => replace([], paths),
    notify,
    commit: save,
    savedAt,
    versions: versionsOf,
    versionText,
    deleted: deletedFiles,
    load: (paths) => loadFiles(paths),
    folder: (path) => loadFolders({ all: path }, 8).then((r) => r.folders.all),
    store: {
      connected: storeConnected,
      catalog: readCatalog,
      themes: readThemes,
      iconPacks: readIconPacks,
      files: readApp,
      screenshots: readScreenshots,
      themeScreenshots: readThemeScreenshots,
    },
    bytes: (oid, address) => loadBytes(oid, address),
    notFound: { list: loadNotFound, forget: forgetNotFound },
    appApi: (app, path = '', init) => fetch(`/api/${app}/${path}`, { cache: 'no-store', ...init }),
    taken: (address, redirects) => taken(address, relations, redirects),
    onSaved(file, more) {
      replace([file, ...(more?.files ?? [])], more?.removed);
      rememberEdit(file.path, more?.removed);
      if (route.startsWith('new/') || more?.removed.includes(route)) {
        history.replaceState(history.state, '', `#${file.path}`);
        setRoute(file.path);
      }
    },
    async remove(collection, file, deleting) {
      const reason = usedBy(collection, file, files ?? []);
      if (reason) return notify(reason);
      if (!(await ask(t.app.deleteEntry(collection.singular), t.common.delete, true))) return;
      deleting(true);
      notify({ text: t.common.deleting });
      const change = t.app.changes.deleted(kindAndName(collection.singular, nameOf(collection, file)));
      try {
        await save(
          siteT.app.commit.delete(asWritten(collection).singular, slugOf(file.path, collection.folder)),
          [{ path: file.path, content: null, oid: file.oid }],
          change,
        );
        replace([], [file.path]);
        setUnsaved(false);
        up(`#list/${collection.id}`);
        notify({ text: savedText(change), kind: 'saved' });
      } catch (e) {
        notify({ text: t.app.notDeleted((e as Error).message), error: true, kind: 'failed' });
        deleting(false);
      }
    },
    async removeMany(collection, picked) {
      const { changes, kept } = bulkDeletion(picked, (f: RepoFile) => usedBy(collection, f, files ?? [])?.text);
      const what = lower(collection.label);
      if (kept.length) notify({ text: t.app.notDeletedSome(kept.length, what, kept[0].reason), error: true, kind: 'failed' });
      if (!changes.length) return false;
      if (!(await ask(t.app.deleteEntries(changes.length, what), t.common.delete, true))) return false;
      notify({ text: t.common.deleting });
      const change = t.app.changes.deleted(`${changes.length} ${what}`);
      try {
        await save(siteT.app.commit.deleteMany(changes.length, asWritten(collection).label.toLowerCase()), changes, change);
        replace(
          [],
          changes.map((c) => c.path),
        );
        rememberEdit(
          '',
          changes.map((c) => c.path),
        );
        notify({ text: t.app.deletedEntries(changes.length, what), kind: 'saved' });
        return true;
      } catch (e) {
        notify({ text: e instanceof ConflictError ? e.message : t.app.notDeleted((e as Error).message), error: true, kind: 'failed' });
        return false;
      }
    },
    nextOrder(collection) {
      const own = (files ?? []).filter(
        (f) => f.path.startsWith(`${collection.folder}/`) && f.path.endsWith('.json') && isEntryPath(f.path),
      );
      return Math.max(0, ...own.map((f) => Number(json(f).order) || 0)) + 1;
    },
    async reorder(collection, ordered) {
      const changes = ordered.flatMap((file, i) => {
        const { order, ...rest } = json(file);
        if (order === i + 1) return [];
        const text = `${JSON.stringify({ order: i + 1, ...rest }, null, 2)}\n`;
        return [{ path: file.path, content: text, oid: file.oid }];
      });
      const change = t.app.changes.order(lower(collection.label));
      if (!changes.length) return change;
      const oids = await save(siteT.app.commit.reorder(asWritten(collection).label.toLowerCase()), changes, change);
      replace(changes.map((c) => ({ path: c.path, oid: oids[c.path], text: c.content })));
      return change;
    },
  };

  const loaded = !!files;
  useEffect(() => {
    if (signedIn && loaded) commitBuildInstalls(env, files!).finally(() => autoUpdate(env, files!));
  }, [signedIn, loaded]);

  const notifying = activeApps(files ?? [])
    .filter((id) => apps.some((a) => a.id === id && a.notifications))
    .join();
  useEffect(() => {
    if (!signedIn || !notifying) return;
    const ask = () => {
      for (const app of apps.filter((a) => notifying.split(',').includes(a.id))) {
        const { types, check } = app.notifications!;
        check({ api: (path, init) => env.appApi(app.id, path, init) })
          .then((found) => {
            for (const n of found) {
              const type = appType(app.id, n.type);
              if (!(n.type in types) || told(type, n.id) || !isOn(type)) continue;
              const to = siteText(n.link ?? app.label);
              const link = n.to ? { text: to, href: `#${n.to}` } : undefined;
              remember({ text: n.text, type, error: n.error, link });
              notify({ text: n.text, error: n.error, edit: n.to ? { to: n.to, text: to } : undefined });
            }
          })
          .catch(() => {});
      }
    };
    ask();
    const timer = setInterval(ask, 15 * 60_000);
    return () => clearInterval(timer);
  }, [signedIn, notifying]);

  useEffect(() => {
    if (!signedIn) return;
    const ask = () =>
      fetch('/api/cms', { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((status) => {
          const n = cmsNotice(status?.update);
          if (!n || told('updates', n.id) || !isOn('updates')) return;
          const text = t.cms[n.key](n.version);
          remember({ text, type: 'updates', error: n.error, link: { text: t.common.parts.morpheme, href: `#${CMS_ROUTE}` } }, false);
        })
        .catch(() => {});
    ask();
    const timer = setInterval(ask, 15 * 60_000);
    return () => clearInterval(timer);
  }, [signedIn]);

  if (signedIn === false || (signedIn === null && !files)) {
    return (
      <main className="mo-editor-signin">
        <img src="/editor/icon-192.png" alt="" className="mo-editor-signin-icon" />
        <h1 className="mo-type-headline-small">{siteName}</h1>
        {signedIn === null && !error ? <EmptyNote busy>{t.app.loading}</EmptyNote> : <Button onClick={login}>{t.app.logIn}</Button>}
        {error && <ProblemNote>{error}</ProblemNote>}
      </main>
    );
  }

  return (
    <>
      <TopBarLayout
        aside={<MainMenu route={route} files={files} user={user} />}
        above={
          files &&
          user &&
          !user.canSave && (
            <SiteCard kind="outlined" role="status" className="mo-type-body-medium mo-editor-read-only-bar">
              {t.app.cannotSave(user.login)}
            </SiteCard>
          )
        }
      >
        <>
          <div className="mo-editor-content mo-fill mo-editor-content-frame" data-move={move ?? undefined}>
            {files ? (
              <Page key={visit} route={route} files={files} env={env} user={user} builtAt={builtAt} onLogout={signOut} />
            ) : (
              <Screen
                title={loadingTitle ?? siteName}
                {...(route === '' ? { wide: true, status: <StartStatus builtAt={builtAt} />, home: true } : null)}
              >
                {error ? (
                  <EmptyNote>{error}</EmptyNote>
                ) : loadingTitle ? (
                  <ListLoading tiles={route === 'files'} />
                ) : route === '' ? (
                  <LoadAnnounce text={t.app.loading} />
                ) : (
                  <EmptyNote busy>{t.app.loading}</EmptyNote>
                )}
              </Screen>
            )}
          </div>

          <LinkAsk groups={linkGroups} />
          <Ask />
          <CropViewHost />
          <Notifications />
          <PaneHost />
          <CommandPalette route={route} files={files} />
        </>
      </TopBarLayout>
    </>
  );
}

function partAt(route: string, files: RepoFile[]): Part | null {
  const [, companyId, ownId, ...more] = route.split('/');
  const company = route.startsWith('company/') && !more.length && companyParts.find((p) => p.id === companyId);
  return (
    (company &&
      (ownId ? [...(company.parts ?? []), ...appPartsIn(company, files)].find((p) => p.id === ownId) : company.file && company)) ||
    (route.startsWith('blocks/') && blockParts.find((p) => p.id === route.slice(7))) ||
    (route.startsWith('seo/') && seoParts.find((p) => p.id === route.slice(4))) ||
    (route.startsWith('appearance/') && appearance.find((p) => p.id === route.slice('appearance/'.length))) ||
    partScreens.flatMap((s) => [...s.parts, ...appPartsIn(s, files)].filter((p) => route === `${s.id}/${p.id}`))[0] ||
    null
  );
}

function formAt(route: string, files: RepoFile[]): { part: Part; at: string; page?: string } | null {
  const part = partAt(route, files);
  if (part) return { part, at: route };
  const cut = route.lastIndexOf('/');
  const above = cut > 0 ? partAt(route.slice(0, cut), files) : null;
  const page = route.slice(cut + 1);
  return above?.fields?.some((f) => f.name === page && f.page) ? { part: above, at: route.slice(0, cut), page } : null;
}

type PageProps = { route: string; files: RepoFile[]; env: Env; user: Viewer | null; builtAt: Date | null; onLogout: () => void };

function Page({ route, files, env, user, builtAt, onLogout }: PageProps) {
  if (!route) return <Start builtAt={builtAt} files={files} env={env} />;
  if (route === 'shortcuts') return <ShortcutsPage />;
  if (route === 'account') return <Account user={user} files={files} onLogout={onLogout} />;
  if (route === 'notifications')
    return atLeastNow('medium') ? <Start builtAt={builtAt} files={files} env={env} /> : <NotificationsPage siteName={siteName} />;
  if (route === 'lists') return <Lists files={files} env={env} />;
  if (route === 'company') return <Company files={files} />;
  if (route === 'blocks') return <Blocks files={files} />;
  if (route === 'files' || route.startsWith('files/'))
    return <Media key="files" files={files} env={env} open={route === 'files' ? undefined : '/' + route.slice('files/'.length)} />;
  if (route === 'seo') return <Seo />;
  if (route === REDIRECTS_ROUTE) return <Redirects env={env} />;
  if (route === SEO_SCORES_ROUTE) return <SeoScores files={files} env={env} />;
  if (route === TAB_ROUTES.redirects) return <Redirects env={env} tab="redirects" />;
  if (route === TAB_ROUTES.missing) return <Redirects env={env} tab="missing" />;
  const screen = partScreens.find((s) => s.id === route);
  if (screen) return <PartsScreen screen={screen} files={files} />;
  const opening = partScreens.flatMap((s) => s.parts.filter((p) => p.opens && route === `${s.id}/${p.id}`).map((p) => ({ s, p })))[0];
  if (opening?.p.opens === 'consents') return <Consents env={env} back={{ href: `#${opening.s.id}`, label: opening.s.label }} />;
  if (route === 'appearance') return <Theme files={files} />;
  if (route === 'appearance/themes') return <Themes env={env} files={files} />;
  if (route === 'appearance/icon-packs') return <IconPacks env={env} files={files} />;
  if (route === 'style/motion') return <MotionSchemes env={env} files={files} />;
  if (route === 'style/icons') return <StyleIcons />;
  if (route === 'style/elevation' || route === 'style/shape' || route === 'style/typography' || route === 'style/spacing')
    return <StylePage page={route.slice('style/'.length) as StyleKind} />;
  if (route === 'global/side-column') return <SideColumn env={env} files={files} />;
  if (route === 'global/header') return <HeaderSettings env={env} />;
  if (route === 'global/footer') return <FooterSettings env={env} />;
  const themeShown = route.startsWith('appearance/themes/') && themes.find((x) => x.id === route.slice('appearance/themes/'.length));
  if (themeShown) return <ThemePage key={themeShown.id} of={themeShown} env={env} files={files} />;
  if (/^appearance\/themes\/[^/]+$/.test(route))
    return <StoreThemePage key={route} id={route.slice('appearance/themes/'.length)} env={env} />;
  if (route === 'style/color' || route === FALLBACK_ROUTE) return <Colors env={env} files={files} fallback={route === FALLBACK_ROUTE} />;
  if (route === 'company/logo') return <BrandForm env={env} />;
  if (route === 'block-settings') return <BlockSettings env={env} files={files} />;
  if (route === SETTINGS_ROUTE) return <SettingsScreen />;
  if (route === CACHING_ROUTE) return <Advanced env={env} />;
  if (route === CMS_ROUTE) return <CmsPage />;
  if (route.startsWith(`${CMS_ROUTE}/`)) return <VersionLinePage key={route} line={route.slice(CMS_ROUTE.length + 1)} />;
  if (route === ASSISTANTS_ROUTE) return <Assistants />;
  if (route === LICENSES_ROUTE) return <Licenses />;
  if (route === STATUS_ROUTE) return <ServiceStatus />;
  if (route.startsWith(`${LICENSES_ROUTE}/`)) return <LicensePage key={route} id={route.slice(LICENSES_ROUTE.length + 1)} />;
  if (route === 'apps') return <Apps env={env} files={files} />;
  if (route === `${INSTALLED_ROUTE}/connectors`) return <Apps env={env} files={files} role="connector" />;
  if (route === `${INSTALLED_ROUTE}/plugins`) return <Apps env={env} files={files} role="plugin" />;
  if (route === STORE_ROUTE) return <StorePage env={env} files={files} />;
  if (route.startsWith(`${STORE_ROUTE}/`) && isSection(route.slice(STORE_ROUTE.length + 1)))
    return <StorePage env={env} files={files} section={route.slice(STORE_ROUTE.length + 1) as Section} />;
  if (route === STORE_THEMES) return <ThemeStoreScreen env={env} />;
  if (route.startsWith(`${DEVELOPER_ROUTE}/`))
    return <DeveloperPage key={route} slug={route.slice(DEVELOPER_ROUTE.length + 1)} env={env} files={files} />;
  const shownApp = route.startsWith('apps/') ? apps.find((a) => appRouteOf(route, a.id)) : undefined;
  const shown = shownApp && appRouteOf(route, shownApp.id);
  if (shownApp && shown && (!shownApp.store || installedApps(files).includes(shownApp.id)))
    return <AppPage key={shownApp.id} app={shownApp} env={env} files={files} tab={shown.tab} page={shown.page} />;
  if (shownApp || /^apps\/[^/]+$/.test(route)) {
    return <StoreAppPage key={route} id={route.split('/')[1]} env={env} files={files} />;
  }
  const [, screenApp, screenId, ...deeper] = route.split('/');
  const ownScreen =
    route.startsWith('apps/') && !deeper.length && apps.find((a) => a.id === screenApp && screenId && a.screens?.[screenId]);
  if (ownScreen && activeApps(files).includes(ownScreen.id)) return <AppScreenPage key={route} app={ownScreen} id={screenId} env={env} />;
  if (route === 'developer/parts') return <PartsHome />;
  if (route === 'developer/parts/editor') return <Parts env={env} />;
  if (route === 'developer/parts/ui') return <ComponentParts />;
  if (route === 'developer/parts/blocks') return <BlocksParts />;
  if (route.startsWith('developer/parts/list/')) return <KindParts key={route} id={route.slice('developer/parts/list/'.length)} />;
  if (route.startsWith('deleted/')) return <Deleted id={route.slice('deleted/'.length)} files={files} env={env} />;
  const [, companyId, ownId, ...more] = route.split('/');
  const company = route.startsWith('company/') && !more.length && companyParts.find((p) => p.id === companyId);
  if (company && company.parts && !ownId) return <Company part={company} files={files} />;
  const form = formAt(route, files);
  if (form) return <CompanyForm part={form.part} at={form.at} page={form.page} env={env} files={files} />;
  const shownFiles = withListDrafts(files);
  const ownEnv = (id: string): Env =>
    !listDraftOf(id)
      ? env
      : {
          ...env,
          commit: async (message, changes, change, onSite) => {
            const extra = pendingOf(id, files).filter((c) => !changes.some((x) => x.path === c.path));
            const oids = await env.commit(message, [...changes, ...extra], change, onSite);
            for (const c of extra) env.onSaved({ path: c.path, oid: oids[c.path], text: c.content });
            return oids;
          },
        };
  const [, listId, listTab, ...below] = route.split('/');
  const listed = route.startsWith('list/') && !below.length && collectionsFor(shownFiles).find((c) => c.id === listId);
  if (listed && listed.kind === 'folder' && isOwnList(shownFiles, listed.id))
    return <OwnList key={listId} id={listId} files={shownFiles} saved={files} env={env} />;
  if (listed) return <List key={listed.id} collection={listed} tab={listTab} files={files} env={env} />;

  const [, newIn, newKind] = route.split('/');
  const creating = route.startsWith('new/') && collectionsFor(shownFiles).find((c) => c.id === newIn && c.create);
  if (creating) {
    if (creating.kind === 'markdown')
      return <EntryForm collection={creating} file={newMarkdown(creating, notOffered(files))} env={env} preview={newKind === 'preview'} />;
    if (creating.kind === 'folder')
      return <DataForm key={route} collection={creating} kind={newKind} file={{ path: '', oid: '', text: '' }} env={ownEnv(creating.id)} />;
  }

  const previewing = route.endsWith('/preview') && files.some((f) => f.path === route.slice(0, -'/preview'.length));
  const formRoute = previewing ? route.slice(0, -'/preview'.length) : route;
  const found = collectionOf(collectionsFor(shownFiles), formRoute);
  const file =
    files.find((f) => f.path === formRoute) ?? (found?.dataFile?.optional ? { path: formRoute, oid: '', text: '{}\n' } : undefined);
  if (!found || !file)
    return (
      <Screen title={t.app.notFound} back={{ href: '#', label: siteName }}>
        <EmptyNote>{t.app.nothingAt(route)}</EmptyNote>
      </Screen>
    );
  if (found.collection.kind === 'markdown') return <EntryForm collection={found.collection} file={file} env={env} preview={previewing} />;
  return <DataForm collection={found.collection} dataFile={found.dataFile} file={file} env={ownEnv(found.collection.id)} />;
}
