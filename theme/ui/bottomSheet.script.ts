import { standardBottomSheet } from '@theme/ui/bottomSheetControl';

export default function bottomSheets() {
  document.querySelectorAll<HTMLElement>('[data-bottom-sheet-standard]').forEach((sheet) => standardBottomSheet(sheet));
}
