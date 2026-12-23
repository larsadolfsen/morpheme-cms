import { SiteNavigationDrawerBack } from '../../themeUi';

export function MainDrawerBack({ label, name, onClick }: { label: string; name?: string; onClick: () => void }) {
  return (
    <SiteNavigationDrawerBack
      label={label}
      aria-label={name}
      onClick={onClick}
      className="mo-navigation-drawer__item mo-navigation-drawer__back"
    />
  );
}
