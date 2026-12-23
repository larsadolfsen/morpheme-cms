import type { IconComponent as Icon } from '../../icon';
import { SiteNavigationRailItem } from '../../themeUi';

export function MainRailItem({ href, icon: Glyph, label, selected }: { href: string; icon: Icon; label: string; selected?: boolean }) {
  return <SiteNavigationRailItem href={href} icon={<Glyph weight={selected ? 'fill' : 'regular'} />} label={label} selected={selected} />;
}
