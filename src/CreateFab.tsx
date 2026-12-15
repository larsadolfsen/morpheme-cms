import { FabMenu } from './ui';
import { materialIcon } from './icon';

export function CreateFab({ label, onClick, busy }: { label: string; onClick: () => void; busy?: boolean }) {
  return <FabMenu icon={materialIcon('add')} label={label} items={[{ icon: materialIcon('add'), label, onClick, busy }]} />;
}
