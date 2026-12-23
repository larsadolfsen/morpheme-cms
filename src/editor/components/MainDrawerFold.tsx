import type { IconComponent as Icon } from '../../icon';
import { type ReactNode, useState, useEffect } from 'react';
import { SiteNavigationDrawerRow, SiteNavigationDrawerItem, SiteNavigationDrawerToggle } from '../../themeUi';
import { t } from '../../i18n';

export function MainDrawerFold({
  href,
  icon: Glyph,
  label,
  count,
  selected,
  open,
  children,
}: {
  href: string;
  icon: Icon;
  label: string;
  count?: number | null;
  selected?: boolean;
  open?: boolean;
  children: ReactNode;
}) {
  const [unfolded, setUnfolded] = useState(Boolean(open));
  useEffect(() => {
    if (open) setUnfolded(true);
  }, [open]);
  return (
    <>
      <SiteNavigationDrawerRow>
        <SiteNavigationDrawerItem
          href={href}
          active={selected}
          aria-current={selected ? 'page' : undefined}
          icon={<Glyph weight={selected || open ? 'fill' : 'regular'} />}
          badge={count ?? undefined}
        >
          {label}
        </SiteNavigationDrawerItem>
        <SiteNavigationDrawerToggle
          label={unfolded ? t.library.hideSubpagesOf(label) : t.library.showSubpagesOf(label)}
          expanded={unfolded}
          onClick={() => setUnfolded(!unfolded)}
        />
      </SiteNavigationDrawerRow>
      <div hidden={!unfolded}>{children}</div>
    </>
  );
}
