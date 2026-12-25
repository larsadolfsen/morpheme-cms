import { useState } from 'react';
import { config } from '@site/editor';
import { ConflictError, type RepoFile } from './editor/data/save/github';
import Screen from './editor/shell/Screen';
import { ChoiceRow, EmptyNote, Group } from './ui';
import type { Env } from './editor/shell/App';
import { kindAndName } from './editor/data/save/deploy';
import { ask } from './ask';
import { activeApps } from './apps';
import { siteBlocks } from './editor/data/blocks/registry';
import { backFrom } from './editor/data/settings/site';
import { locale, siteT, t } from './i18n';
import { sideChoices } from '../lib/side-block.mjs';
import { blockNameOf } from '../lib/appId.mjs';

const sources: Record<string, string> = Object.fromEntries(
  Object.entries({
    ...import.meta.glob<string>('./standard/*/load.ts', { eager: true, query: '?raw', import: 'default' }),
    ...import.meta.glob<string>('/src/apps/*/blocks/*/load.ts', { eager: true, query: '?raw', import: 'default' }),
  }).map(([path, text]) => [blockNameOf(path), text]),
);

const capital = (s: string) => s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);
const back = backFrom('side-column');

export function sideSettingOf(files: { path: string; text: string }[]): string | null {
  try {
    const block = JSON.parse(files.find((f) => f.path === config.side)?.text ?? '{}').block;
    return typeof block === 'string' && block ? block : null;
  } catch {
    return null;
  }
}

export const sideChoicesOf = (files: { path: string; text: string }[]) =>
  sideChoices(siteBlocks, sources, activeApps(files)) as { type: string; label: string }[];

export default function SideColumn({ env, files }: { env: Env; files: RepoFile[] }) {
  const [saving, setSaving] = useState(false);
  const chosen = sideSettingOf(files);
  const choices = sideChoicesOf(files);

  async function choose(type: string | null, name: string) {
    if (saving || type === chosen) return;
    if (!(await ask(type ? t.library.changeSideAsk(name) : t.library.changeSideNoneAsk, t.library.changeSide))) return;
    const path = config.side;
    const file = files.find((f) => f.path === path);
    const text = `${JSON.stringify({ block: type }, null, 2)}\n`;
    setSaving(true);
    env.notify({ text: t.common.saving });
    try {
      const change = t.app.changes.chosen(kindAndName(t.app.changes.sideColumn, name));
      const siteName = choices.find((x) => x.type === type)?.label ?? name;
      const message = type ? siteT.library.sideCommit(siteName) : siteT.library.sideCommitNone;
      const oids = await env.commit(message, [{ path, content: text, oid: file?.oid || null }], change);
      env.onSaved({ path, oid: oids[path], text });
      env.notify({ text: t.library.sideSaved(capital(change)), kind: 'saved' });
    } catch (e) {
      env.notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen title={t.common.parts.sideColumn} wide back={back}>
      <Group>
        <ChoiceRow
          selected={!chosen}
          onClick={() => choose(null, t.library.sideNone)}
          headline={t.library.sideNone}
          supporting={t.library.sideNoneHint}
        />
        {choices.map((x) => (
          <ChoiceRow key={x.type} selected={x.type === chosen} onClick={() => choose(x.type, x.label)} headline={x.label} />
        ))}
      </Group>
      {!choices.length && <EmptyNote>{t.library.sideEmpty}</EmptyNote>}
    </Screen>
  );
}
