import Buttons from '@theme/blocks/Buttons';
import ButtonGroup from '@theme/ui/ButtonGroup';
import type { ButtonsView } from '@morphemecms/cms/src/standard/buttons/view';
import { useInText } from '@morphemecms/cms/src/standard/view';

export default function ButtonsBlock({ view, headingId }: { view: ButtonsView; headingId?: string }) {
  const inText = useInText();
  if (view.buttons.length === 1) return <Buttons buttons={view.buttons} className={inText} />;
  return (
    <ButtonGroup aria-labelledby={headingId} className={inText}>
      <Buttons buttons={view.buttons} />
    </ButtonGroup>
  );
}
