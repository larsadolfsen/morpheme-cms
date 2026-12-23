import type { MouseEvent, ReactNode } from 'react';
import { SiteDivider, SiteButton } from '../../themeUi';
import { Icon as MaterialIcon } from '../../icon';

export function SheetLink({
  href,
  onClick,
  children,
}: {
  href: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  children: ReactNode;
}) {
  return (
    <div className="mo-keep">
      <SiteDivider />
      <div className="mo-editor-sheet-link">
        <SiteButton kind="text" href={href} icon={<MaterialIcon name="add" />} onClick={onClick}>
          {children}
        </SiteButton>
      </div>
    </div>
  );
}
