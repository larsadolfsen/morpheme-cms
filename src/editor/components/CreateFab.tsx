import { ScreenFab, type FabAction } from '../shell/ScreenFab';
import { materialIcon } from '../../icon';

export function CreateFab({ label, href, onClick, busy }: Omit<FabAction, 'icon'>) {
  return <ScreenFab icon={materialIcon('add')} label={label} items={[{ icon: materialIcon('add'), label, href, onClick, busy }]} />;
}
