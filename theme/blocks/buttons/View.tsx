import Buttons from '@theme/blocks/buttons/Buttons';
import { buttonGroupClass } from '@theme/ui/ButtonGroup';
import type { ButtonsView } from '@morphemecms/cms/src/standard/buttons/view';
import { useInText } from '@morphemecms/cms/src/standard/view';

export default function ButtonsBlock({ view }: { view: ButtonsView }) {
  return (
    <div role="group" className={useInText(buttonGroupClass('standard'))}>
      <Buttons buttons={view.buttons} />
    </div>
  );
}
