import type { Part } from '../../../schema';
import { partsIn, Parts } from './parts';
import { settings, icons, backFrom } from '../../data/settings/site';
import { t } from '../../../i18n';

export const SETTINGS_ROUTE = 'settings';

export function SettingsScreen() {
  const parts: Part[] = partsIn(settings, []).map((p) => ({ id: p.id, label: p.label, icon: icons[p.id], href: p.href }));
  return <Parts title={t.common.parts.settings} route={SETTINGS_ROUTE} parts={parts} back={backFrom(SETTINGS_ROUTE)} />;
}
