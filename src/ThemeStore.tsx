import { useEffect, useState } from 'react';
import Screen from './editor/shell/Screen';
import { busyFor } from './editor/data/save/busyAction.mjs';
import { EmptyNote, Group, SupportingText, segmentedListClass } from './ui';
import { ScreenshotCarousel } from './editor/components/ScreenshotCarousel';
import Button from '@theme/ui/Button';
import { ringScoreOf, statementOf } from './editor/data/store/themeAccessibility.mjs';
import ScoreRing from './editor/components/ScoreRing';
import { ConflictError, type RepoFile } from './editor/data/save/github';
import type { Env } from './editor/shell/App';
import { ask } from './ask';
import { config } from '@site/editor';
import { iconPacks, packOfTheme } from './editor/data/store/iconPacks';
import { theme, themes, type ThemeInfo } from './editor/data/store/themes';
import {
  changedFiles,
  newer,
  notesSince,
  STANDARD_THEME,
  STORE_THEMES,
  themeChanges,
  themeFolder,
  type ShownTheme,
  type StoreRecord,
} from './store';
import { askUpdate, DeveloperRow } from './AppList';
import { StoreLicenseRows } from './Licenses';
import { siteT, t } from './i18n';
import { kindAndName } from './editor/data/save/deploy';
import { safeImageSrc } from '../lib/safe-url.mjs';
import { ListItem } from '@theme/ui/List';

export const themeHref = (id: string) => `#appearance/themes/${id}`;

export function useThemeCatalog(env: Env): ShownTheme[] | null | 'failed' {
  const [catalog, setCatalog] = useState<ShownTheme[] | null | 'failed'>(null);
  useEffect(() => {
    let on = true;
    env.store.themes().then(
      (found) => on && setCatalog(found),
      () => on && setCatalog('failed'),
    );
    return () => {
      on = false;
    };
  }, []);
  return catalog;
}

const changed = new Map<string, string>();

export const themeInstalled = (id: string) => (changed.has(id) ? changed.get(id) !== 'uninstalled' : themes.some((x) => x.id === id));

export const themePending = (id: string) => changed.get(id) === 'installed' && !themes.some((x) => x.id === id);

const versionOf = (x: ThemeInfo) => (changed.has(x.id) && changed.get(x.id) !== 'installed' ? changed.get(x.id)! : x.version);

export const themeUpdateOf = (x: ThemeInfo, catalog: ShownTheme[] | null | 'failed') => {
  const found = x.store && Array.isArray(catalog) ? catalog.find((c) => c.id === x.id) : undefined;
  return found && newer(found.version, versionOf(x)) ? found : undefined;
};

export function chosenTheme(files: RepoFile[]): string {
  try {
    return String(JSON.parse(files.find((f) => f.path === config.theme)?.text ?? '{}').theme ?? theme.id);
  } catch {
    return theme.id;
  }
}

export function chosenPack(files: RepoFile[]): string {
  let pack: unknown;
  try {
    pack = JSON.parse(files.find((f) => f.path === config.icons)?.text ?? '{}').pack;
  } catch {}
  return typeof pack === 'string' && pack ? pack : packOfTheme(chosenTheme(files));
}

const packFolderInTheme = (id: string) => `icon-packs/${id.split('/')[1]}`;

const themeOfPack = (files: RepoFile[]) => iconPacks.find((x) => x.id === chosenPack(files))?.theme;

const canUninstall = (id: string, files: RepoFile[]) =>
  id !== STANDARD_THEME && id !== theme.id && id !== chosenTheme(files) && id !== themeOfPack(files);

type ThemeAction = 'install' | 'update' | 'uninstall';

