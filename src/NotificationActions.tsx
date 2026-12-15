import { Button, LinkButton } from './ui';
import SelectionBar from './SelectionBar';
import { t } from './i18n';
import { materialIcon } from './icon';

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
      <Button kind="outlined" tone="error" icon={materialIcon('delete')} onClick={onDelete}>
        {t.library.deleteSelected(selected)}
      </Button>
    </SelectionBar>
  ) : (
    <>
      <Button kind="text" icon={materialIcon('delete')} disabled={!hasItems} onClick={onClear}>
        {t.library.clearNotifications}
      </Button>
      <LinkButton kind="text" icon={materialIcon('tune')} href="#account">
        {t.library.notificationChoices}
      </LinkButton>
    </>
  );
}
