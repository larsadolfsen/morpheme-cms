import { KINDS } from '../lib/ownList.mjs';
import { t } from './i18n';
import { Menu, MenuItem } from '@theme/ui/Menu';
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
    <Menu anchor={anchor} label={t.ownList.addField} onClose={onClose}>
      {KINDS.map((k: { id: string }) => {
        const Glyph = ICONS[k.id];
        return (
          <MenuItem
            key={k.id}
            icon={<Glyph />}
            onClick={() => {
              onClose();
              onPick(k.id);
            }}
          >
            {t.ownList[k.id as 'icon']}
          </MenuItem>
        );
      })}
    </Menu>
  );
}
