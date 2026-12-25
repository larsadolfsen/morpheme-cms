import { ScreenFab, type FabAction } from '../shell/ScreenFab';
import { materialIcon } from '../../icon';

export function CreateFab({ label, onClick, busy }: Pick<FabAction, 'label' | 'busy'> & { onClick: NonNullable<FabAction['onClick']> }) {
  return <ScreenFab icon={materialIcon('add')} label={label} items={[{ icon: materialIcon('add'), label, onClick, busy }]} />;
}
