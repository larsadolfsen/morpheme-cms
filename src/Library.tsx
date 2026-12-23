import { Fragment, useEffect, useMemo, useState, type ReactNode, type ChangeEvent } from 'react';
import { byText, entryData, type Collection, type Part, type PartScreen } from './schema';
import { config, countsOf, header, relationsOf, siteName } from '@site/editor';
import { iconPack, iconPacks } from './editor/data/store/iconPacks';
import { theme, themes, type ThemeInfo } from './editor/data/store/themes';
import { partWords, statementOf } from './editor/data/store/themeAccessibility.mjs';
import { StartFab } from './editor/components/StartFab';
import { ListFab } from './editor/components/ListFab';
import { StartStatus } from './editor/screens/home/StartStatus';
import { FirstRunCard } from './editor/shell/FirstRun';
import { Dashboard } from './editor/screens/home/DashboardGrid';
import { DashboardAction, useDashboard } from './editor/screens/home/DashboardEdit';
import { StartDataContext } from './editor/data/dashboard/startData';
import { UpdatesNotice } from './UpdatesNotice';
import { BlockedUpdateNotice } from './BlockedUpdateNotice';
import { loadSavedTimes, saved } from './editor/data/save/savedTimes';
import {
  appearance,
  backFrom,
  blockGroups,
  blockParts,
  collections,
  collectionsFor,
  companyParts,
  groups,
  icons,
  lists,
  listsShown,
  partScreens,
  seoParts,
  settings,
} from './editor/data/settings/site';
import { readFields, splitFrontmatter } from '../lib/frontmatter.mjs';
import { viewOfSaved } from './editor/data/save/savedView.mjs';
import { ConflictError, type RepoFile, type Viewer } from './editor/data/save/github';
import { AccountRow } from './AccountRow';
import Screen from './editor/shell/Screen';
import { Choice, Filters, Group, segmentedListClass, SearchRow, useKept, scoreOf, EmptyNote, ChoiceRow, ColorSwatches } from './ui';
import { ChoiceListItem } from './editor/components/ChoiceListItem';
import { CheckList } from './editor/components/CheckList';
import { IconSwatches } from './editor/components/IconSwatches';
import { useAtLeast } from './editor/hooks/useAtLeast';
import IconButton from '@theme/ui/IconButton';
import Tooltip from '@theme/ui/Tooltip';
import { ScreenshotCarousel } from './editor/components/ScreenshotCarousel';
import Chip from '@theme/ui/Chip';
import ChipSet from '@theme/ui/ChipSet';
import ButtonGroup from '@theme/ui/ButtonGroup';
import Button from '@theme/ui/Button';
import Switch from '@theme/ui/Switch';
import { openAtSeo } from './EntryForm';
import { isRated } from './SeoScores';
import { fileRating, firstImage } from './editor/data/seo/seo';
import { dateName, headed, letterOf } from './Sheet';
import type { Env } from './editor/shell/App';
import { kindAndName, savedText } from './editor/data/save/deploy';
import { useSelection } from '@theme/behaviors/selectable/useSelection';
import SelectionBar from './SelectionBar';
import { shortDate, when } from './when';
import { isEntryPath } from '../lib/ownList.mjs';
import { CreateFab } from './editor/components/CreateFab';
import NewListDialog from './NewListDialog';
import { useListDrafts } from './editor/data/lists/listDraft';
import { ownListsOf } from './editor/data/lists/ownLists';
import { isOver, untilTime } from '../lib/notice.mjs';
import { safeImageSrc } from '../lib/safe-url.mjs';
import { initials } from '../lib/initials.mjs';
import { SiteAvatar } from './themeUi';
import { hiddenFromSearch, isUnlisted } from '../lib/status.mjs';
import { savedTheme, setTheme, shownMode, type Theme } from './theme';
import { saveDensity, savedDensity, setDensity, type Density } from './editor/data/settings/density';
import { browserLocale, locale, localeName, locales, savedLocale, setLocale, siteLocale, siteT, siteText, t, type Locale } from './i18n';
import { appType, EDITOR_TYPES, setDevice, setOn, useNotificationChoices } from './editor/data/notifications/notificationData';
import { snackbar } from '../lib/snackbar';
import { ask } from './ask';
import { pagesWith } from './BlockSettings';
import { filesOf, mediaOf } from './Media';
import { restorable } from './Deleted';
import { activeApps, kindsOffered, tabsOf } from './apps';
import { appPartsIn, DeveloperRow } from './AppList';
import { kindLists } from './BlockParts';
import { chosenPack, chosenTheme, ThemeStoreButtons, themeInstalled, themePending, themeUpdateOf, useThemeCatalog } from './ThemeStore';
import { STANDARD_THEME, STORE_ROUTE, INSTALLED_ROUTE } from './store';
import { REDIRECTS_ROUTE } from './Redirects';
import { MOTION_SCHEMES, schemeInUse, type MotionScheme } from '../lib/motion';
import { applyMotion } from './theme';
import { colorsOf } from './Colors';
import { OwnerLicenses } from './Licenses';
import { CMS_ROUTE } from './CmsPage';
import { apps } from './editor/data/settings/site';
import { waitingOf } from './editor/data/save/pageVersions.mjs';
import { offBlocks } from './editor/data/blocks/registry';
import { sideChoicesOf, sideSettingOf } from './SideColumn';
import { Icon as MaterialIcon, materialIcon, type IconRef } from './icon';
import { ListItem } from '@theme/ui/List';
import ScoreRing from './editor/components/ScoreRing';

export const hrefOf = (c: Collection) => (c.kind === 'files' && c.files.length === 1 ? `#${c.files[0].file}` : `#list/${c.id}`);

const countOf = (c: Collection, files: RepoFile[]): number =>
  c.kind === 'files'
    ? c.files.length
    : files.filter((f) => f.path.startsWith(`${c.folder}/`) && (c.kind !== 'folder' || isEntryPath(f.path))).length;

export function partOf(id: string, files: RepoFile[]): { label: string; href: string; count: number | null } {
  const { parts } = t.common;
  if (id === 'company') return { label: parts.company, href: '#company', count: null };
  if (id === 'logo') return { label: parts.brand, href: '#company/logo', count: null };
  if (id === 'header') return { label: parts.header, href: '#global/header', count: null };
  if (id === 'footer') return { label: parts.footer, href: '#global/footer', count: null };
  if (id === 'side-column') return { label: parts.sideColumn, href: '#global/side-column', count: null };
  if (id === 'colors') return { label: parts.styleColor, href: '#style/color', count: null };
  if (id.startsWith('style-')) {
    const page = id.slice('style-'.length);
    const label = {
      color: parts.styleColor,
      elevation: parts.styleElevation,
      icons: parts.styleIcons,
      motion: parts.motion,
      shape: parts.styleShape,
      spacing: parts.styleSpacing,
      typography: parts.styleTypography,
    }[page];
    if (label) return { label, href: `#style/${page}`, count: null };
  }
  if (id === 'lists') return { label: parts.lists, href: '#lists', count: listsShown(files).length };
  if (id === 'blocks') return { label: parts.blocks, href: '#blocks', count: blockParts.length };
  if (id === 'files') return { label: parts.media, href: '#files', count: mediaOf(files).length + filesOf(files).length };
  if (id === 'appearance') return { label: parts.appearance, href: '#appearance', count: null };
  if (id === 'block-settings') return { label: parts.blockSettings, href: '#block-settings', count: null };
  if (id === 'apps') return { label: parts.apps, href: '#apps', count: null };
  if (id === 'appstore') return { label: t.apps.store, href: `#${STORE_ROUTE}`, count: null };
  if (id.startsWith('installed-')) {
    const section = id.slice('installed-'.length) as keyof typeof t.apps.sections;
    return {
      label: t.apps.sections[section],
      href: section === 'themes' ? '#appearance/themes' : `#${INSTALLED_ROUTE}/${section}`,
      count: null,
    };
  }
  if (id === 'redirects') return { label: parts.redirects, href: `#${REDIRECTS_ROUTE}`, count: null };
  const seoPart = seoParts.find((p) => p.id === id);
  if (seoPart) return { label: seoPart.label, href: `#seo/${id}`, count: null };
  const appearanceLabel = {
    'theme-store': parts.themeStore,
    themes: parts.themes,
    'icon-packs': parts.iconPacks,
    motion: parts.motion,
  }[id];
  const appearancePart = appearanceLabel ?? appearance.find((p) => p.id === id)?.label;
  if (appearancePart) return { label: appearancePart, href: `#appearance/${id}`, count: null };
  for (const screen of partScreens) {
    const own = screen.parts.find((p) => p.id === id);
    if (own) return { label: own.label, href: own.href ?? `#${screen.id}/${id}`, count: null };
  }
  if (id === 'morpheme') return { label: parts.morpheme, href: `#${CMS_ROUTE}`, count: null };
  if (id === 'caching') return { label: parts.caching, href: '#developer/caching', count: null };
  if (id === 'components') return { label: parts.editorParts, href: '#developer/parts', count: null };
  if (id === 'developer') return { label: parts.caching, href: '#developer/caching', count: null };
  if (id === 'licenses') return { label: parts.licenses, href: '#licenses', count: null };
  if (id === 'assistants') return { label: parts.assistants, href: '#assistants', count: null };
  const screen = partScreens.find((s) => s.id === id);
  if (screen) return { label: screen.label, href: `#${id}`, count: null };
  if (id === 'seo') return { label: parts.seo, href: '#seo', count: null };
  const c = collectionsFor(files).find((x) => x.id === id)!;
  return { label: c.label, href: hrefOf(c), count: c.kind === 'files' && c.files.length === 1 ? null : countOf(c, files) };
}

