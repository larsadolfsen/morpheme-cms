import { SiteNavigationDrawerSubitem } from '../../themeUi';

export function MainDrawerSubitem({ href, label, selected }: { href: string; label: string; selected?: boolean }) {
  return (
    <SiteNavigationDrawerSubitem href={href} active={selected} aria-current={selected ? 'page' : undefined}>
      {label}
    </SiteNavigationDrawerSubitem>
  );
}
