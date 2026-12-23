import type { IconComponent as Icon } from '../../icon';
import { SiteNavigationDrawerItem } from '../../themeUi';

export function MainDrawerSectionItem({
  icon: Glyph,
  label,
  selected,
  section,
  onClick,
}: {
  icon: Icon;
  label: string;
  selected?: boolean;
  section?: string;
  onClick: () => void;
}) {
  return (
    <SiteNavigationDrawerItem
      data-section={section}
      active={selected}
      aria-current={selected ? 'true' : undefined}
      icon={<Glyph weight={selected ? 'fill' : 'regular'} />}
      trailing="keyboard_arrow_right"
      onClick={onClick}
    >
      {label}
    </SiteNavigationDrawerItem>
  );
}