export const partsIn = (ids: string[], files: RepoFile[]) =>
  ids.map((id) => ({ id, ...partOf(id, files) })).sort((a, b) => byText(a.label, b.label));

function PartRow({ id, label, href, count }: { id: string } & ReturnType<typeof partOf>) {
  const PartIcon = icons[id];
  return (
    <ListItem
      href={href}
      leadingIcon={PartIcon ? <PartIcon /> : 'checklist'}
      headline={label}
      trailingSupporting={count}
      trailingIcon="keyboard_arrow_right"
    />
  );
}

export function Start({ builtAt, files, env }: { builtAt: Date | null; files: RepoFile[]; env: Env }) {
  const dash = useDashboard(files);
  return (
    <Screen title={siteName} wide status={<StartStatus builtAt={builtAt} />} actions={<DashboardAction dash={dash} />} home>
      <div className="mo-editor-start-cards">
        <BlockedUpdateNotice />
        <UpdatesNotice files={files} />
        <FirstRunCard files={files} />
        <StartDataContext.Provider value={{ files, savedAt: env.savedAt, builtAt }}>
          <Dashboard dash={dash} env={env} files={files} />
        </StartDataContext.Provider>
      </div>
      {!dash.editing && <StartFab />}
    </Screen>
  );
}

export function Company({ part, files }: { part?: Part; files: RepoFile[] }) {
  if (part?.parts)
    return (
      <Parts
        title={part.label}
        route={`company/${part.id}`}
        parts={[...part.parts, ...appPartsIn(part, files)]}
        back={{ href: '#company', label: t.common.parts.company }}
      />
    );
  return (
    <Parts
      title={t.common.parts.company}
      route="company"
      parts={[{ id: 'logo', label: t.common.parts.brand, icon: icons.logo }, ...companyParts]}
    />
  );
}

export function Theme({ files }: { files: RepoFile[] }) {
  const chosen = themes.find((x) => x.id === chosenTheme(files)) ?? theme;
  const parts: Part[] = [
    { id: 'theme-store', label: t.common.parts.themeStore, icon: icons['theme-store'] },
    { id: 'themes', label: t.common.parts.themes, icon: icons.themes, detail: chosen.name },
    {
      id: 'icon-packs',
      label: t.common.parts.iconPacks,
      icon: icons['icon-packs'],
      detail: iconPacks.find((x) => x.id === chosenPack(files))?.name,
    },
    ...appearance,
  ];
  const placed = (id: string) => groups.some((g) => g.ids.includes(id));
  if (!placed('header')) parts.splice(1, 0, { id: 'header', label: t.common.parts.header, icon: icons.header, href: '#global/header' });
  if (!placed('footer')) parts.splice(2, 0, { id: 'footer', label: t.common.parts.footer, icon: icons.footer, href: '#global/footer' });
  if (!placed('side-column'))
    parts.push({
      id: 'side-column',
      label: t.common.parts.sideColumn,
      icon: icons['side-column'],
      href: '#global/side-column',
      detail: sideChoicesOf(files).find((x) => x.type === sideSettingOf(files))?.label ?? t.library.sideNone,
    });
  if (!placed('style-color') && !placed('colors'))
    parts.push({
      id: 'colors',
      label: t.common.parts.styleColor,
      icon: icons.colors,
      href: '#style/color',
      trailing: <ThemeColors files={files} />,
    });
  if (!placed('style-motion'))
    parts.push({
      id: 'motion',
      label: t.common.parts.motion,
      icon: icons.motion,
      href: '#style/motion',
      detail: t.library.motionSchemes[motionOf(files)],
    });
  return <Parts title={t.common.parts.appearance} route="appearance" parts={parts} back={backFrom('appearance')} />;
}

function ThemeColors({ files }: { files: RepoFile[] }) {
  const mode = shownMode();
  const colors = colorsOf(files)[mode];
  return (
    <ColorSwatches colors={['accent', 'secondary', 'tertiary'].map((n) => colors[n])} label={t.colors.pages.swatches(t.colors[mode])} />
  );
}

export const backToAppearance = { href: '#appearance', label: t.common.parts.appearance };
const backToThemes = { href: '#appearance/themes', label: t.common.parts.themes };

function themeStatus(id: string, files: RepoFile[]): string | undefined {
  if (id === theme.id) return t.library.themeInUse;
  if (id === chosenTheme(files)) return t.library.themeNext;
}

export function Themes({ env, files }: { env: Env; files: RepoFile[] }) {
  const catalog = useThemeCatalog(env);
  const store = Array.isArray(catalog) ? catalog : [];
  const rows = [...themes.filter((x) => themeInstalled(x.id)), ...store.filter((x) => themePending(x.id))].sort((a, b) =>
    byText(a.name, b.name),
  );
  return (
    <Screen title={t.common.parts.themes} wide back={backToAppearance}>
      <Group>
        {rows.map((x) => {
          const installed = themes.find((y) => y.id === x.id);
          const status = !installed
            ? t.apps.pending
            : (themeStatus(x.id, files) ?? (themeUpdateOf(installed, catalog) ? t.apps.updateFound : undefined));
          const icon = safeImageSrc(x.icon);
          return (
            <ListItem
              key={x.id}
              href={`#appearance/themes/${x.id}`}
              leadingImage={icon ? { src: icon, alt: '' } : undefined}
              headline={x.name}
              supporting={t.library.themeByline(x.version, x.author)}
              truncate
              trailingSupporting={status}
              trailingIcon="keyboard_arrow_right"
            />
          );
        })}
      </Group>
    </Screen>
  );
}

