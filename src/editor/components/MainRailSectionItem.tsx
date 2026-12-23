import type { IconComponent as Icon } from '../../icon';
import { SiteNavigationRailItem } from '../../themeUi';

export function MainRailSectionItem({
  icon: Glyph,
  label,
  selected,
  onClick,
}: {
  icon: Icon;
  label: string;
  selected?: boolean;
  onClick: () => void;
}) {
  return (
    <SiteNavigationRailItem icon={<Glyph weight={selected ? 'fill' : 'regular'} />} label={label} selected={selected} onClick={onClick} />
  );
}
