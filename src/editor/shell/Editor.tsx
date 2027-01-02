import { config, relationsOf, testimonialsOf, siteOf, usedBy, siteName, type SiteData } from '@site/editor';
import {
  type RepoFile,
  keepsPages,
  schedulePage,
  unpublishPage,
  type Viewer,
  viewer,
  head,
  loadFolders,
  repairCopies,
  AuthError,
  rememberTexts,
  type Change,
  commit,
  logout,
  savedAt,
  versionsOf,
  versionText,
  deletedFiles,
  loadFiles,
  loadBytes,
  ConflictError,
  login,
  loadPromotions,
  promotionLinks,
  menuList,
  onWarning,
  type MenuLinks,
} from '../data/save/github';
import { movedRoute } from './movedRoutes.mjs';
import { screenOf, arrived, restoreScroll, up } from './nav';
import { apps } from '../data/blocks/registry';
import { settingsHome, settingsRoute, commitBuildInstalls, autoUpdate } from '../../AppList';
import { Suspense, useState, useEffect, useRef, useMemo } from 'react';
import { useListDrafts, restoreKeptLists, settleListDrafts } from '../data/lists/listDraft';
import { t, siteT, siteText } from '../../i18n';
import { collectionsFor, setOwnRowLists, listRowsOf, asWritten } from '../data/settings/site';
import { type Move, moveScreen } from './transitions';
import { useMenuOpen } from './menuOpen';
import { useFocus } from '../hooks/focus';
import {
  registerWorker,
  keepCurrent,
  hasUnsaved,
  changesText,
  waitForSite,
  kindAndName,
  nameOf,
  setUnsaved,
  savedText,
  lower,
} from '../data/save/deploy';
import { followVisualViewport } from './visualViewportBars';
import { startRipples } from '../components/startRipples';
import {
  syncDevice,
  remember,
  waitOnServer,
  stopServerWait,
  signOff,
  clearNotifications,
  appType,
  told,
  isOn,
} from '../data/notifications/notificationData';
import { syncDensity } from '../data/settings/density';
import { leaveTo, inForm, type Status } from './FormFrame';
import { useAtLeast } from '../hooks/useAtLeast';
import { openNotifications } from './notificationsOpen';
import { readCache, writeCache } from '../data/save/cache';
import { type Collection, type Relation, collectionOf, slugOf } from '../../schema';
import type { Option } from '../blocks/fields/context';
import { rowSources } from '../../standard/rows/view';
import { applyColors, applyMotion } from '../../theme';
import { colorsOf } from '../../Colors';
import { motionOf } from '../screens/style/motionOf';
import { mediaOf } from '../screens/files/files';
import { snackbar } from '../../../lib/snackbar';
import { siteSnackbar } from '../../siteSnackbar';
import { setBuildState } from '../data/save/buildState';
import { buildFailedSnackbar } from '../../buildFailed';
import { forgetCopied } from '../page-editor/copiedBlocks';
import { forgetRecent } from './paletteRecent';
import { type Env, taken } from './App';
import {
  storeConnected,
  readCatalog,
  readThemes,
  readIconPacks,
  readApp,
  readNeeds,
  readScreenshots,
  readThemeScreenshots,
} from '../../store';
import { loadNotFound, forgetNotFound } from './notFound';
import { rememberEdit } from '../data/dashboard/startStorage';
import { ask, Ask, chooseOriginal } from '../../ask';
import { settleCopies } from '../data/save/settleCopies.mjs';
import { bulkDeletion } from '../data/files/bulkDelete.mjs';
import { isEntryPath } from '../../../lib/ownList.mjs';
import { withSaved } from '../../../lib/buildInstall.mjs';
import { activeApps } from '../../apps';
import { cmsNotice } from '../data/save/cmsNotice.mjs';
import { CMS_ROUTE } from '../../CmsPage';
import { EmptyNote, ProblemNote } from '../../ui';
import Button from '@theme/ui/Button';
import { TopBarLayout } from './topBarSlot';
import { MainMenu } from './MainMenu';
import { SiteCard } from '../../themeUi';
import { Page } from './Page';
import Screen from './Screen';
import { openedOptions } from '../screens/promotions/promotionTexts';
import { StartStatus } from '../screens/home/StartStatus';
import ListLoading, { FilesLoading } from '../../ListLoading';
import { LoadAnnounce } from '../hooks/useAnnounce';
import { LinkAsk } from '../blocks/fields/LinkSheet';
import CropViewHost from '../blocks/fields/CropView';
import Notifications from '../../Notifications';
import PaneHost from './PaneHost';
import { CommandPalette } from './CommandPalette';

