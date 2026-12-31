import Buttons from '@theme/blocks/Buttons';
import BottomSheet from '@theme/ui/BottomSheet';
import Toolbar from '@theme/ui/Toolbar';
import { siteT } from '@morphemecms/cms/src/i18n';
import type { ActionBarView } from '@morphemecms/cms/src/standard/actionbar/view';

export default function ActionBar({ view }: { view: ActionBarView }) {
  const label = view.label || siteT.theme.actions;
  return (
    <BottomSheet kind="standard" wide="sheet" dragHandle={false} states={['expanded']} label={label} className="mo-action-bar__sheet">
      <Toolbar label={label} className="mo-action-bar__row">
        <Buttons buttons={view.buttons} />
      </Toolbar>
    </BottomSheet>
  );
}
