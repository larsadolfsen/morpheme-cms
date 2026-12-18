import { KINDS } from '../lib/ownList.mjs';
import { t } from './i18n';
import AnchoredMenu from '@theme/ui/AnchoredMenu';
import { MenuItem } from './ui';
import { materialIcon, type IconComponent as Icon } from './icon';

const ICONS: Record<string, Icon> = {
  icon: materialIcon('checklist'),
  title: materialIcon('text_fields'),
  text: materialIcon('format_align_left'),
  image: materialIcon('image'),
  href: materialIcon('link'),
  tags: materialIcon('sell'),
};

export default function AddFieldMenu({
  anchor,
  onPick,
  onClose,
}: {
  anchor: HTMLElement | null;
  onPick: (kind: string) => void;
  onClose: () => void;
}) {
  return (
    <AnchoredMenu anchor={anchor} label={t.ownList.addField} onClose={onClose}>
      {KINDS.map((k: { id: string }) => (
        <MenuItem
          key={k.id}
          icon={ICONS[k.id]}
          onClick={() => {
            onClose();
            onPick(k.id);
          }}
        >
          {t.ownList[k.id as 'icon']}
        </MenuItem>
      ))}
    </AnchoredMenu>
  );
}
