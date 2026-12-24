import { useEffect, useState, type ChangeEvent } from 'react';
import Screen from './editor/shell/Screen';
import { ArrowLink } from './editor/components/ArrowLink';
import { EmptyNote, Notice, ProblemNote, SupportingText } from './ui';
import { MenuRow } from './editor/components/MenuRow';
import Switch from '@theme/ui/Switch';
import { DRAFTS } from '../lib/versions.mjs';
import { ConflictError, type RepoFile } from './editor/data/save/github';
import type { Env } from './editor/shell/App';
import { savedText } from './editor/data/save/deploy';
import { backFrom } from './editor/data/settings/site';
import {
  bucketOf,
  JURISDICTIONS,
  jurisdictionName,
  jurisdictionOf,
  r2CachingOn,
  planStatus,
  r2Status,
  withJurisdiction,
  withR2Caching,
  type BucketState,
  type PaidState,
} from './editor/data/save/r2Caching';
import { config } from '@site/editor';
import { buildSettingsOf, withBuildSetting, type BuildSetting } from './editor/data/save/buildSettings';
import { BUILD_SETTINGS_PATH } from '../lib/build-settings.mjs';
import { siteT, t } from './i18n';
import { materialIcon } from './icon';

export const CACHING_ROUTE = 'developer/caching';

const HINT_KEY = 'editor-hint-skip-draft-builds';
const hintClosed = () => {
  try {
    return localStorage.getItem(HINT_KEY) === 'closed';
  } catch {
    return false;
  }
};

const AUTO = 'auto';

const BILLING_URL = 'https://dash.cloudflare.com/?to=/:account/billing';

