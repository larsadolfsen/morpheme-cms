import { siteT } from '@morphemecms/cms/src/i18n';
import { ExtendedFab } from '@theme/ui/Fab';
import FabMenu from '@theme/ui/FabMenu';
import type { Action, ActionButtonView } from '@morphemecms/cms/src/standard/actionbutton/view';

const fabOf = ({ icon, text, href, opens }: Action) => ({
  icon,
  label: text,
  href,
  command: opens && 'show-modal',
  commandfor: opens,
});

export default function ActionButton({ view }: { view: ActionButtonView }) {
  if ('actions' in view)
    return (
      <FabMenu
        icon={view.icon}
        label={view.name}
        closeLabel={siteT.theme.closeMenu}
        fabKind="primary-container"
        items={view.actions.map(fabOf)}
      />
    );
  return <ExtendedFab {...fabOf(view)} kind="primary-container" size={view.size} />;
}
