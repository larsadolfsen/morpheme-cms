import { ExtendedFab } from '@theme/ui/Fab';
import type { ActionButtonView } from '@morphemecms/cms/src/standard/actionbutton/view';

export default function ActionButton({ view }: { view: ActionButtonView }) {
  return (
    <ExtendedFab
      icon={view.icon}
      label={view.text}
      kind="primary-container"
      size={view.size}
      href={view.href}
      command={view.opens && 'show-modal'}
      commandfor={view.opens}
    />
  );
}