export function IconPacks({ env, files }: { env: Env; files: RepoFile[] }) {
  const [saving, setSaving] = useState(false);
  const chosen = chosenPack(files);
  const shown = iconPacks.filter((x) => !x.theme || themeInstalled(x.theme));

  async function choose(id: string, name: string) {
    if (saving || id === chosen) return;
    if (!(await ask(t.library.changeIconPackAsk(name), t.library.changeIconPack))) return;
    const path = config.icons;
    const file = files.find((f) => f.path === path);
    const text = `${JSON.stringify({ pack: id }, null, 2)}\n`;
    setSaving(true);
    env.notify({ text: t.common.saving });
    try {
      const change = t.app.changes.chosen(kindAndName(t.app.changes.iconPack, name));
      const oids = await env.commit(siteT.library.iconPackCommit(name), [{ path, content: text, oid: file?.oid || null }], change);
      env.onSaved({ path, oid: oids[path], text });
      env.notify({ text: t.library.iconPackSaved(capital(change)), kind: 'saved' });
    } catch (e) {
      env.notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen title={t.common.parts.iconPacks} wide back={backToAppearance}>
      <Group>
        {shown.map((x) => {
          const status = x.id === iconPack ? t.library.iconPackInUse : x.id === chosen ? t.library.iconPackNext : undefined;
          const from = x.theme && themes.find((y) => y.id === x.theme)?.name;
          return (
            <ChoiceRow
              key={x.id}
              selected={x.id === chosen}
              trailing={x.samples.length ? <IconSwatches icons={x.samples} label={t.library.iconPackSamples(x.name)} /> : undefined}
              lines={from || status ? 3 : undefined}
              onClick={() => choose(x.id, x.name)}
              headline={x.name}
              supporting={
                <>
                  {t.library.iconPackByline(x.author, x.license)}
                  {from && <br />}
                  {from && t.library.iconPackFrom(from)}
                  {status && <br />}
                  {status}
                </>
              }
            />
          );
        })}
      </Group>
    </Screen>
  );
}

export function motionOf(files: RepoFile[]): MotionScheme {
  let scheme: unknown;
  try {
    scheme = JSON.parse(files.find((f) => f.path === config.motion)?.text ?? '{}').scheme;
  } catch {}
  return schemeInUse(scheme, theme.motion, themes.find((x) => x.id === STANDARD_THEME)?.motion);
}

export function StyleIcons() {
  const material = iconPacks.find((x) => x.id === 'material-symbols');
  return (
    <Screen title={t.common.parts.styleIcons} wide>
      <Group>
        <ListItem
          headline={material?.name ?? t.library.styleIconsName}
          supporting={[t.library.styleIconsHint, material && t.library.iconPackByline(material.author, material.license)]
            .filter(Boolean)
            .join(' · ')}
          trailing={
            material?.samples.length ? (
              <IconSwatches icons={material.samples} label={t.library.iconPackSamples(material.name)} />
            ) : undefined
          }
        />
      </Group>
    </Screen>
  );
}

export function MotionSchemes({ env, files }: { env: Env; files: RepoFile[] }) {
  const [saving, setSaving] = useState(false);
  const chosen = motionOf(files);
  const ofTheme = schemeInUse(undefined, theme.motion, themes.find((x) => x.id === STANDARD_THEME)?.motion);

  async function choose(scheme: MotionScheme) {
    if (saving || scheme === chosen) return;
    const name = t.library.motionSchemes[scheme];
    if (!(await ask(t.library.changeMotionAsk(name), t.library.changeMotion))) return;
    const path = config.motion;
    const file = files.find((f) => f.path === path);
    const text = `${JSON.stringify({ scheme }, null, 2)}\n`;
    setSaving(true);
    env.notify({ text: t.common.saving });
    try {
      const change = t.app.changes.chosen(kindAndName(t.app.changes.motion, name));
      const oids = await env.commit(
        siteT.library.motionCommit(siteT.library.motionSchemes[scheme]),
        [{ path, content: text, oid: file?.oid || null }],
        change,
      );
      env.onSaved({ path, oid: oids[path], text });
      applyMotion(scheme);
      env.notify({ text: t.library.motionSaved(capital(change)), kind: 'saved' });
    } catch (e) {
      env.notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen title={t.common.parts.motion} wide>
      <Group>
        {MOTION_SCHEMES.map((scheme) => (
          <ChoiceRow
            key={scheme}
            selected={scheme === chosen}
            onClick={() => choose(scheme)}
            lines={scheme === ofTheme ? 3 : undefined}
            headline={t.library.motionSchemes[scheme]}
            supporting={
              <>
                {t.library.motionHints[scheme]}
                {scheme === ofTheme && <br />}
                {scheme === ofTheme && t.library.motionOfTheme}
              </>
            }
          />
        ))}
      </Group>
    </Screen>
  );
}

export function ThemePage({ of, env, files }: { of: ThemeInfo; env: Env; files: RepoFile[] }) {
  const [saving, setSaving] = useState(false);
  const chosen = chosenTheme(files);
  const status = of.id === chosen && of.id !== theme.id ? t.library.themeChanging(of.name) : themeStatus(of.id, files);
  const inLocale = <T,>(x?: Record<string, T>) => x && (x[locale] ?? Object.values(x)[0]);
  const description = inLocale(of.description);
  const highlights = inLocale(of.highlights) ?? [];
  const statement = statementOf(of.accessibility);
  const [checksOpen, setChecksOpen] = useState(false);
  const shotName = (key: string) => t.library.themeShots[key] ?? of.name;
  const kept: [IconRef, string][] = [
    ['description', t.library.themeKeptContent],
    ['palette', t.library.themeKeptBrand],
    ['shapes', t.library.themeKeptBlocks],
  ];

  async function use() {
    if (!(await ask(t.library.changeThemeAsk(of.name), t.library.changeTheme))) return;
    const path = config.theme;
    const file = files.find((f) => f.path === path);
    const text = `${JSON.stringify({ theme: of.id }, null, 2)}\n`;
    setSaving(true);
    env.notify({ text: t.common.saving });
    try {
      const change = t.app.changes.chosen(kindAndName(t.app.changes.theme, of.name));
      const oids = await env.commit(siteT.library.themeCommit(of.name), [{ path, content: text, oid: file?.oid || null }], change);
      env.onSaved({ path, oid: oids[path], text });
      env.notify({ text: savedText(change), kind: 'saved' });
    } catch (e) {
      env.notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen title={of.name} wide back={backToThemes}>
      <ul className={`${segmentedListClass} mo-editor-list-head`}>
        <ListItem
          leadingImage={{ src: of.icon }}
          headline={of.name}
          supporting={[t.library.themeByline(of.version, of.author), status].filter(Boolean).join(' · ')}
          lines={3}
        />
      </ul>
      {of.id !== chosen && themeInstalled(of.id) && (
        <div className="mo-editor-library-section">
          <Button busy={saving} disabled={saving} onClick={use}>
            {t.library.useTheme}
          </Button>
        </div>
      )}
      <ThemeStoreButtons of={of} env={env} files={files} top />
      {of.screenshots.length > 0 && (
        <section className="mo-editor-library-section">
          <h2 className="mo-type-label-large mo-editor-group-title">{t.library.themeLooks}</h2>
          <ScreenshotCarousel label={t.library.themeLooks} images={of.screenshots.map((x) => ({ src: x.src, label: shotName(x.key) }))} />
        </section>
      )}
      {description && (
        <section className="mo-editor-library-section">
          <h2 className="mo-type-label-large mo-editor-group-title">{t.library.themeAbout}</h2>
          <p className="mo-editor-library-inset">{description}</p>
        </section>
      )}
      {highlights.length > 0 && (
        <Group title={t.library.themeHighlights}>
          {highlights.map((h) => (
            <ListItem key={h} leadingIcon="check" headline={h} />
          ))}
        </Group>
      )}
      <Group>
        {statement.state === 'measured' ? (
          <ListItem
            onClick={() => setChecksOpen(!checksOpen)}
            aria-expanded={checksOpen}
            leading={<ScoreRing score={statement.score} label={t.library.themeA11yScoreLabel(statement.score)} />}
            headline={t.library.themeA11yHeadline}
            supporting={t.library.themeA11ySupporting(statement.standard, statement.measured)}
            trailingIcon={checksOpen ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}
          >
            {checksOpen && (
              <CheckList
                title={t.library.themeA11yChecks}
                items={statement.checks.map((c) => ({
                  ok: c.ok,
                  text: t.library.themeA11yCheck(t.library.themeA11yParts[c.part] ?? partWords(c.part), c.criterion, c.why),
                }))}
              />
            )}
          </ListItem>
        ) : (
          <ListItem leadingIcon="checklist" headline={t.library.themeA11yUnmeasured} />
        )}
        <ListItem headline={t.library.themeA11yNotYours} />
      </Group>
      <Group title={t.library.themeKept}>
        {kept.map(([glyph, text]) => (
          <ListItem key={text} leadingIcon={glyph} headline={text} />
        ))}
      </Group>
      <OwnerLicenses id={`theme/${of.id}`} name={of.name} author={of.author} version={of.version} declared={of} />
      <DeveloperRow name={of.author} />
      <ThemeStoreButtons of={of} env={env} files={files} />
    </Screen>
  );
}

export function PartsHome() {
  const parts: Part[] = [
    { id: 'editor', label: t.parts.screens.editor, icon: icons.parts },
    { id: 'ui', label: t.parts.screens.components, icon: icons.appearance },
    { id: 'blocks', label: t.parts.screens.blocks, icon: icons.blocks },
    ...kindLists().map((c) => ({ id: `list/${c.id}`, label: c.label, icon: icons[c.id] ?? icons.lists })),
  ];
  return <Parts title={t.common.parts.editorParts} route="developer/parts" parts={parts} back={backFrom('components')} />;
}

export const SETTINGS_ROUTE = 'settings';

export function SettingsScreen() {
  const parts: Part[] = partsIn(settings, []).map((p) => ({ id: p.id, label: p.label, icon: icons[p.id], href: p.href }));
  return <Parts title={t.common.parts.settings} route={SETTINGS_ROUTE} parts={parts} back={backFrom(SETTINGS_ROUTE)} />;
}

export function Seo() {
  const parts: Part[] = [{ id: 'redirects', label: t.common.parts.redirects, icon: icons.redirects }, ...seoParts];
  return <Parts title={t.common.parts.seo} route="seo" parts={parts} back={backFrom('seo')} />;
}

export function PartsScreen({ screen, files }: { screen: PartScreen; files: RepoFile[] }) {
  const parts = [...screen.parts, ...appPartsIn(screen, files)];
  return (
    <Parts title={screen.label} route={screen.id} parts={parts} back={backFrom(screen.id)}>
      {!parts.length && <EmptyNote>{t.apps.noneHere}</EmptyNote>}
    </Parts>
  );
}

type BlockSort = 'group' | 'az' | 'za';
const BLOCK_SORTS: BlockSort[] = ['group', 'az', 'za'];
const BLOCK_SORT_KEY = 'editor-sort-blocks';
type Use = '' | 'used' | 'unused';

export function Blocks({ files }: { files: RepoFile[] }) {
  const [query, setQuery] = useKept('blocks-search', '');
  const [sort, setSort] = useState<BlockSort>(() => {
    try {
      const saved = localStorage.getItem(BLOCK_SORT_KEY);
      if (BLOCK_SORTS.some((s) => s === saved)) return saved as BlockSort;
    } catch {}
    return 'group';
  });
  const [group, setGroup] = useKept('blocks-group', '');
  const [use, setUse] = useKept<Use>('blocks-use', '');
  const used = useMemo(() => new Set(blockParts.filter((p) => pagesWith(p.id, files).length).map((p) => p.id)), [files]);
  const bothUses = blockParts.some((p) => used.has(p.id)) && blockParts.some((p) => !used.has(p.id));
  const shownUse = bothUses ? use : '';
  const shownGroup = blockGroups.some((g) => g.title === group) ? group : '';

  function pickSort(next: BlockSort) {
    setSort(next);
    try {
      localStorage.setItem(BLOCK_SORT_KEY, next);
    } catch {}
  }

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const fits = (p: Part) =>
    words.every((w) => p.label.toLowerCase().includes(w)) && (!shownUse || used.has(p.id) === (shownUse === 'used'));
  const inGroups = blockGroups
    .filter((g) => !shownGroup || g.title === shownGroup)
    .map((g) => ({ title: g.title, parts: g.parts.filter(fits) }))
    .filter((g) => g.parts.length > 0);
  const lettered =
    sort === 'group'
      ? []
      : headed(
          inGroups.flatMap((g) => g.parts).sort((a, b) => (sort === 'za' ? -1 : 1) * byText(a.label, b.label)),
          (p) => letterOf(p.label),
        );
  const useLabel = (u: Use) => (u === 'used' ? t.library.inUse : t.common.notInUse);
  const filters = [
    blockGroups.length > 1 && {
      title: t.library.groupFilter,
      value: shownGroup,
      options: [{ value: '', label: t.library.allGroups }, ...blockGroups.map((g) => ({ value: g.title, label: g.title }))],
      onChange: setGroup,
    },
    bothUses && {
      title: t.library.useFilter,
      value: shownUse,
      options: [
        { value: '', label: t.library.allUses },
        { value: 'used', label: useLabel('used') },
        { value: 'unused', label: useLabel('unused') },
      ],
      onChange: (v: string) => setUse(v as Use),
    },
  ].filter((g) => !!g);
  const chips = [
    shownGroup && { key: 'group', label: shownGroup, clear: () => setGroup('') },
    shownUse && { key: 'use', label: useLabel(shownUse), clear: () => setUse('') },
  ].filter((c) => !!c);

  return (
    <Screen title={t.common.parts.blocks} wide back={{ href: '#', label: siteName }}>
      <SearchRow
        value={query}
        onChange={setQuery}
        label={t.common.searchIn(t.common.parts.blocks)}
        sort={
          <Choice
            title={t.library.sort}
            icon={materialIcon('swap_vert')}
            value={sort}
            options={BLOCK_SORTS.map((s) => ({ value: s, label: t.library.sorts[s] }))}
            onChange={pickSort}
          />
        }
        filter={filters.length > 0 && <Filters title={t.library.filter} selected={chips.length > 0} groups={filters} />}
        className="mo-editor-library-toolbar"
      />
      {chips.length > 0 && (
        <ChipSet label={t.library.filter}>
          {chips.map((c) => (
            <Chip kind="input" key={c.key} removeLabel={t.library.removeFilter(c.label)} onRemove={c.clear} label={c.label} />
          ))}
        </ChipSet>
      )}
      {!inGroups.length ? (
        <p className="mo-editor-library-empty">{t.common.noMatch}</p>
      ) : sort === 'group' ? (
        inGroups.map((g) => <PartGroup key={g.title} title={g.title} route="blocks" parts={g.parts} />)
      ) : (
        lettered.map((g) => <PartGroup key={g.key ?? 'all'} title={g.key ?? undefined} route="blocks" parts={g.items} />)
      )}
    </Screen>
  );
}

function Parts({
  title,
  route,
  parts,
  back = { href: '#', label: siteName },
  children,
}: {
  title: string;
  route: string;
  parts: Part[];
  back?: { href: string; label: string };
  children?: ReactNode;
}) {
  return (
    <Screen title={title} wide back={back}>
      {children}
      <PartGroup route={route} parts={parts} />
    </Screen>
  );
}

function PartGroup({ title, route, parts }: { title?: string; route: string; parts: Part[] }) {
  return (
    <Group title={title}>
      {parts.map((p) => (
        <ListItem
          key={p.id}
          href={p.href ?? `#${route}/${p.id}`}
          leadingIcon={<p.icon />}
          headline={p.label}
          trailingSupporting={p.detail}
          trailing={p.trailing}
          trailingIcon="keyboard_arrow_right"
        />
      ))}
    </Group>
  );
}

function PartsOf({ title, ids, files, more }: { title: string; ids: string[]; files: RepoFile[]; more?: ReactNode }) {
  return (
    <Screen title={title} wide back={{ href: '#', label: siteName }}>
      <Group>
        {partsIn(ids, files).map((p) => (
          <PartRow key={p.id} {...p} />
        ))}
        {more}
      </Group>
    </Screen>
  );
}

export function Lists({ files }: { files: RepoFile[]; env?: Env }) {
  const [making, setMaking] = useState(false);
  const waiting = useListDrafts().filter((d) => !ownListsOf(files).some((l) => l.id === d.id));
  return (
    <>
      <PartsOf
        title={t.common.parts.lists}
        ids={listsShown(files)}
        files={files}
        more={waiting.map((d) => (
          <ListItem
            key={d.id}
            href={`#list/${d.id}`}
            leadingIcon="checklist"
            headline={d.label}
            supporting={t.ownList.notSavedYet}
            trailingIcon="keyboard_arrow_right"
          />
        ))}
      />
      <CreateFab label={t.ownList.new} onClick={() => setMaking(true)} />
      <NewListDialog files={files} open={making} onClose={() => setMaking(false)} />
    </>
  );
}

export function Account({ user, files, onLogout }: { user: Viewer | null; files: RepoFile[]; onLogout: () => void }) {
  return (
    <Screen title={user ? (user.name ?? user.login) : t.common.parts.account} back={{ href: '#', label: siteName }}>
      {user && (
        <div className="mo-editor-library-section">
          <AccountRow user={user} supporting={t.library.githubAccount(user.login)} />
        </div>
      )}
      <section className="mo-editor-library-section">
        <h2 className="mo-type-label-large mo-editor-group-title">{t.library.theme}</h2>
        <ThemePicker />
      </section>
      <section className="mo-editor-library-section">
        <h2 className="mo-type-label-large mo-editor-group-title">{t.library.density}</h2>
        <div data-density-fixed>
          <DensityPicker />
        </div>
      </section>
      <LocalePicker />
      <NotificationChoices files={files} />
      <Group>
        <ListItem onClick={onLogout} leadingIcon="logout" headline={t.library.logOut} />
      </Group>
    </Screen>
  );
}

function NotificationChoices({ files }: { files: RepoFile[] }) {
  const { off, device } = useNotificationChoices();
  const installed = activeApps(files);
  const choice = (type: string, label: string) => (
    <Switch
      key={type}
      label={label}
      icons="both"
      checked={!off.includes(type)}
      onChange={(e: ChangeEvent<HTMLInputElement>) => setOn(type, e.target.checked)}
    />
  );
  return (
    <>
      <section className="mo-editor-library-section">
        <h2 className="mo-type-label-large mo-editor-group-title">{t.library.notifications}</h2>
        <div className="mo-editor-library-apps">
          <Switch
            label={t.library.onDevice}
            supporting={t.library.onDeviceHint}
            icons="both"
            checked={device}
            onChange={async (e: ChangeEvent<HTMLInputElement>) => {
              if (!(await setDevice(e.target.checked))) snackbar({ text: t.library.deviceBlocked, error: true });
            }}
          />
          {EDITOR_TYPES.map((type) => choice(type, t.library.notificationTypes[type]))}
        </div>
      </section>
      {apps
        .filter((a) => a.notifications && installed.includes(a.id))
        .map((app) => (
          <section key={app.id} className="mo-editor-library-section">
            <h2 className="mo-type-label-large mo-editor-group-title">{siteText(app.label)}</h2>
            <div className="mo-editor-library-apps">
              {Object.entries(app.notifications!.types).map(([id, label]) => choice(appType(app.id, id), siteText(label)))}
            </div>
          </section>
        ))}
    </>
  );
}

function ThemePicker() {
  const [theme, pick] = useState(savedTheme);
  const choices: { value: Theme; label: string; icon: string }[] = [
    { value: 'light', label: t.library.themes.light, icon: 'light_mode' },
    { value: 'auto', label: t.library.themes.auto, icon: 'contrast' },
    { value: 'dark', label: t.library.themes.dark, icon: 'dark_mode' },
  ];
  return (
    <ButtonGroup
      kind="connected"
      label={t.library.theme}
      selection="required"
      value={[theme]}
      onChange={([value]) => {
        if (!value) return;
        pick(value as Theme);
        setTheme(value as Theme);
      }}
    >
      {choices.map(({ value, label, icon }) => (
        <Button key={value} kind="filled" value={value} icon={icon}>
          {label}
        </Button>
      ))}
    </ButtonGroup>
  );
}

function DensityPicker() {
  const [density, pick] = useState(savedDensity);
  const choices: { value: Density; label: string; icon: string }[] = [
    { value: 'medium', label: t.library.densities.medium, icon: 'list' },
    { value: 'small', label: t.library.densities.small, icon: 'format_list_bulleted' },
  ];
  return (
    <ButtonGroup
      kind="connected"
      label={t.library.density}
      selection="required"
      value={[density]}
      onChange={([value]) => {
        if (!value) return;
        pick(value as Density);
        setDensity(value as Density);
        saveDensity(value as Density).catch(() => snackbar({ text: t.library.densityNotSaved, error: true }));
      }}
    >
      {choices.map(({ value, label, icon }) => (
        <Button key={value} kind="filled" value={value} icon={icon}>
          {label}
        </Button>
      ))}
    </ButtonGroup>
  );
}

function LocalePicker() {
  const picked = savedLocale();
  const choices: { value: Locale | 'auto'; label: string; lang?: string; words?: string }[] = [
    { value: 'auto', label: t.library.languageAuto(localeName(browserLocale() ?? siteLocale)) },
    ...locales.map((l) => ({ value: l, label: localeName(l), lang: l, words: `${localeName(l, locale)} ${l}` })),
  ];
  return (
    <Group>
      <ChoiceListItem
        title={t.library.language}
        value={picked}
        options={choices}
        search={t.library.languageSearch}
        onChange={(v) => v !== picked && setLocale(v)}
      />
    </Group>
  );
}

type Item = {
  href: string;
  title: string;
  detail: string;
  date?: string;
  status?: string;
  versions?: { text: string; title?: string };
  hidden?: boolean;
  image?: string;
  fresh?: boolean;
  state?: State;
  unfinished?: boolean;
  file?: RepoFile;
  path?: string;
  count?: number | null;
  kind?: string;
  shownOn?: { everywhere: boolean; pages: string[]; tags: string[] };
  on?: boolean;
  picks?: Record<string, string[]>;
};

type State = 'published' | 'draft' | 'unlisted' | 'scheduled';
const STATES: State[] = ['published', 'draft', 'unlisted', 'scheduled'];
type Waiting = { publishAt?: string } | undefined;
const stateOf = (d: Record<string, unknown>, w?: Waiting, post = false): State =>
  d.status === 'draft'
    ? w?.publishAt
      ? 'scheduled'
      : 'draft'
    : d.status === 'scheduled' && !isOver(String(d.publishAt ?? ''))
      ? 'scheduled'
      : post && isUnlisted(d)
        ? 'unlisted'
        : 'published';

function statusOf(d: Record<string, unknown>, w?: Waiting, post = false): string | undefined {
  const timed = (time: unknown, text: (when: string) => string, plain: string) => {
    const at = untilTime(String(time ?? ''));
    return at === null ? plain : text(when(new Date(at)));
  };
  if (d.status === 'draft')
    return w?.publishAt ? timed(w.publishAt, t.library.status.scheduledAt, t.library.status.scheduled) : t.library.status.draft;
  if (d.status === 'scheduled' && !isOver(String(d.publishAt ?? '')))
    return timed(d.publishAt, t.library.status.scheduledAt, t.library.status.scheduled);
  if (!w) return post && isUnlisted(d) ? t.library.status.unlisted : undefined;
  return timed(w.publishAt, t.library.status.scheduledChanges, t.library.status.unpublishedChanges);
}

function versionsOf(d: Record<string, unknown>, w?: Waiting): { text: string; title?: string } {
  const v = t.library.versions;
  const scheduled = (time: unknown) => {
    const at = untilTime(String(time ?? ''));
    if (at === null) return { text: v.scheduled };
    const date = new Date(at);
    return {
      text: v.scheduledOn(date.toLocaleDateString(locale, { month: 'short', day: 'numeric' })),
      title: t.library.status.scheduledAt(when(date)),
    };
  };
  if (d.status === 'draft') return w?.publishAt ? scheduled(w.publishAt) : { text: v.draft };
  if (d.status === 'scheduled' && !isOver(String(d.publishAt ?? ''))) return scheduled(d.publishAt);
  if (!w) return { text: v.published };
  const next = w.publishAt ? scheduled(w.publishAt) : { text: v.draft };
  return { text: `${v.published} · ${next.text}`, title: next.title };
}

function itemsOf(collection: Collection, files: RepoFile[]): Item[] {
  if (collection.kind === 'files') return collection.files.map((f) => ({ href: `#${f.file}`, title: f.label, detail: f.view }));
  const own = files.filter((f) => f.path.startsWith(`${collection.folder}/`) && (collection.kind !== 'folder' || isEntryPath(f.path)));
  if (collection.kind === 'markdown') {
    const waiting = waitingOf(files);
    const items: Item[] = own
      .filter((f) => f.path.endsWith('.md'))
      .map((file) => {
        const d = readFields(splitFrontmatter(file.text).yaml);
        const detail = collection.id === 'blog' ? String(d.date ?? '') : '';
        const date = collection.id === 'blog' ? detail : undefined;
        const post = collection.id === 'blog';
        const body = splitFrontmatter(file.text).body;
        const image = String(d.shareImage || d.image || firstImage(body) || '');
        const path = String(d.path ?? `/${file.path.slice(collection.folder.length + 1).replace(/(\/index)?\.md$/, '')}/`);
        return {
          href: `#${file.path}`,
          title: String(d.title ?? file.path),
          detail,
          date,
          status: statusOf(d, waiting.get(file.path), collection.id === 'blog'),
          versions: versionsOf(d, waiting.get(file.path)),
          hidden: post ? isUnlisted(d) : hiddenFromSearch(d, 'page'),
          image: image || undefined,
          state: stateOf(d, waiting.get(file.path), collection.id === 'blog'),
          unfinished:
            !['published', 'unlisted'].includes(stateOf(d, waiting.get(file.path), collection.id === 'blog')) || !!waiting.get(file.path),
          file,
          path,
          picks: Object.fromEntries(
            collection.fields
              .filter((f) => f.type === 'relation' && f.multiple)
              .map((f) => [f.name, Array.isArray(d[f.name]) ? (d[f.name] as unknown[]).map(String) : []]),
          ),
        };
      });
    return items.sort((a, b) => (collection.id === 'blog' ? b.detail.localeCompare(a.detail) : byText(a.title, b.title)));
  }
  const items = own
    .filter((f) => f.path.endsWith('.json'))
    .map((file) => ({ file, data: entryData(collection, file.text, files) }))
    .sort(
      (a, b) =>
        (collection.orderable ? Number(a.data.order) - Number(b.data.order) : 0) ||
        byText(collection.summary(a.data), collection.summary(b.data)),
    );
  const count = countsOf(collection, files);
  const kinds = collection.fields.find((f) => f.name === collection.kinds)?.options ?? [];
  const kindLabel = (data: Record<string, unknown>) =>
    kinds.find((o) => o.value === (data[collection.kinds!] ?? kinds[0]?.value))?.label ?? '';
  const on = collection.shownOn;
  const onOff = collection.fields.find((f) => f.name === collection.onOff);
  const fresh = collection.fresh;
  return items.map(({ file, data }) => ({
    href: `#${file.path}`,
    ...(fresh && data[fresh.field] === true ? { fresh: true, status: fresh.label(data) } : {}),
    title: collection.summary(data) || kindLabel(data),
    detail: collection.kinds ? kindLabel(data) : (collection.detail?.(data) ?? ''),
    picks: Object.fromEntries(
      (collection.filters ?? []).map(({ field: name }) => {
        const value = data[name] ?? collection.fields.find((f) => f.name === name)?.default;
        return [name, value == null || value === '' ? [] : [String(value)]];
      }),
    ),
    count: count(file),
    file,
    kind: collection.kinds ? kindLabel(data) : undefined,
    shownOn: on && {
      everywhere: !!on.everywhere && data[on.everywhere.field] === on.everywhere.is,
      pages: Array.isArray(data[on.pages]) ? (data[on.pages] as unknown[]).map(String) : [],
      tags: on.tags && Array.isArray(data[on.tags]) ? (data[on.tags] as unknown[]).map(String) : [],
    },
    on: onOff && (data[onOff.name] ?? onOff.default) !== false,
  }));
}

type Branch = { key: string; item: Item; children: Branch[] };
type MenuEntry = { label: string; href: string; children?: MenuEntry[] };
function menuOf(items: Item[], files: RepoFile[]): { menu: Branch[]; rest: Item[] } {
  let entries: MenuEntry[] = [];
  try {
    entries = JSON.parse(files.find((f) => f.path === config.menu)?.text ?? '{}').items ?? [];
  } catch {}
  const used = new Set<Item>();
  const branch = (e: MenuEntry, key: string): Branch => {
    const page = items.find((i) => i.path === e.href.replace(/#.*/, ''));
    if (page) used.add(page);
    return {
      key,
      item: { ...(page ?? { href: '', detail: '' }), title: e.label },
      children: (e.children ?? []).map((c, i) => branch(c, `${key}-${i}`)),
    };
  };
  const menu = entries.map((e, i) => branch(e, `m${i}`));
  return { menu, rest: items.filter((i) => !used.has(i)).sort((a, b) => byText(a.title, b.title)) };
}

type View = 'list' | 'menu';
const seoKey = (c: Collection) => `editor-seo-${c.id}`;
function savedSeo(c: Collection): boolean {
  try {
    return localStorage.getItem(seoKey(c)) === 'show';
  } catch {
    return false;
  }
}

const viewKey = (c: Collection) => `editor-view-${c.id}`;
function savedView(c: Collection): View {
  try {
    return viewOfSaved(localStorage.getItem(viewKey(c)));
  } catch {
    return 'list';
  }
}

const openKey = (c: Collection) => `editor-menu-${c.id}`;
function savedOpen(c: Collection): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(openKey(c)) ?? '[]') as string[]);
  } catch {
    return new Set();
  }
}

type Sort = 'newest' | 'oldest' | 'az' | 'za' | 'type';
const sortLabel = (c: Collection, s: Sort) => {
  const { sorts } = t.library;
  return c.id === 'pages' && s === 'newest' ? sorts.savedNewest : c.id === 'pages' && s === 'oldest' ? sorts.savedOldest : sorts[s];
};

const byTitle = (a: Item, b: Item) => byText(a.title, b.title);
const compare: Record<Sort, (a: Item, b: Item) => number> = {
  newest: (a, b) => (b.date ?? '').localeCompare(a.date ?? '') || byTitle(a, b),
  oldest: (a, b) => (a.date ?? '').localeCompare(b.date ?? '') || byTitle(a, b),
  az: byTitle,
  za: (a, b) => byTitle(b, a),
  type: (a, b) => byText(a.kind ?? '', b.kind ?? '') || byTitle(a, b),
};

const sortKey = (c: Collection) => `editor-sort-${c.id}`;

function savedSort(c: Collection, sorts: Sort[], first: Sort): Sort {
  try {
    const s = localStorage.getItem(sortKey(c)) as Sort | null;
    if (s && sorts.includes(s)) return s;
  } catch {}
  return first;
}

const capital = (s: string) => s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);

