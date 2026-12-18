import type { PopupPart } from '@theme/components/PopupView';
import BottomSheet from '@theme/ui/BottomSheet';
import { scopedPart } from '@morphemecms/cms/src/standard/appScope';
import { siteT } from '@morphemecms/cms/src/i18n';

export default function PopupSheet({ appId, Part, part, label }: { appId: string; Part: PopupPart; part?: unknown; label: string }) {
  const Scoped = scopedPart(appId, Part);
  return (
    <BottomSheet label={label} closeLabel={siteT.theme.close} dragHandleLabel={siteT.theme.sheetHandle} startAt="half" wide="sheet">
      <Scoped view={part} button={null} />
    </BottomSheet>
  );
}
