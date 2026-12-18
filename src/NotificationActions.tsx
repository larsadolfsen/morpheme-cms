import Button from '@theme/ui/Button';
import SelectionBar from './SelectionBar';
import { t } from './i18n';

export default function NotificationActions({
  selected,
  hasItems,
  onDelete,
  onUnselect,
  onClear,
}: {
  selected: number;
  hasItems: boolean;
  onDelete: () => void;
  onUnselect: () => void;
  onClear: () => void;
}) {
  return selected ? (
    <SelectionBar kind="buttons" count={selected} onClose={onUnselect}>
      <Button kind="outlined" tone="error" icon="delete" onClick={onDelete}>
        {t.library.deleteSelected(selected)}
      </Button>
    </SelectionBar>
  ) : (
    <>
      <Button kind="text" icon="delete" disabled={!hasItems} onClick={onClear}>
        {t.library.clearNotifications}
      </Button>
      <Button kind="text" icon="tune" href="#account">
        {t.library.notificationChoices}
      </Button>
    </>
  );
}