function useThemeActions(env: Env) {
  const [running, setRunning] = useState<{ id: string; action: ThemeAction; asking: boolean } | null>(null);
  const saving = !!running;
  const recordOf = (x: ShownTheme): StoreRecord => ({ version: x.version, ref: x.version, files: x.files });

  async function change(
    id: string,
    action: ThemeAction,
    text: { busy: string; done: string; commit: string; change: string },
    next: () => Promise<Parameters<typeof themeChanges>[2]>,
    go: (current: RepoFile[]) => Promise<boolean> = async () => true,
  ): Promise<boolean> {
    setRunning({ id, action, asking: false });
    env.notify({ text: text.busy });
    try {
      const [current, wanted] = await Promise.all([env.folder(themeFolder(id)), next()]);
      if (!(await go(current))) {
        env.notify(null);
        return false;
      }
      setRunning({ id, action, asking: false });
      env.notify({ text: text.busy });
      await env.commit(text.commit, themeChanges(id, current, wanted), text.change);
      env.notify({ text: text.done, kind: 'saved' });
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
    busy: (id: string, action: ThemeAction) => busyFor(running, id, action),
    async install(x: ShownTheme) {
      const done = await change(
        x.id,
        'install',
        {
          busy: t.apps.installing,
          done: t.library.themeInstalled(x.name),
          commit: siteT.library.themeCommits.install(x.name),
          change: t.app.changes.installed(kindAndName(t.app.changes.theme, x.name)),
        },
        async () => ({ files: await env.store.files(x), record: recordOf(x) }),
      );
      if (done) changed.set(x.id, 'installed');
      return done;
    },
    async update(x: ShownTheme, record: StoreRecord) {
      const done = await change(
        x.id,
        'update',
        {
          busy: t.apps.updating,
          done: t.library.themeUpdated(x.name, x.version),
          commit: siteT.library.themeCommits.update(x.name, x.version),
          change: t.app.changes.updated(kindAndName(t.app.changes.theme, x.name), x.version),
        },
        async () => ({ files: await env.store.files(x), record: recordOf(x) }),
        async (current) => {
          env.notify(null);
          const pack = iconPacks.find((p) => p.id === chosenPack(env.files));
          if (pack?.theme === x.id && !x.files.some((f) => f.path === `${packFolderInTheme(pack.id)}/pack.json`)) {
            env.notify({ text: t.library.themeDropsIconPack(x.name, pack.name), error: true });
            return false;
          }
          setRunning({ id: x.id, action: 'update', asking: true });
          return askUpdate(
            x.name,
            record.version,
            x.version,
            notesSince(x.releaseNotes, record.version, x.version),
            changedFiles(x.id, record, current, themeFolder(x.id)),
          );
        },
      );
      if (done) changed.set(x.id, x.version);
      return done;
    },
    async uninstall(id: string, name: string) {
      if (!(await ask(t.library.askUninstallTheme(name), t.apps.uninstall))) return false;
      const done = await change(
        id,
        'uninstall',
        {
          busy: t.apps.uninstalling,
          done: t.library.themeUninstalled(name),
          commit: siteT.library.themeCommits.uninstall(name),
          change: t.app.changes.uninstalled(kindAndName(t.app.changes.theme, name)),
        },
        async () => null,
      );
      if (done) changed.set(id, 'uninstalled');
      return done;
    },
  };
}

export function allThemes(catalog: ShownTheme[] | null | 'failed') {
  const store = Array.isArray(catalog) ? catalog : [];
  return [
    ...store.map((x) => ({
      id: x.id,
      name: x.name,
      author: x.author,
      version: x.version,
      icon: x.icon,
      score: ringScoreOf(x),
      words: x.words,
    })),
    ...themes
      .filter((x) => !store.some((s) => s.id === x.id))
      .map((x) => ({
        id: x.id,
        name: x.name,
        author: x.author,
        version: x.version,
        icon: x.icon,
        score: (() => {
          const a = statementOf(x.accessibility);
          return a.state === 'measured' ? a.score : undefined;
        })(),
        words: [x.name, x.author, ...Object.values(x.description ?? {}), ...Object.values(x.highlights ?? {}).flat()]
          .join(' ')
          .toLowerCase(),
      })),
  ];
}

export function ThemeRow({ of }: { of: ReturnType<typeof allThemes>[number] }) {
  const icon = safeImageSrc(of.icon);
  return (
    <ListItem
      href={themeHref(of.id)}
      leadingImage={icon ? { src: icon, alt: '' } : undefined}
      headline={of.name}
      supporting={t.library.themeByline(of.version, of.author)}
      truncate
      trailing={of.score === undefined ? undefined : <ScoreRing score={of.score} label={t.library.themeA11yScoreLabel(of.score)} />}
      trailingSupporting={themeInstalled(of.id) && (themePending(of.id) ? t.apps.pending : t.apps.installed)}
      trailingIcon="keyboard_arrow_right"
    />
  );
}

export function StoreThemePage({ id, env }: { id: string; env: Env }) {
  const catalog = useThemeCatalog(env);
  const actions = useThemeActions(env);
  const [, redraw] = useState(0);
  const of = Array.isArray(catalog) ? catalog.find((x) => x.id === id) : undefined;
  const pending = themePending(id);
  const [images, setImages] = useState<{ key: string; src: string }[]>([]);
  useEffect(() => {
    if (!of?.screenshots?.length) return;
    let on = true;
    let made: string[] = [];
    env.store.themeScreenshots(of).then((found) => {
      made = found.map((x) => x.src);
      if (on) setImages(found);
      else made.forEach((src) => URL.revokeObjectURL(src));
    });
    return () => {
      on = false;
      made.forEach((src) => URL.revokeObjectURL(src));
    };
  }, [of?.id, of?.version]);
  const shotName = (key: string) => t.library.themeShots[key] ?? of?.name ?? '';

  return (
    <Screen title={of?.name ?? t.common.parts.themes} wide back={{ href: `#${STORE_THEMES}`, label: t.common.parts.themeStore }}>
      {of ? (
        <>
          <ul className={`${segmentedListClass} mo-editor-list-head`}>
            <ListItem
              leadingImage={{ src: of.icon }}
              headline={of.name}
              supporting={[t.library.themeByline(of.version, of.author), pending ? t.apps.pending : t.apps.notInstalled].join(' · ')}
              lines={3}
            />
          </ul>
          {!pending && (
            <div className="mo-editor-settings-section">
              <Button
                disabled={actions.saving}
                busy={actions.busy(of.id, 'install')}
                onClick={async () => (await actions.install(of)) && redraw((n) => n + 1)}
              >
                {t.apps.install}
              </Button>
            </div>
          )}
          {images.length > 0 && (
            <section className="mo-editor-settings-section">
              <h2 className="mo-typescale-label-large mo-editor-group-title">{t.library.themeLooks}</h2>
              <ScreenshotCarousel label={t.library.themeLooks} images={images.map((x) => ({ src: x.src, label: shotName(x.key) }))} />
            </section>
          )}
          {of.description && (
            <section className="mo-editor-settings-section">
              <h2 className="mo-typescale-label-large mo-editor-group-title">{t.library.themeAbout}</h2>
              <p className="mo-editor-settings-inset">{of.description}</p>
            </section>
          )}
          {of.highlights.length > 0 && (
            <Group title={t.library.themeHighlights}>
              {of.highlights.map((h) => (
                <ListItem key={h} leadingIcon="check" headline={h} />
              ))}
            </Group>
          )}
          {!!of.iconPacks?.length && (
            <Group title={t.common.parts.iconPacks}>
              {of.iconPacks.map((p) => (
                <ListItem
                  key={p.id}
                  leadingIcon="sentiment_satisfied"
                  headline={p.name}
                  supporting={t.library.iconPackByline(p.author, p.license)}
                  truncate
                />
              ))}
            </Group>
          )}
          <StoreLicenseRows licenses={of.licenses} name={of.name} author={of.author} version={of.version} />
          <DeveloperRow name={of.author} />
          {pending && (
            <div>
              <Button
                kind="outlined"
                disabled={actions.saving}
                busy={actions.busy(of.id, 'uninstall')}
                onClick={async () => (await actions.uninstall(of.id, of.name)) && redraw((n) => n + 1)}
              >
                {t.apps.uninstall}
              </Button>
              <SupportingText className="mo-editor-hint-space">{t.library.themePendingHint}</SupportingText>
            </div>
          )}
        </>
      ) : catalog === null ? (
        <EmptyNote busy>{t.apps.loadingStore}</EmptyNote>
      ) : (
        <EmptyNote>{catalog === 'failed' ? t.apps.storeFailed : t.library.themeNotInStore}</EmptyNote>
      )}
    </Screen>
  );
}

export function ThemeStoreButtons({ of, env, files, top }: { of: ThemeInfo; env: Env; files: RepoFile[]; top?: boolean }) {
  const catalog = useThemeCatalog(env);
  const actions = useThemeActions(env);
  const [, redraw] = useState(0);
  if (!of.store) return null;
  const update = themeUpdateOf(of, catalog);
  if (top)
    return update ? (
      <div className="mo-editor-settings-section">
        <Button disabled={actions.saving} busy={actions.busy(of.id, 'update')} onClick={() => actions.update(update, of.store!)}>
          {t.apps.update(update.version)}
        </Button>
      </div>
    ) : null;
  const free = canUninstall(of.id, files) && themeInstalled(of.id);
  return (
    <div>
      <Button
        kind="outlined"
        disabled={actions.saving || !free}
        busy={actions.busy(of.id, 'uninstall')}
        onClick={async () => (await actions.uninstall(of.id, of.name)) && redraw((n) => n + 1)}
      >
        {t.apps.uninstall}
      </Button>
      <SupportingText className="mo-editor-hint-space">
        {!themeInstalled(of.id)
          ? t.library.themeUninstalled(of.name)
          : free
            ? t.library.themeUninstallHint
            : of.id === themeOfPack(files) && of.id !== theme.id && of.id !== chosenTheme(files)
              ? t.library.themeIconPackStuck
              : t.library.themeStuck}
      </SupportingText>
    </div>
  );
}
