import Buttons from '@theme/blocks/Buttons';
import { buttonGroupClass } from '@theme/ui/ButtonGroup';
import type { ButtonsView } from '@morphemecms/cms/src/standard/buttons/view';
import { useInText } from '@morphemecms/cms/src/standard/view';

export default function ButtonsBlock({ view, headingId }: { view: ButtonsView; headingId?: string }) {
  return (
    <div role="group" aria-labelledby={headingId} className={useInText(buttonGroupClass('standard'))}>
      <Buttons buttons={view.buttons} />
    </div>
  );
}
