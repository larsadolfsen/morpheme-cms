import type { ReactNode } from 'react';
import { Svg } from '@morphemecms/cms/src/icon';
import { Link } from '@morphemecms/cms/src/standard/view';
import Badge from '@theme/ui/Badge';

export type NavigationBarIconPosition = 'top' | 'start' | 'auto';

export const navigationBarClass = 'mo-nav-bar';
export const navigationBarItemClass = 'mo-nav-bar__item';

export const navigationBarClasses = (iconPosition: NavigationBarIconPosition = 'top') =>
  iconPosition === 'top' ? navigationBarClass : `${navigationBarClass} mo-nav-bar__${iconPosition}`;

export default function NavigationBar({
  label,
  iconPosition,
  className,
  children,
  ...rest
}: { label: string; iconPosition?: NavigationBarIconPosition; className?: string; children: ReactNode } & Record<string, unknown>) {
  return (
    <nav aria-label={label} className={[navigationBarClasses(iconPosition), className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </nav>
  );
}

export function NavigationBarItem({
  href,
  icon,
  label,
  selected,
  badge,
  ...rest
}: { href: string; icon: string; label: ReactNode; selected?: boolean; badge?: true | number } & Record<string, unknown>) {
  return (
    <Link href={href} className={navigationBarItemClass} aria-current={selected ? 'page' : undefined} {...rest}>
      <span className="mo-nav-bar__indicator">
        <span className="mo-nav-bar__icon">
          <Svg name={icon} size={24} />
          {badge !== undefined && <Badge count={badge === true ? undefined : badge} className="mo-nav-bar__badge" />}
        </span>
        <span className="mo-nav-bar__label">{label}</span>
      </span>
    </Link>
  );
}
