import { useEffect, useMemo, useRef, useState } from 'react';
import { ConflictError, type RepoFile } from './editor/data/save/github';
import FormFrame, { useFormPages } from './editor/shell/FormFrame';
import { ColorField } from './editor/components/color-picker/ColorField';
import { ColorSwatches, EmptyNote, Group, Label, Notice, SupportingText, ProblemNote } from './ui';
import { ColorTiles } from './editor/components/color-picker/ColorTiles';
import { ColorWheel } from './editor/components/color-picker/ColorWheel';
import { ColorsPreview } from './editor/components/color-picker/ColorsPreview';
import { FormColumns } from './editor/components/FormColumns';
import { FormField } from './editor/components/FormField';
import Chip from '@theme/ui/Chip';
import ChipSet from '@theme/ui/ChipSet';
import ButtonGroup from '@theme/ui/ButtonGroup';
import Button from '@theme/ui/Button';
import type { Env } from './editor/shell/App';
import { savedText } from './editor/data/save/deploy';
import { colorProblems, lowContrast, MODES, withMaterialNames, type Colors as ColorsData, type Mode } from '../lib/colors';
import {
  completeColors,
  CONTRASTS,
  lowOnPage,
  toneOf,
  wheelColorAt,
  dynamicColors,
  dynamicProblems,
  BASE_COLORS,
  CUSTOM,
  VARIANTS,
  canSetBaseColor,
  withBaseColor,
  wheelColor,
  wheelColors,
  wheelDots,
  type Contrast,
  type Dynamic,
} from '../lib/dynamic-colors';
import { colorRoles, config, defaultColors } from '@site/editor';
import { colorsInImage, pickImage, shownAt } from './images';
import { holdTheme, shownMode } from './theme';
import { locale, siteT, t } from './i18n';
import { colorFields, colorPairs, apps as siteApps } from './editor/data/settings/site';
import { activeApps, appSettings, type SiteApp } from './apps';
import { settingsRoute } from './AppList';
import { splitPicture } from '../lib/crop.mjs';
import { ColorTokens } from './Tokens';
import { safeImageSrc } from '../lib/safe-url.mjs';
import { ListItem } from '@theme/ui/List';

const names = colorFields.map((f) => f.name);
export function colorsOf(files: RepoFile[]): ColorsData & { unreadable?: boolean } {
  const file = files.find((f) => f.path === config.colors);
  try {
    const colors = completeColors(withMaterialNames(JSON.parse(file?.text ?? '')), colorRoles);
    if (!colorProblems(colors, names).length && (colors.dynamic === undefined || !dynamicProblems(colors.dynamic).length)) return colors;
  } catch {}
  return { ...defaultColors, unreadable: true };
}

const fileOf = (colors: ColorsData) => {
  const sets = Object.fromEntries(MODES.map((m) => [m, Object.fromEntries(names.map((n) => [n, colors[m][n]]))]));
  const d = colors.dynamic;
  const custom = d?.harmony === CUSTOM;
  const dynamic = d && {
    source: d.source,
    ...(d.harmony ? { harmony: d.harmony } : { variant: d.variant }),
    ...(custom && { secondary: d.secondary, tertiary: d.tertiary }),
    contrast: d.contrast,
    ...(!custom && d.sourceLocked && { sourceLocked: true }),
    ...(custom && d.kept?.length && { kept: d.kept }),
  };
  return `${JSON.stringify({ ...sets, ...(dynamic && { dynamic }) }, null, 2)}\n`;
};

const madeFrom = (dynamic: Dynamic): Pick<ColorsData, 'light' | 'dark' | 'dynamic'> => ({ ...dynamicColors(dynamic, colorRoles), dynamic });

const wheel = wheelColors();

const ratio = (n: number) => n.toLocaleString(locale, { maximumFractionDigits: 1 });

const CHANGE = t.app.changes.edited(t.app.changes.colors);

type Tab = Mode | 'generator';

export const FALLBACK_ROUTE = 'style/color/fallback-colors';

const colorApps = (files: RepoFile[]) => {
  const installed = activeApps(files);
  return siteApps.filter((a) => installed.includes(a.id) && a.needs.changes?.includes('page-colors'));
};

