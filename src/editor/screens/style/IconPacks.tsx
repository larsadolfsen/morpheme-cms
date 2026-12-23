import type { Env } from '../../shell/App';
import { type RepoFile, ConflictError } from '../../data/save/github';
import { useState } from 'react';
import { chosenPack, themeInstalled } from '../../../ThemeStore';
import { iconPacks, iconPack } from '../../data/store/iconPacks';
import { ask } from '../../../ask';
import { t, siteT } from '../../../i18n';
import { config } from '@site/editor';
import { kindAndName } from '../../data/save/deploy';
import { capital } from './capital';
import Screen from '../../shell/Screen';
import { backToAppearance } from './themeStatus';
import { Group, ChoiceRow } from '../../../ui';
import { themes } from '../../data/store/themes';
import { IconSwatches } from '../../components/IconSwatches';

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
