import { lazy, type ComponentType } from 'react';
import type { RepoFile, Viewer } from '../data/save/github';
import { type Part, collectionOf } from '../../schema';
import { companyParts, blockParts, seoParts, appearance, partScreens, collectionsFor, isOwnList } from '../data/settings/site';
import { appPartsIn, Apps, StorePage, DeveloperPage, AppPage, StoreAppPage, AppScreenPage } from '../../AppList';
import type { Env } from './App';
import { Start } from '../screens/home/Start';
import { ShortcutsPage } from '../../ShortcutsSheet';
import { Account } from '../screens/settings/Account';
import { atLeastNow } from '../components/atLeastNow';
import { NotificationsPage } from '../../Notifications';
import { siteName } from '@site/editor';
import { Lists } from '../screens/lists/Lists';
import { Company } from '../screens/settings/Company';
import { Blocks } from '../screens/lists/Blocks';
import Media from '../screens/files/Media';
import { Seo } from '../screens/lists/Seo';
import Redirects, { REDIRECTS_ROUTE, TAB_ROUTES } from '../../Redirects';
import SeoScores, { SEO_SCORES_ROUTE } from '../../SeoScores';
import { PartsScreen } from '../screens/settings/PartsScreen';
import Consents from '../../Consents';
import { Theme } from '../screens/style/Theme';
import { Themes } from '../screens/style/Themes';
import { IconPacks } from '../screens/style/IconPacks';
import { MotionSchemes } from '../screens/style/MotionSchemes';
import { StylePage, type StyleKind } from '../../Tokens';
import SideColumn from '../../SideColumn';
import HeaderList from '../../HeaderList';
import Menu from '../screens/menus/Menu';
import Menus from '../screens/menus/Menus';
import Promotion from '../screens/promotions/Promotion';
import Promotions from '../screens/promotions/Promotions';
import HeaderSettings from '../../HeaderSettings';
import FooterSettings from '../../FooterSettings';
import { themes } from '../data/store/themes';
import { ThemePage } from '../screens/style/ThemePage';
import { StoreThemePage } from '../../ThemeStore';
import Colors, { FALLBACK_ROUTE } from '../../Colors';
import BrandForm from '../../BrandForm';
import BlockSettings from '../../BlockSettings';
import { SETTINGS_ROUTE, SettingsScreen } from '../screens/settings/SettingsScreen';
import Advanced, { CACHING_ROUTE } from '../../Advanced';
import CmsPage, { CMS_ROUTE } from '../../CmsPage';
import { VersionLinePage } from '../../VersionLinePage';
import Assistants, { ASSISTANTS_ROUTE } from '../../Assistants';
import Licenses, { LICENSES_ROUTE, LicensePage } from '../../Licenses';
import ServiceStatus, { STATUS_ROUTE } from '../../ServiceStatus';
import { INSTALLED_ROUTE, STORE_ROUTE, STORE_THEMES, DEVELOPER_ROUTE } from '../../store';
import { isSection, type Section } from '../data/store/sectionChoice.mjs';
import { ThemeStoreScreen } from '../../ThemeStoreScreen';
import { apps, notOffered } from '../data/blocks/registry';
import { appRouteOf } from '../../../lib/appRoute.mjs';
import { installedApps, activeApps } from '../../apps';
import { PartsHome } from '../screens/settings/PartsHome';
import Deleted from '../../Deleted';
import CompanyForm from '../../CompanyForm';
import { withListDrafts, listDraftOf, pendingOf } from '../data/lists/listDraft';
import OwnList from '../../OwnList';
import { List } from '../screens/lists/List';
import EntryForm, { newMarkdown } from '../../EntryForm';
import DataForm from '../../DataForm';
import Screen from './Screen';
import { t } from '../../i18n';
import { EmptyNote } from '../../ui';

const NotLoaded = () => (
  <Screen title={siteName} back={{ href: '#', label: siteName }}>
    <EmptyNote>{t.app.screenNotLoaded}</EmptyNote>
  </Screen>
);

const onDemand = <P,>(load: () => Promise<{ default: ComponentType<P> }>) =>
  lazy<ComponentType<P>>(() =>
    load().catch((error): { default: ComponentType<P> } => {
      reportError(error);
      return { default: NotLoaded };
    }),
  );

const PageEditor = onDemand(() => import('../page-editor/PageEditor'));
const Parts = onDemand(() => import('../screens/developer/Parts'));
const ComponentParts = onDemand<object>(() => import('../../BlockParts').then((parts) => ({ default: parts.ComponentParts })));
const BlocksParts = onDemand<object>(() => import('../../BlockParts').then((parts) => ({ default: parts.BlocksParts })));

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

export function Page({ route, files, env, user, builtAt, onLogout }: PageProps) {
  if (!route) return <Start builtAt={builtAt} files={files} env={env} />;
  if (route.startsWith('page-editor/')) return <PageEditor key={route} url={route.slice('page-editor'.length)} env={env} />;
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
  if (route === 'style/motion') return <MotionSchemes env={env} files={files} />;
  if (route === 'style/icons') return <IconPacks env={env} files={files} />;
  if (route === 'style/elevation' || route === 'style/shape' || route === 'style/typography' || route === 'style/spacing')
    return <StylePage page={route.slice('style/'.length) as StyleKind} />;
  if (route === 'global/side-column') return <SideColumn env={env} files={files} />;
  if (route === 'global/header') return <HeaderList env={env} files={files} />;
  if (route === 'global/header/file') return <HeaderSettings env={env} from={{ href: '#global/header', label: t.common.parts.header }} />;
  if (route === 'global/menu') return <Menus env={env} />;
  if (route.startsWith('global/menu/')) return <Menu key={route} id={route.slice('global/menu/'.length)} env={env} />;
  if (route === 'promotions') return <Promotions env={env} />;
  if (route.startsWith('promotions/new/')) return <Promotion key={route} type={route.slice('promotions/new/'.length)} env={env} />;
  if (route.startsWith('promotions/')) return <Promotion key={route} id={route.slice('promotions/'.length)} env={env} />;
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

  const [, newIn, newView] = route.split('/');
  const creating = route.startsWith('new/') && collectionsFor(shownFiles).find((c) => c.id === newIn && c.create);
  if (creating) {
    if (creating.kind === 'markdown')
      return <EntryForm collection={creating} file={newMarkdown(creating, notOffered(files))} env={env} preview={newView === 'preview'} />;
    if (creating.kind === 'folder')
      return <DataForm key={route} collection={creating} file={{ path: '', oid: '', text: '' }} env={ownEnv(creating.id)} />;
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
