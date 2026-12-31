import { ScreenFab } from '../shell/ScreenFab';
import { materialIcon } from '../../icon';

export function ListFab({ collection: { id, create } }: { collection: { id: string; create?: string } }) {
  const icon = materialIcon('add');
  return create && <ScreenFab icon={icon} label={create} items={[{ icon, label: create, href: `#new/${id}` }]} />;
}
