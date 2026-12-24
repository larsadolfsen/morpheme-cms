import { t, locale, siteT } from '../../../i18n';
import { type ThemeInfo, theme } from '../../data/store/themes';
import type { Env } from '../../shell/App';
import { type RepoFile, ConflictError } from '../../data/save/github';
import { useState } from 'react';
import { chosenTheme, themeInstalled, ThemeStoreButtons } from '../../../ThemeStore';
import { themeStatus } from './themeStatus';
import { statementOf, partWords } from '../../data/store/themeAccessibility.mjs';
import type { IconRef } from '../../../icon';
import { ask } from '../../../ask';
import { config } from '@site/editor';
import { kindAndName, savedText } from '../../data/save/deploy';
import Screen from '../../shell/Screen';
import { segmentedListClass, Group } from '../../../ui';
import { ListItem } from '@theme/ui/List';
import Button from '@theme/ui/Button';
import { ScreenshotCarousel } from '../../components/ScreenshotCarousel';
import ScoreRing from '../../components/ScoreRing';
import { CheckList } from '../../components/CheckList';
import { OwnerLicenses } from '../../../Licenses';
import { DeveloperRow } from '../../../AppList';

const backToThemes = { href: '#appearance/themes', label: t.common.parts.themes };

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
          <h2 className="mo-typescale-label-large mo-editor-group-title">{t.library.themeLooks}</h2>
          <ScreenshotCarousel label={t.library.themeLooks} images={of.screenshots.map((x) => ({ src: x.src, label: shotName(x.key) }))} />
        </section>
      )}
      {description && (
        <section className="mo-editor-library-section">
          <h2 className="mo-typescale-label-large mo-editor-group-title">{t.library.themeAbout}</h2>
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