export type OwnParts = { pageActions: ReactNode; status?: ReactNode; after: ReactNode };

export function List({
  collection,
  tab,
  files,
  env,
  own,
}: {
  collection: Collection;
  tab?: string;
  files: RepoFile[];
  env: Env;
  own?: OwnParts;
}) {
  const kinds = collection.kind === 'folder' ? kindsOffered(collection, apps, activeApps(files), offBlocks(files)) : [];
  const appTabs = tabsOf(collection.id, apps, activeApps(files));
  const appTab = appTabs.find((a) => a.app.id === tab);
  const [query, setQuery] = useKept(`${collection.id}-search`, '');
  const [moving, setMoving] = useState<{ from: number; to: number } | null>(null);
  const busy = moving !== null;
  const [deletingMany, setDeletingMany] = useState(false);
  const items = useMemo(() => itemsOf(collection, files), [collection, files]);
  const pages = collection.id === 'pages';
  const markdown = collection.kind === 'markdown';
  const wide = useAtLeast('expanded');
  const [picked, setState] = useKept<State | 'unfinished' | ''>(`${collection.id}-status`, '');
  const states = markdown ? STATES.filter((s) => items.some((i) => i.state === s)) : [];
  const hasUnfinished = markdown && items.some((i) => i.unfinished) && items.some((i) => !i.unfinished);
  const state =
    picked === 'unfinished' ? (hasUnfinished ? picked : '') : states.length > 1 && states.includes(picked as State) ? picked : '';
  const sorts: Sort[] =
    collection.kind === 'files' || (collection.kind === 'folder' && collection.orderable) || items.length < 2
      ? []
      : collection.id === 'blog' || pages
        ? ['newest', 'oldest', 'az', 'za']
        : collection.kind === 'folder' && collection.kinds
          ? ['az', 'za', 'type']
          : ['az', 'za'];
  const [sort, setSort] = useState(() => savedSort(collection, sorts, pages ? 'az' : sorts[0]));
  const rated = isRated(collection);
  const [seo, setSeo] = useState(() => rated && savedSeo(collection));
  const scores = useMemo(
    () =>
      seo
        ? new Map(
            items.flatMap((i) =>
              i.file ? [[i.file.path, scoreOf(fileRating(i.file.text, collection.id === 'blog', env.relations))]] : [],
            ),
          )
        : null,
    [seo, items, env.relations],
  );
  const ring = (item: Item) => {
    const score = item.file ? scores?.get(item.file.path) : undefined;
    return score === undefined ? null : <ScoreRing score={score} label={t.seo.scoreLabel(score)} onClick={openAtSeo} />;
  };
  const [, setSavedLoaded] = useState(0);
  useEffect(() => {
    if (!pages) return;
    loadSavedTimes(
      env.savedAt,
      items.flatMap((i) => (i.file ? [i.file] : [])),
    ).then(
      (asked) => asked && setSavedLoaded((n) => n + 1),
      () => {},
    );
  }, [items]);
  const [onPage, setOnPage] = useKept(`${collection.id}-page`, '');
  const pageNames = useMemo(() => {
    if (!items.some((i) => i.shownOn)) return [];
    const { pages: all, fixed, categories } = relationsOf(files);
    const pages = new Set(items.flatMap((i) => i.shownOn?.pages ?? []));
    const tags = new Set(items.flatMap((i) => i.shownOn?.tags ?? []));
    const onTags = categories.filter((c) => tags.has(c.value));
    return [
      ...[...fixed, ...all]
        .filter((p) => pages.has(p.value))
        .map((p) => ({ ...p, group: onTags.length ? t.library.pagesGroup : undefined })),
      ...onTags.map((c) => ({ value: `tag:${c.value}`, label: c.label, group: t.library.tagsGroup })),
    ];
  }, [items, files]);
  const page = pageNames.some((p) => p.value === onPage) ? onPage : '';
  const [kind, setKind] = useKept(`${collection.id}-type`, '');
  const kindNames = [...new Set(items.flatMap((i) => (i.kind ? [i.kind] : [])))].sort(byText);
  const shownKind = kindNames.length > 1 && kindNames.includes(kind) ? kind : '';
  const [onOff, setOnOff] = useKept<'' | 'on' | 'off'>(`${collection.id}-til`, '');
  const [picks, setPicks] = useKept<Record<string, string>>(`${collection.id}-valgt`, {});
  const pickFilters = useMemo(() => {
    if (collection.kind === 'folder')
      return (collection.filters ?? []).flatMap(({ field: name, all }) => {
        const f = collection.fields.find((x) => x.name === name);
        const used = [...new Set(items.flatMap((i) => i.picks?.[name] ?? []))];
        if (!f || used.length < 2) return [];
        const options = used
          .map((value) => ({ value, label: f.options?.find((o) => o.value === value)?.label ?? value }))
          .sort((a, b) => byText(a.label, b.label));
        return [{ field: f, all, options, value: options.some((o) => o.value === picks[name]) ? picks[name] : '' }];
      });
    if (!markdown) return [];
    const relations = relationsOf(files);
    return collection.fields.flatMap((f) => {
      if (f.type !== 'relation' || !f.multiple || !f.to) return [];
      const used = new Set(items.flatMap((i) => i.picks?.[f.name] ?? []));
      const options = relations[f.to].filter((o) => used.has(o.value));
      return options.length
        ? [{ field: f, all: '', options, value: options.some((o) => o.value === picks[f.name]) ? picks[f.name] : '' }]
        : [];
    });
  }, [collection, items, files, picks]);
  const pick = (name: string, value: string) => setPicks({ ...picks, [name]: value });
  const onOffField = collection.kind === 'folder' ? collection.fields.find((f) => f.name === collection.onOff) : undefined;
  const onOffLabels = onOffField?.toggle;
  const bothOnOff = items.some((i) => i.on) && items.some((i) => i.on === false);
  const shownOnOff = onOffLabels && bothOnOff ? onOff : '';
  const filters = [
    (states.length > 1 || hasUnfinished) && {
      title: t.library.statusFilter,
      value: state,
      options: [
        { value: '', label: t.library.statusShown.all },
        ...(hasUnfinished ? [{ value: 'unfinished', label: t.library.statusShown.unfinished }] : []),
        ...states.map((s) => ({ value: s, label: t.library.statusShown[s] })),
      ],
      onChange: (v: string) => setState(v as State | 'unfinished' | ''),
    },
    ...pickFilters.map((p) => ({
      title: p.field.label,
      value: p.value,
      options: [{ value: '', label: p.all || t.library.allOf(p.field.label) }, ...p.options],
      onChange: (v: string) => pick(p.field.name, v),
    })),
    pageNames.length > 0 && {
      title: t.library.pageFilter,
      value: page,
      options: [{ value: '', label: t.library.allPages }, ...pageNames],
      onChange: setOnPage,
    },
    kindNames.length > 1 && {
      title: t.library.kindFilter,
      value: shownKind,
      options: [{ value: '', label: t.library.allKinds }, ...kindNames.map((k) => ({ value: k, label: k }))],
      onChange: setKind,
    },
    onOffLabels &&
      bothOnOff && {
        title: t.library.onOffFilter,
        value: shownOnOff,
        options: [
          { value: '', label: t.library.allOnOff },
          { value: 'on', label: onOffLabels[0] },
          { value: 'off', label: onOffLabels[1] },
        ],
        onChange: (v: string) => setOnOff(v as typeof onOff),
      },
  ].filter((g) => !!g);
  const chips = [
    state && { key: 'state', label: t.library.statusShown[state], clear: () => setState('') },
    ...pickFilters.flatMap((p) =>
      p.value
        ? [{ key: p.field.name, label: p.options.find((o) => o.value === p.value)?.label ?? p.value, clear: () => pick(p.field.name, '') }]
        : [],
    ),
    page && { key: 'page', label: pageNames.find((p) => p.value === page)?.label ?? page, clear: () => setOnPage('') },
    shownKind && { key: 'kind', label: shownKind, clear: () => setKind('') },
    shownOnOff && onOffLabels && { key: 'onOff', label: onOffLabels[shownOnOff === 'on' ? 0 : 1], clear: () => setOnOff('') },
  ].filter((c) => !!c);
  const q = query.trim().toLowerCase();
  const dated = pages
    ? items.map((i) => {
        const t = i.file && saved.get(i.file.path);
        return t ? { ...i, date: t.date.toISOString() } : i;
      })
    : items;
  const found = dated.filter(
    (i) =>
      `${i.title}${collection.kind === 'folder' && collection.detail ? ` ${i.detail}` : ''}`.toLowerCase().includes(q) &&
      (!state || (state === 'unfinished' ? !!i.unfinished : i.state === state)) &&
      pickFilters.every((p) => !p.value || !!i.picks?.[p.field.name]?.includes(p.value)) &&
      (!page ||
        !!i.shownOn?.everywhere ||
        (page.startsWith('tag:') ? !!i.shownOn?.tags.includes(page.slice(4)) : !!i.shownOn?.pages.includes(page))) &&
      (!shownKind || i.kind === shownKind) &&
      (!shownOnOff || i.on === (shownOnOff === 'on')),
  );
  const shown = sorts.length ? [...found].sort(compare[sort]) : found;
  const [view, setView] = useState(() => savedView(collection));
  const tree = pages && view === 'menu' && !q && !chips.length ? menuOf(dated, files) : null;
  const [openBranches, setOpenBranches] = useState(() => savedOpen(collection));
  const orderable = collection.kind === 'folder' && collection.orderable && !q;
  function pickSort(s: Sort) {
    setSort(s);
    try {
      localStorage.setItem(sortKey(collection), s);
    } catch {}
  }

  function toggleBranch(href: string) {
    const next = new Set(openBranches);
    if (!next.delete(href)) next.add(href);
    setOpenBranches(next);
    try {
      localStorage.setItem(openKey(collection), JSON.stringify([...next]));
    } catch {}
  }

  function pickSeo(next: boolean) {
    setSeo(next);
    try {
      localStorage.setItem(seoKey(collection), next ? 'show' : 'hide');
    } catch {}
  }

  function pickView(v: View) {
    setView(v);
    try {
      localStorage.setItem(viewKey(collection), v);
    } catch {}
  }

  async function move(i: number, to: number) {
    const next = items.map((item) => item.file!);
    [next[i], next[to]] = [next[to], next[i]];
    setMoving({ from: i, to });
    env.notify({ text: t.library.savingOrder });
    try {
      env.notify({ text: savedText(await env.reorder(collection, next)), kind: 'saved' });
    } catch (e) {
      env.notify({ text: t.library.orderNotSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setMoving(null);
    }
  }

  const fresh = collection.kind === 'folder' && collection.fresh ? shown.filter((i) => i.fresh) : [];
  const groups = headed(fresh.length ? shown.filter((i) => !i.fresh) : shown, (item) =>
    !sorts.length
      ? ''
      : sort === 'type'
        ? (item.kind ?? '')
        : sort === 'az' || sort === 'za'
          ? letterOf(item.title)
          : (item.date ?? '').slice(0, 7),
  );
  const canSelect = (collection.kind === 'markdown' || collection.kind === 'folder') && !!collection.deletable;
  const selection = useSelection({
    order: items.flatMap((i) => (i.file ? [i.file.path] : [])),
    enabled: canSelect,
    spaceStarts: true,
  });
  const { selecting, keys: live } = selection;
  async function deleteChosen() {
    const files = items.flatMap((i) => (i.file && live.includes(i.file.path) ? [i.file] : []));
    setDeletingMany(true);
    try {
      if (await env.removeMany(collection as Parameters<Env['removeMany']>[0], files)) selection.removed();
    } finally {
      setDeletingMany(false);
    }
  }
  const listRow = (item: Item) => {
    const i = shown.indexOf(item);
    const path = item.file?.path;
    return (
      <ListItem
        key={item.href}
        {...(path ? selection.row(path) : {})}
        href={item.href}
        leading={ring(item)}
        {...(!scores && item.versions ? pictureOf(item) : {})}
        headline={item.title}
        supporting={
          item.versions
            ? versionLine(item, markdown && wide)
            : under(item, {
                address: markdown && wide,
                text: pages ? savedTime(item) : collection.id === 'blog' ? shortDate(item.detail) : item.detail,
              })
        }
        truncate
        trailingSupporting={item.count}
        trailingIcon={!orderable && !item.versions ? 'keyboard_arrow_right' : undefined}
        actions={
          !selecting &&
          (orderable ? (
            <span className="mo-editor-library-row-actions">
              <Tooltip text={t.common.moveUpItem(item.title)}>
                <IconButton
                  icon="arrow_upward"
                  label={t.common.moveUpItem(item.title)}
                  busy={moving?.from === i && moving.to === i - 1}
                  disabled={i === 0 || busy}
                  onClick={() => move(i, i - 1)}
                />
              </Tooltip>
              <Tooltip text={t.common.moveDownItem(item.title)}>
                <IconButton
                  icon="arrow_downward"
                  label={t.common.moveDownItem(item.title)}
                  busy={moving?.from === i && moving.to === i + 1}
                  disabled={i === shown.length - 1 || busy}
                  onClick={() => move(i, i + 1)}
                />
              </Tooltip>
            </span>
          ) : (
            item.hidden && <span className="mo-editor-library-row-actions mo-editor-library-row-eye">{hiddenIcon(item)}</span>
          ))
        }
      />
    );
  };
  const privacyScreen = partScreens.find((s) => s.id === 'privacy');
  return (
    <Screen
      title={selecting ? t.library.selectedCount(live.length) : collection.label}
      wide
      status={own?.status}
      pageActions={own?.pageActions}
      back={
        collection.id === config.lists.cookies && privacyScreen
          ? { href: `#${privacyScreen.id}`, label: privacyScreen.label }
          : own || lists.includes(collection.id)
            ? { href: '#lists', label: t.common.parts.lists }
            : header.includes(collection.id)
              ? { href: '#global/header', label: t.common.parts.header }
              : { href: '#', label: siteName }
      }
      tabs={
        appTabs.length > 0
          ? {
              kind: 'secondary',
              label: collection.label,
              value: appTab?.app.id ?? '',
              options: [{ value: '', label: collection.label }, ...appTabs.map((a) => ({ value: a.app.id, label: siteText(a.tab.label) }))],
              onChange: (v) => (location.hash = v ? `list/${collection.id}/${v}` : `list/${collection.id}`),
            }
          : undefined
      }
      selection={
        selecting ? (
          <SelectionBar
            count={live.length}
            total={selection.total}
            onSelectAll={(all) => (all ? selection.selectAll() : selection.unselectAll())}
            onClose={selection.clear}
          >
            <Tooltip text={t.library.deleteSelected(live.length)}>
              <IconButton
                icon="delete"
                label={t.library.deleteSelected(live.length)}
                disabled={!live.length || deletingMany}
                busy={deletingMany}
                onClick={deleteChosen}
              />
            </Tooltip>
          </SelectionBar>
        ) : undefined
      }
      actions={
        <>
          {restorable(collection) && (
            <Tooltip text={t.history.deletedOf(collection.label)}>
              <IconButton
                icon="history"
                label={t.history.deletedOf(collection.label)}
                onClick={() => (location.hash = `deleted/${collection.id}`)}
              />
            </Tooltip>
          )}
        </>
      }
    >
      {appTab && (
        <div data-app-page={appTab.app.id}>
          <appTab.tab.page api={(path, init) => env.appApi(appTab.app.id, path, init)} />
        </div>
      )}
      {!appTab && (items.length > 8 || sorts.length > 0 || filters.length > 0) && (
        <SearchRow
          value={query}
          onChange={setQuery}
          label={t.common.searchIn(collection.label)}
          sort={
            sorts.length > 0 && (
              <Choice
                title={t.library.sort}
                icon={materialIcon('swap_vert')}
                value={sort}
                disabled={!!tree}
                options={sorts.map((s) => ({ value: s, label: sortLabel(collection, s) }))}
                onChange={pickSort}
              />
            )
          }
          filter={filters.length > 0 && <Filters title={t.library.filter} selected={chips.length > 0} groups={filters} />}
          seo={
            rated && (
              <Tooltip text={seo ? t.library.hideSeo : t.library.showSeo}>
                <IconButton
                  icon={<MaterialIcon name="google-logo" />}
                  label={seo ? t.library.hideSeo : t.library.showSeo}
                  aria-pressed={seo}
                  selected={seo}
                  onClick={() => pickSeo(!seo)}
                />
              </Tooltip>
            )
          }
          view={
            pages && (
              <Tooltip text={view === 'menu' ? t.library.showAsList : t.library.showAsMenu}>
                <IconButton
                  icon={view === 'menu' ? 'format_list_bulleted' : 'list'}
                  label={view === 'menu' ? t.library.showAsList : t.library.showAsMenu}
                  aria-pressed={view === 'menu'}
                  onClick={() => pickView(view === 'menu' ? 'list' : 'menu')}
                />
              </Tooltip>
            )
          }
          className="mo-editor-library-toolbar"
        />
      )}
      {!appTab && chips.length > 0 && (
        <ChipSet label={t.library.filter}>
          {chips.map((c) => (
            <Chip kind="input" key={c.key} removeLabel={t.library.removeFilter(c.label)} onRemove={c.clear} label={c.label} />
          ))}
        </ChipSet>
      )}
      {!appTab && tree && (
        <>
          <Group title={t.library.menu}>
            <TreeRows branches={tree.menu} depth={0} open={openBranches} toggle={toggleBranch} ring={scores ? ring : undefined} />
          </Group>
          {tree.rest.length > 0 && (
            <Group title={t.library.notInMenu}>
              <TreeRows
                branches={tree.rest.map((item) => ({ key: item.href, item, children: [] }))}
                depth={0}
                open={openBranches}
                toggle={toggleBranch}
                ring={scores ? ring : undefined}
              />
            </Group>
          )}
        </>
      )}
      {!appTab && !tree && fresh.length > 0 && collection.kind === 'folder' && (
        <Group title={collection.fresh!.heading}>{fresh.map(listRow)}</Group>
      )}
      {appTab || tree ? null : shown.length ? (
        groups.map((g) => (
          <Group
            key={g.key || 'all'}
            title={g.key ? (sort === 'type' || sort === 'az' || sort === 'za' ? g.key : dateName(g.key)) : undefined}
          >
            {g.items.map(listRow)}
          </Group>
        ))
      ) : (
        <p className="mo-editor-library-empty">{t.common.noMatch}</p>
      )}
      <ListFab collection={collection} kinds={kinds} />
      {own?.after}
    </Screen>
  );
}

function pictureOf(item: Item): Record<string, unknown> {
  if (!item.file) return {};
  const src = item.image ? safeImageSrc(item.image) : '';
  if (src) return { leadingImage: { src } };
  return {
    leadingMedia: (
      <span aria-hidden="true">
        <SiteAvatar className="mo-avatar-placeholder">{initials(item.title)}</SiteAvatar>
      </span>
    ),
  };
}

function versionLine(item: Item, address?: boolean) {
  if (!item.versions) return under(item, { address, text: '' });
  const { text, title } = item.versions;
  return under(item, {
    address,
    text: (
      <span className="mo-editor-library-under-status" title={title}>
        {text}
      </span>
    ),
    plain: true,
  });
}

const hiddenIcon = (item: Item) =>
  item.hidden ? (
    <span role="img" aria-label={t.library.status.unlisted} title={t.library.status.unlisted} className="mo-editor-library-hidden">
      <MaterialIcon name="visibility_off" />
    </span>
  ) : undefined;

function under(item: Item, { address, text, plain }: { address?: boolean; text?: ReactNode; plain?: boolean }) {
  const status = item.status && !plain ? item.status : null;
  const line = text === false || text === '' || text == null ? null : text;
  if (!address && !status && !line) return undefined;
  const parts: ReactNode[] = [
    address && item.path,
    status && <span className="mo-editor-library-under-status">{status}</span>,
    line,
  ].filter((part): part is ReactNode => !!part);
  return parts.map((part, i) => (
    <Fragment key={i}>
      {i > 0 && ' · '}
      {part}
    </Fragment>
  ));
}

const savedTime = (item: Item) => (item.file && saved.has(item.file.path) ? capital(when(saved.get(item.file.path)!.date)) : '');

function TreeRows({
  branches,
  depth,
  open,
  toggle,
  ring,
}: {
  branches: Branch[];
  depth: number;
  open: Set<string>;
  toggle: (href: string) => void;
  ring?: (item: Item) => ReactNode;
}) {
  const wide = useAtLeast('expanded');
  return (
    <>
      {branches.map(({ key, item, children }) => {
        const shown = open.has(key);
        return (
          <Fragment key={key}>
            <ListItem
              href={item.href || undefined}
              disabled={!item.href}
              style={
                depth ? { paddingInlineStart: `calc(var(--mo-comp-list-list-item-leading-space, 0px) + ${depth * 1.25}rem)` } : undefined
              }
              leading={ring?.(item)}
              {...(!ring && item.versions ? pictureOf(item) : {})}
              headline={item.title}
              supporting={item.href ? versionLine(item, wide) : t.library.pageGone}
              truncate
              actions={
                item.href && (
                  <span className="mo-editor-library-row-trail">
                    {hiddenIcon(item)}
                    <span className="mo-editor-library-row-unfold">
                      {children.length > 0 && (
                        <Tooltip text={shown ? t.library.hideSubpagesOf(item.title) : t.library.showSubpagesOf(item.title)}>
                          <IconButton
                            kind="tonal"
                            icon={shown ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}
                            aria-expanded={shown}
                            label={shown ? t.library.hideSubpagesOf(item.title) : t.library.showSubpagesOf(item.title)}
                            onClick={() => toggle(key)}
                          />
                        </Tooltip>
                      )}
                    </span>
                  </span>
                )
              }
            />
            {shown && <TreeRows branches={children} depth={depth + 1} open={open} toggle={toggle} ring={ring} />}
          </Fragment>
        );
      })}
    </>
  );
}