const FOLDERS = config.folders;

const FOLDERS_KEY = JSON.stringify(FOLDERS);

const json = (file: RepoFile) => JSON.parse(file.text) as Record<string, unknown>;

function routeOf(hash: string) {
  const route = movedRoute(screenOf(hash));
  const app = apps.find((a) => route === `apps/${a.id}/settings` || route.startsWith(`apps/${a.id}/settings/`));
  const rest = app ? route.slice(`apps/${app.id}/settings`.length) : '';
  const kindScreen = app && settingsHome(app) && settingsRoute(app);
  const moved = !app ? route : kindScreen ? `${kindScreen}${rest}` : rest ? route : `apps/${app.id}`;
  if (moved !== screenOf(hash)) history.replaceState(history.state, '', `#${moved}`);
  return moved;
}

export function Editor() {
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
  const { beside: menuBeside } = useMenuOpen();
  const focus = useFocus();
  useEffect(() => {
    document.documentElement.dataset.sidebar = menuBeside && !focus ? 'open' : 'closed';
  }, [menuBeside, focus]);
  const stopWaiting = useRef<() => void>(undefined);
  const waitingFor = useRef<string[]>([]);

  useEffect(() => onWarning((text) => siteSnackbar({ text, error: true, closeLabel: t.app.buildProgress.dismiss }, 0)), []);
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
  const reload = useRef(() => {});

  const signedOut = signedIn === false;
  useEffect(() => {
    if (signedOut) return;
    let stopped = false;
    let checked = 0;
    let repairing: Promise<void> | undefined;
    const repair = async (answer?: { original: string; choices: string[] }) => {
      const { repaired, unclear } = await repairCopies(answer).catch((e) => {
        if (answer) notify({ text: (e as Error).message, error: true });
        throw e;
      });
      if (repaired.length) {
        checked = 0;
        await refresh();
      }
      return unclear;
    };
    const choiceOf = (path: string) => {
      const file = filesNow.current?.find((each) => each.path === path);
      return { value: path, label: file ? `${nameOf(collectionOf(collectionsFor([]), path)?.collection, file)} (${path})` : path };
    };
    const choose = (pages: string[]) => chooseOriginal(pages.map(choiceOf));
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
        if (user.canSave) {
          repairing ??= settleCopies({ repair, choose, isStopped: () => stopped }).catch(() => {
            repairing = undefined;
          });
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
    reload.current = () => {
      checked = 0;
      void refresh();
    };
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

  const [menus, setMenus] = useState<Pick<SiteData, 'menus' | 'mainMenu'>>({ menus: {}, mainMenu: [] });
  const onGlobals = route.startsWith('global');
  useEffect(() => {
    if (!user) return;
    menuList<MenuLinks>('links').then(
      ({ main, menus }) => menus && setMenus({ menus, mainMenu: menus[main]?.items ?? [] }),
      (e) => notify({ text: (e as Error).message, error: true }),
    );
  }, [user?.login, onGlobals]);

  const [promotions, setPromotions] = useState<Option[]>([]);
  const onPromotions = route.startsWith('promotions');
  useEffect(() => {
    if (!user) return;
    promotionLinks().then(
      (list) => setPromotions(openedOptions(list.promotions)),
      (e) => notify({ text: (e as Error).message, error: true }),
    );
  }, [user?.login, onPromotions]);

  const siteRelations = useMemo(() => {
    setOwnRowLists(files ?? []);
    return {
      ...relationsOf(files ?? [], menus.mainMenu),
      rowSources: rowSources(t.blocks.rows),
      contentTypes: [{ value: '/blog/', label: t.blocks.dynamicBlock.blog }],
      menus: Object.entries(menus.menus).map(([value, { name }]) => ({ value, label: name ?? value })),
    };
  }, [files, menus]);
  const relations = useMemo<Record<Relation, Option[]>>(() => ({ ...siteRelations, promotions }), [siteRelations, promotions]);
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

  const siteData = useMemo(() => siteOf(files ?? [], menus), [files, menus]);
  const media = useMemo(() => mediaOf(files ?? []), [files]);

  function notify(next: Status, device = true, toast = true) {
    const edit = next?.edit;
    if (next?.kind)
      remember({ text: next.text, type: next.kind, error: next.error, link: edit && { text: edit.text, href: `#${edit.to}` } }, device);
    if (!toast) return;
    if (!edit) return snackbar(next && { text: next.text, error: next.error });
    const href = `#${edit.to}`;
    siteSnackbar({ text: next.text, error: next.error, links: [{ text: edit.text, href }] })
      .querySelector('.mo-snackbar__link')
      ?.addEventListener('click', (e) => {
        e.preventDefault();
        leaveTo(href);
      });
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
    forgetCopied();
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
    setFiles((all) => withSaved(all ?? [], saved, removed));
  };

  const promotionsToCheck = async (collection: Collection) => {
    if (collection.id !== 'tags') return [];
    try {
      return (await loadPromotions()).promotions;
    } catch (e) {
      notify({ text: t.app.notDeleted((e as Error).message), error: true, kind: 'failed' });
      return null;
    }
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
    pages: { inDatabase: keepsPages, schedule: schedulePage, unpublish: unpublishPage },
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
      needs: readNeeds,
      screenshots: readScreenshots,
      themeScreenshots: readThemeScreenshots,
    },
    bytes: (oid, address) => loadBytes(oid, address),
    notFound: { list: loadNotFound, forget: forgetNotFound },
    appApi: (app, path = '', init) => fetch(`/api/${app}/${path}`, { cache: 'no-store', ...init }),
    taken: (address, redirects) => taken(address, relations, redirects),
    reload: () => reload.current(),
    onUploaded: (uploaded) => replace(uploaded),
    onSaved(file, more) {
      replace([file, ...(more?.files ?? [])], more?.removed);
      rememberEdit(file.path, more?.removed);
      if (route.startsWith('new/') || more?.removed.includes(route)) {
        history.replaceState(history.state, '', `#${file.path}`);
        setRoute(file.path);
      }
    },
    async remove(collection, file, deleting) {
      const promotions = await promotionsToCheck(collection);
      if (!promotions) return;
      const reason = usedBy(collection, file, files ?? [], promotions);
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
      const promotions = await promotionsToCheck(collection);
      if (!promotions) return false;
      const { changes, kept } = bulkDeletion(picked, (f: RepoFile) => usedBy(collection, f, files ?? [], promotions)?.text);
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
        <h1 className="mo-typescale-headline-small">{siteName}</h1>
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
            <SiteCard kind="outlined" role="status" className="mo-typescale-body-medium mo-editor-read-only-bar">
              {t.app.cannotSave(user.login)}
            </SiteCard>
          )
        }
      >
        <>
          <div className="mo-editor-content mo-fill mo-editor-content-frame" data-move={move ?? undefined}>
            {files ? (
              <Suspense
                key={visit}
                fallback={
                  <Screen title={siteName} back={{ href: '#', label: siteName }}>
                    <EmptyNote busy>{t.app.loading}</EmptyNote>
                  </Screen>
                }
              >
                <Page route={route} files={files} env={env} user={user} builtAt={builtAt} onLogout={signOut} />
              </Suspense>
            ) : (
              <Screen
                title={loadingTitle ?? siteName}
                panel={route === 'files' || route === 'block-settings'}
                {...(route === '' ? { wide: true, status: <StartStatus builtAt={builtAt} />, home: true } : null)}
              >
                {error ? (
                  <EmptyNote>{error}</EmptyNote>
                ) : loadingTitle ? (
                  route === 'files' ? (
                    <FilesLoading />
                  ) : (
                    <ListLoading />
                  )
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
