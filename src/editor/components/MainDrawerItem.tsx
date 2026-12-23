import type { IconComponent as Icon } from '../../icon';
import { SiteNavigationDrawerItem } from '../../themeUi';

export function MainDrawerItem({
  href,
  icon: Glyph,
  label,
  count,
  selected,
}: {
  href: string;
  icon: Icon;
  label: string;
  count?: number | null;
  selected?: boolean;
}) {
  return (
    <SiteNavigationDrawerItem
      href={href}
      active={selected}
      aria-current={selected ? 'page' : undefined}
      icon={<Glyph weight={selected ? 'fill' : 'regular'} />}
      badge={count ?? undefined}
    >
      {label}
    </SiteNavigationDrawerItem>
  );
}
