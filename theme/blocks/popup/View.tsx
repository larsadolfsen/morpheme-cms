import Buttons from '@theme/blocks/Buttons';
import Dialog from '@theme/ui/Dialog';
import IconButton from '@theme/ui/IconButton';
import Image from '@theme/ui/Image';
import { siteT } from '@morphemecms/cms/src/i18n';
import type { PopupView } from '@morphemecms/cms/src/standard/popup/view';

export default function Popup({ view }: { view: PopupView }) {
  return (
    <Dialog
      close={<IconButton icon="close" label={siteT.theme.close} className="mo-dialog__close" command="close" commandfor={view.id} />}
      image={view.image && <Image image={view.image} ratio="16 / 9" sizes="min(35rem, calc(100vw - 2rem))" />}
      headline={view.headline}
      supportingText={view.supportingText}
      actions={view.buttons.length > 0 && <Buttons buttons={view.buttons} />}
    />
  );
}
