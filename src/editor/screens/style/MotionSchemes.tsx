import type { Env } from '../../shell/App';
import { type RepoFile, ConflictError } from '../../data/save/github';
import { useState } from 'react';
import { motionOf } from './motionOf';
import { schemeInUse, type MotionScheme, MOTION_SCHEMES } from '../../../../lib/motion';
import { theme, themes } from '../../data/store/themes';
import { STANDARD_THEME } from '../../../store';
import { t, siteT } from '../../../i18n';
import { ask } from '../../../ask';
import { config } from '@site/editor';
import { kindAndName } from '../../data/save/deploy';
import { applyMotion } from '../../../theme';
import { capital } from './capital';
import Screen from '../../shell/Screen';
import { Group, ChoiceRow } from '../../../ui';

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