export default function Colors({ env, files, fallback }: { env: Env; files: RepoFile[]; fallback?: boolean }) {
  const notify = env.notify;
  const loaded = useMemo(() => colorsOf(files), [files]);
  const [colors, setColors] = useState<ColorsData>(loaded);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<Tab>(fallback ? shownMode : 'generator');
  const [mode, setMode] = useState<Mode>(shownMode);
  useEffect(() => holdTheme(mode), [mode]);
  const show = (tab: Tab) => {
    setTab(tab);
    if (tab !== 'generator') setMode(tab);
  };
  const changing = useMemo(() => colorApps(files), [files]);
  useEffect(() => () => holdTheme(null), []);
  useFormPages(changing.length ? ['style/color', FALLBACK_ROUTE] : []);
  const ownShown = fallback || !changing.length;
  const appNames = new Intl.ListFormat(locale).format(changing.map((a) => a.label));
  const file = files.find((f) => f.path === config.colors);
  const text = fileOf(colors);
  const dirty = text !== file?.text && (!!loaded.unreadable || text !== fileOf(loaded));
  const low = Object.fromEntries(MODES.map((m) => [m, lowContrast(colors[m], colorPairs, colors.dynamic?.kept)])) as Record<
    Mode,
    ReturnType<typeof lowContrast>
  >;
  const isDefault = text === fileOf(defaultColors);
  const swatches = [...new Set([colors, defaultColors].flatMap((c) => MODES.flatMap((m) => names.map((n) => c[m][n].toLowerCase()))))];
  const dynamic = colors.dynamic;
  const d = t.colors.dynamic;

  const set = (mode: Mode, name: string, value: string) => {
    if (dynamic) notify({ text: d.turnedOff });
    setColors(({ dynamic: _, ...c }) => ({ ...c, [mode]: { ...c[mode], [name]: value } }));
  };
  const older = !!colors.dynamic && colors.dynamic.harmony !== undefined && colors.dynamic.harmony !== CUSTOM;
  const choiceOf = (c: ColorsData): Dynamic => {
    const dyn = c.dynamic;
    if (!dyn) return { source: c.light.primary, variant: VARIANTS[0], contrast: 'standard' };
    if (dyn.harmony !== undefined && dyn.harmony !== CUSTOM) return { source: dyn.source, variant: VARIANTS[0], contrast: dyn.contrast };
    return dyn;
  };
  const choice = choiceOf(colors);
  const update = (change: (d: Dynamic) => Dynamic) =>
    setColors((c) => {
      const { kept: _, ...next } = change(choiceOf(c));
      return { ...c, ...madeFrom(next) };
    });
  const setDynamic = (change: Partial<Dynamic>) => update((d) => ({ ...d, ...change }));

  const [held, setHeld] = useState<Pick<Dynamic, 'secondary' | 'tertiary'>>({});
  const custom = choice.harmony === CUSTOM;
  const toCustom = () => {
    if (custom) return;
    const [, second, third] = wheelDots(choice);
    update(({ variant: _, ...c }) => ({
      ...c,
      harmony: CUSTOM,
      secondary: held.secondary ?? second.color,
      tertiary: held.tertiary ?? third.color,
    }));
  };
  const toVariant = (variant: (typeof VARIANTS)[number]) => {
    if (!custom) return setDynamic({ variant });
    setHeld({ secondary: choice.secondary, tertiary: choice.tertiary });
    update(({ secondary: _, tertiary: __, harmony: ___, ...c }) => ({ ...c, variant }));
  };

  const tones = useRef<number[]>([]);

  async function fromImage() {
    const file = await pickImage();
    if (!file) return;
    try {
      const found = await colorsInImage(file);
      if (!found.length) return notify({ text: d.noColorInImage, error: true });
      setDynamic({ source: found[0] });
      notify({ text: d.fromImageDone });
    } catch {
      notify({ text: t.app.imageNotOpened, error: true });
    }
  }

  async function save() {
    const hard = MODES.find((m) => low[m].length);
    if (hard) {
      show(hard);
      if (!ownShown) location.hash = `#${FALLBACK_ROUTE}`;
      return notify({ text: t.colors.cannotSave, error: true });
    }
    const path = config.colors;
    const changes = [{ path, content: text, oid: file?.oid || null }];
    setSaving(true);
    notify({ text: t.common.saving });
    try {
      const oids = await env.commit(siteT.colors.commit, changes, CHANGE);
      env.onSaved({ path, oid: oids[path], text });
      notify({ text: savedText(CHANGE), kind: 'saved' });
      return true;
    } catch (e) {
      notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <FormFrame
      title={changing.length && fallback ? t.colors.pages.fallback : t.common.parts.styleColor}
      back={changing.length && fallback ? { href: '#style/color', label: t.common.parts.styleColor, guard: (go) => go() } : undefined}
      dirty={dirty}
      saving={saving}
      onSave={save}
      panel
      tabs={{
        kind: 'secondary',
        label: t.colors.modes,
        value: tab,
        options: [
          { value: 'generator', label: d.tab },
          { value: 'light', label: t.colors.light },
          { value: 'dark', label: t.colors.dark },
        ],
        onChange: show,
      }}
    >
      {tab === 'generator' ? (
        generator()
      ) : ownShown ? (
        modeColors()
      ) : (
        <>
          <Notice
            title={t.colors.pages.title}
            action={
              <Button kind="outlined" href={`#${FALLBACK_ROUTE}`}>
                {t.colors.pages.showFallback}
              </Button>
            }
          >
            {t.colors.pages.byApps(appNames)}
          </Notice>
          <PageColors env={env} files={files} apps={changing} mode={mode} />
        </>
      )}
      <ColorTokens />
    </FormFrame>
  );

  function preview(mode: Mode) {
    return (
      <section className="mo-editor-flow-4">
        <ColorsPreview colors={colors[mode]} title={t.colors.preview.title(t.colors[mode])} />
        {low[mode].length > 0 && (
          <ProblemNote alert>
            <ul className="mo-editor-flow-1">
              {low[mode].map((pair) => (
                <li key={`${pair.text}-${pair.on}`}>{t.colors.tooLow(pair.what, ratio(pair.ratio), ratio(pair.min))}</li>
              ))}
            </ul>
          </ProblemNote>
        )}
      </section>
    );
  }

  function generator() {
    const dots = wheelDots(choice);
    const baseNames = [custom ? d.primary : d.source, t.colors.preview.secondary, t.colors.preview.tertiary];
    const lowSecond = custom && dynamic ? (['secondary', 'tertiary'] as const).filter((which) => lowOnPage(dynamic, which)) : [];
    return (
      <>
        {loaded.unreadable && file && <ProblemNote>{t.colors.unreadable}</ProblemNote>}
        <FormColumns
          cards={false}
          sticky
          main={
            <section className="mo-editor-flow-5">
              <FormField label={d.base} hint={custom ? d.customHint : undefined}>
                <div className="mo-editor-flow-3">
                  <ColorTiles
                    label={d.base}
                    colors={BASE_COLORS.map((which, i) => ({
                      color: (custom && [choice.source, choice.secondary, choice.tertiary][i]) || dots[i].color,
                      name: baseNames[i],
                      disabled: !canSetBaseColor(choice, which),
                      onChange: (color) => update((c) => withBaseColor(c, which, color)),
                    }))}
                  />
                  <Button kind="outlined" icon="image" onClick={fromImage}>
                    {d.fromImage}
                  </Button>
                </div>
              </FormField>
              {older && <Notice title={d.olderTitle}>{d.older}</Notice>}
              {lowSecond.length > 0 && (
                <div className="mo-editor-flow-4">
                  {lowSecond.map((which) => (
                    <SupportingText key={which}>{d.lowOnPage(t.colors.preview[which])}</SupportingText>
                  ))}
                </div>
              )}
              <FormField label={custom ? d.custom : d.scheme} hint={custom ? d.wheelHintCustom : d.schemeHint}>
                <div className="mo-editor-flow-4">
                  <ChipSet label={d.scheme}>
                    {VARIANTS.map((v) => (
                      <Chip
                        kind="filter"
                        key={v}
                        selected={!custom && choice.variant === v}
                        onClick={() => toVariant(v)}
                        label={d.variants[v]}
                      />
                    ))}
                    <Chip kind="filter" selected={custom} onClick={toCustom} label={d.custom} />
                  </ChipSet>
                  <ColorWheel
                    edge={wheel.edge}
                    middle={wheel.middle}
                    dots={
                      custom
                        ? dots.map((dot, i) => ({ ...dot, label: d.wheelDot(baseNames[i]) }))
                        : dots.slice(0, 1).map((dot) => ({ ...dot, label: d.wheelDot(baseNames[0]) }))
                    }
                    label={d.wheel}
                    valueText={choice.source}
                    onMove={(x, y) => update((c) => ({ ...c, source: wheelColor(x, y) }))}
                    {...(custom && {
                      onMoveStart: (i: number) => {
                        tones.current[i] = toneOf(dots[i].color);
                      },
                      onMoveDot: (i: number, x: number, y: number) =>
                        update((c) => withBaseColor(c, BASE_COLORS[i], wheelColorAt(x, y, tones.current[i] ?? toneOf(dots[i].color)))),
                    })}
                  />
                </div>
              </FormField>
              {config.storage?.content === 'github' && (
                <FormField label={d.contrast} hint={d.contrastHint}>
                  <ButtonGroup
                    kind="connected"
                    label={d.contrast}
                    selection="required"
                    value={[choice.contrast]}
                    onChange={([contrast]) => contrast && setDynamic({ contrast: contrast as Contrast })}
                  >
                    {(Object.keys(CONTRASTS) as Contrast[]).map((c) => (
                      <Button key={c} kind="filled" value={c}>
                        {d.contrasts[c]}
                      </Button>
                    ))}
                  </ButtonGroup>
                </FormField>
              )}
            </section>
          }
          side={
            <div className="mo-editor-flow-6">
              {MODES.map((m) => (
                <div key={m}>{preview(m)}</div>
              ))}
            </div>
          }
        />
      </>
    );
  }

  function modeColors() {
    return (
      <>
        <SupportingText medium>{changing.length ? t.colors.pages.fallbackIntro(appNames) : t.colors.intro}</SupportingText>
        {loaded.unreadable && file && <ProblemNote>{t.colors.unreadable}</ProblemNote>}
        <FormColumns
          cards={false}
          sticky
          first={preview(mode)}
          main={
            <>
              <div className="mo-editor-colors-columns">
                {colorFields.map((field) => {
                  const id = `color-${mode}-${field.name}`;
                  return (
                    <div key={field.name}>
                      <Label htmlFor={id} hint={field.hint}>
                        {field.label}
                      </Label>
                      <ColorField
                        id={id}
                        label={field.label}
                        value={colors[mode][field.name]}
                        swatches={swatches}
                        onChange={(v) => set(mode, field.name, v)}
                      />
                    </div>
                  );
                })}
              </div>
              <section className="mo-editor-flow-2">
                <Button kind="outlined" disabled={isDefault || saving} onClick={() => setColors(defaultColors)}>
                  {t.colors.standard}
                </Button>
                <SupportingText>{t.colors.standardHint}</SupportingText>
                <SupportingText>{t.colors.icons}</SupportingText>
              </section>
            </>
          }
        />
      </>
    );
  }
}

type BuiltPage = { path: string; light: Record<string, string>; dark: Record<string, string>; app?: string; image?: string };

const SHOWN = ['primary', 'surface-container-high', 'surface', 'on-surface'];

function PageColors({ env, files, apps, mode }: { env: Env; files: RepoFile[]; apps: SiteApp[]; mode: Mode }) {
  const p = t.colors.pages;
  const [pages, setPages] = useState<BuiltPage[] | null>();
  useEffect(() => {
    let current = true;
    fetch('/editor/page-colors.json', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => (Array.isArray(json?.pages) ? (json.pages as BuiltPage[]) : null))
      .catch(() => null)
      .then((found) => current && setPages(found));
    return () => {
      current = false;
    };
  }, []);
  const settings = useMemo(() => appSettings(files, apps), [files, apps]);
  const { relations } = env;
  const nameAt = (path: string) =>
    [...relations.fixed, ...relations.pages].find((o) => o.value === path)?.label ??
    relations.blog.find((o) => `/${o.value}/` === path)?.label ??
    relations.categories.find((o) => `/blog/tags/${o.value}/` === path)?.label ??
    path;
  const chosen = (app: SiteApp) =>
    (app.settings?.fields ?? [])
      .flatMap((f) => {
        const option = f.options?.find((o) => o.value === settings[app.id]?.[f.name]);
        return option ? [`${f.label}: ${option.label}`] : [];
      })
      .join(' · ');
  const fromApp = pages?.filter((page) => page.app) ?? [];
  const own = pages?.filter((page) => !page.app) ?? [];
  const row = (page: BuiltPage) => {
    const image = page.image ? safeImageSrc(shownAt(splitPicture(page.image).src)) : undefined;
    return (
      <ListItem
        key={page.path}
        leadingImage={image ? { src: image } : undefined}
        headline={nameAt(page.path)}
        supporting={page.path}
        truncate
        trailing={<ColorSwatches colors={SHOWN.map((n) => page[mode][n])} label={p.swatches(t.colors[mode])} />}
      />
    );
  };

  return (
    <>
      <SupportingText medium>{p.intro}</SupportingText>
      <Group title={p.apps}>
        {apps.map((app) => (
          <ListItem
            key={app.id}
            href={`#${settingsRoute(app) ?? `apps/${app.id}`}`}
            leadingIcon={<app.icon />}
            headline={app.label}
            supporting={chosen(app)}
            trailingIcon="keyboard_arrow_right"
          />
        ))}
      </Group>
      {pages === undefined ? (
        <EmptyNote busy>{p.loading}</EmptyNote>
      ) : pages === null ? (
        <EmptyNote>{p.missing}</EmptyNote>
      ) : (
        <>
          {fromApp.length > 0 && <Group title={p.fromApp}>{fromApp.map(row)}</Group>}
          {own.length > 0 && <Group title={p.own}>{own.map(row)}</Group>}
        </>
      )}
    </>
  );
}
