import Buttons from '@theme/blocks/Buttons';
import BottomSheet, { BottomSheetHeading } from '@theme/ui/BottomSheet';
import Image from '@theme/ui/Image';
import { siteT } from '@morphemecms/cms/src/i18n';
import type { BottomSheetView } from '@morphemecms/cms/src/standard/bottomsheet/view';

export default function BottomSheetPromotion({ view }: { view: BottomSheetView }) {
  return (
    <BottomSheet
      wide="sheet"
      label={view.headline}
      dragHandleLabel={siteT.theme.sheetHandle}
      actions={view.buttons.length > 0 && <Buttons buttons={view.buttons} />}
    >
      {view.image && <Image image={view.image} ratio="16 / 9" sizes="min(40rem, 100vw)" />}
      <BottomSheetHeading headline={view.headline} supportingText={view.supportingText} />
    </BottomSheet>
  );
}
