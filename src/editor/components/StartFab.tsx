import { t } from '../../i18n';
import { START_FAB } from '../data/settings/fabScreens';
import { collections, icons } from '../data/settings/site';
import { ScreenFab, type FabAction } from '../shell/ScreenFab';
import { materialIcon } from '../../icon';

export function newOnStart(): FabAction[] {
  return START_FAB.flatMap((id) => {
    const c = collections.find((x) => x.id === id);
    return c?.create ? [{ icon: icons[id] ?? materialIcon('add'), label: c.create, href: `#new/${id}` }] : [];
  });
}

export function StartFab() {
  return <ScreenFab icon={materialIcon('add')} label={t.library.createNew} items={newOnStart()} />;
}
