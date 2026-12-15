import { listFab } from './fabScreens';
import { icons } from './site';
import { FabMenu } from './ui';
import { materialIcon } from './icon';

export function ListFab({ collection, kinds }: { collection: { id: string; create?: string }; kinds: { value: string; label: string }[] }) {
  const actions = listFab(collection, kinds);
  const icon = actions.length > 1 ? (icons[collection.id] ?? materialIcon('add')) : materialIcon('add');
  return <FabMenu icon={materialIcon('add')} label={collection.create ?? ''} items={actions.map((a) => ({ ...a, icon }))} />;
}
