import { ScreenFab } from './editor/shell/ScreenFab';
import { materialIcon } from './icon';

export function CreateFab({ label, onClick, busy }: { label: string; onClick: () => void; busy?: boolean }) {
  return <ScreenFab icon={materialIcon('add')} label={label} items={[{ icon: materialIcon('add'), label, onClick, busy }]} />;
}
