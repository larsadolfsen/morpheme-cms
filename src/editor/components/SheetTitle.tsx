import { SiteBottomSheetHeader } from '../../themeUi';
import { t } from '../../i18n';

export function SheetTitle({ title, onClose }: { title: string; onClose: () => void }) {
  return <SiteBottomSheetHeader headline={title} closeLabel={t.common.close} handleLabel={t.common.sheetHandle} onClose={onClose} />;
}