export default function Advanced({ env }: { env: Env }) {
  const [file, setFile] = useState<RepoFile | null>(null);
  const [status, setStatus] = useState<{ bound: boolean; bucket: BucketState } | null>(null);
  const [build, setBuild] = useState<RepoFile | null | undefined>(undefined);
  const [paid, setPaid] = useState<PaidState | null>(null);
  const [buildProblem, setBuildProblem] = useState('');
  const [problem, setProblem] = useState('');
  const [saving, setSaving] = useState(false);
  const [hintOpen, setHintOpen] = useState(() => !hintClosed());
  const closeHint = () => {
    setHintOpen(false);
    try {
      localStorage.setItem(HINT_KEY, 'closed');
    } catch {}
  };
  const hasWaiting = env.files.some((f) => f.path.startsWith(`${DRAFTS}/`));
  useEffect(() => {
    planStatus().then(setPaid);
    env
      .load([config.wrangler])
      .then(([found]) => {
        if (!found) return setProblem(t.advanced.noSettings);
        setFile(found);
        ask(found.text);
      })
      .catch((e) => setProblem(t.advanced.notLoaded((e as Error).message)));
    env
      .load([BUILD_SETTINGS_PATH])
      .then(([found]) => setBuild(found ?? null))
      .catch((e) => setBuildProblem(t.advanced.buildSettingsNotLoaded((e as Error).message)));
  }, []);

  function ask(text: string) {
    const bucket = bucketOf(text);
    setStatus(null);
    if (bucket) r2Status(bucket, jurisdictionOf(text)).then(setStatus);
  }
  const on = file ? r2CachingOn(file.text) : null;
  const bucket = file ? bucketOf(file.text) : null;
  const jurisdiction = file ? jurisdictionOf(file.text) : null;
  const ready = status?.bucket === 'ready';
  const note = !status
    ? t.advanced.checking
    : !on && !ready
      ? t.advanced.bucket[status.bucket](bucket ?? '', jurisdiction && jurisdictionName(jurisdiction))
      : on !== status.bound
        ? on
          ? t.advanced.onWhenBuilt
          : t.advanced.offWhenBuilt
        : t.advanced.r2CachingHint;

  const places = [
    AUTO,
    ...JURISDICTIONS,
    ...(jurisdiction && !(JURISDICTIONS as readonly string[]).includes(jurisdiction) ? [jurisdiction] : []),
  ];

  async function commitFile(path: string, oid: string | null, text: string, message: string, change: string): Promise<RepoFile | null> {
    setSaving(true);
    env.notify({ text: t.common.saving });
    try {
      const oids = await env.commit(message, [{ path, content: text, oid }], change);
      const saved = { path, oid: oids[path], text };
      env.onSaved(saved);
      env.notify({ text: savedText(change), kind: 'saved' });
      return saved;
    } catch (e) {
      env.notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function save(text: string, message: string, change: string): Promise<boolean> {
    if (!file) return false;
    const saved = await commitFile(file.path, file.oid, text, message, change);
    if (saved) setFile(saved);
    return !!saved;
  }

  const settings = buildSettingsOf(build?.text);
  const buildSwitches: { key: BuildSetting; label: string; hint: string; change: string; commit: (on: boolean) => string }[] = [
    {
      key: 'contentLane',
      label: t.advanced.contentOnlyBuilds,
      hint: t.advanced.contentOnlyBuildsHint,
      change: t.app.changes.contentOnlyBuilds,
      commit: siteT.advanced.contentOnlyBuildsCommit,
    },
    {
      key: 'paidBuilds',
      label: t.advanced.paidBuilds,
      hint: t.advanced.paidBuildsHint,
      change: t.app.changes.paidBuilds,
      commit: siteT.advanced.paidBuildsCommit,
    },
  ];

  const paidLocked = (key: BuildSetting, on: boolean) => key === 'paidBuilds' && !on && paid !== 'yes';

  async function turnBuild(key: BuildSetting, next: boolean, commit: (on: boolean) => string, change: string) {
    if (build === undefined || (next && paidLocked(key, settings[key]))) return;
    const saved = await commitFile(
      BUILD_SETTINGS_PATH,
      build?.oid ?? null,
      withBuildSetting(build?.text, key, next),
      commit(next),
      t.app.changes[next ? 'turnedOn' : 'turnedOff'](change),
    );
    if (saved) setBuild(saved);
  }

  async function turn(next: boolean) {
    if (!file || on === null || (next && !ready)) return;
    await save(
      withR2Caching(file.text, next),
      siteT.advanced.r2CachingCommit(next),
      t.app.changes[next ? 'turnedOn' : 'turnedOff'](t.app.changes.r2Caching),
    );
  }

  async function place(next: string) {
    if (!file || on !== false) return;
    const kept = next === AUTO ? null : next;
    const text = withJurisdiction(file.text, kept);
    if (await save(text, siteT.advanced.placeCommit(kept && jurisdictionName(kept)), t.app.changes.edited(t.app.changes.place))) ask(text);
  }

  return (
    <Screen title={t.common.parts.caching} wide back={backFrom('caching')}>
      <section className="mo-editor-group">
        <h2 className="mo-typescale-label-large mo-editor-group-title">{t.advanced.r2Caching}</h2>
        <div className="mo-setting-list mo-editor-inset">
          {problem ? (
            <ProblemNote>{problem}</ProblemNote>
          ) : !file ? (
            <EmptyNote busy>{t.advanced.loading}</EmptyNote>
          ) : on === null || !bucket ? (
            <ProblemNote>{t.advanced.noLine}</ProblemNote>
          ) : (
            <>
              <MenuRow
                label={t.advanced.place}
                hint={t.advanced.placeHint}
                value={jurisdiction ?? AUTO}
                options={places.map((p) => ({ value: p, label: p === AUTO ? t.advanced.placeAuto : jurisdictionName(p) }))}
                disabled={saving || on}
                onChange={place}
              />
              <Switch
                label={t.advanced.r2Caching}
                supporting={note}
                icons="both"
                checked={on}
                disabled={saving || (!on && !ready)}
                onChange={(e: ChangeEvent<HTMLInputElement>) => turn(e.target.checked)}
              />
            </>
          )}
        </div>
      </section>
      <section className="mo-editor-group">
        <h2 className="mo-typescale-label-large mo-editor-group-title">{t.advanced.builds}</h2>
        {hintOpen && hasWaiting && (
          <div className="mo-editor-notice-inset">
            <Notice title={t.advanced.skipDraftBuildsTitle} onClose={closeHint}>
              {t.advanced.skipDraftBuilds}
            </Notice>
          </div>
        )}
        <div className="mo-setting-list mo-editor-inset">
          {buildProblem ? (
            <ProblemNote>{buildProblem}</ProblemNote>
          ) : (
            <>
              {buildSwitches.map(({ key, label, hint, change, commit }) => (
                <Switch
                  key={key}
                  label={label}
                  supporting={hint}
                  icons="both"
                  checked={settings[key]}
                  disabled={saving || build === undefined || paidLocked(key, settings[key])}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => turnBuild(key, e.target.checked, commit, change)}
                />
              ))}
              {paid && !settings.paidBuilds && paid !== 'yes' && (
                <SupportingText className="mo-editor-supporting">{t.advanced.plan[paid]}</SupportingText>
              )}
              <ArrowLink href={BILLING_URL} target="_blank" rel="noopener">
                {t.advanced.billing}
              </ArrowLink>
            </>
          )}
        </div>
      </section>
    </Screen>
  );
}
