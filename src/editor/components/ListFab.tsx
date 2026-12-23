import { listFab } from '../data/settings/fabScreens';
import { icons } from '../data/settings/site';
import { ScreenFab } from '../shell/ScreenFab';
import { materialIcon } from '../../icon';

export function ListFab({ collection, kinds }: { collection: { id: string; create?: string }; kinds: { value: string; label: string }[] }) {
  const actions = listFab(collection, kinds);
  const icon = actions.length > 1 ? (icons[collection.id] ?? materialIcon('add')) : materialIcon('add');
  return <ScreenFab icon={materialIcon('add')} label={collection.create ?? ''} items={actions.map((a) => ({ ...a, icon }))} />;
}
