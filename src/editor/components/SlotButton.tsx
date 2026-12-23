import type { MouseEvent, ReactNode } from 'react';
import { SiteIconButton } from '../../themeUi';
import type { IconRef } from '../../icon';

export function SlotButton({
  label,
  onClick,
  pressed,
  expanded,
  controls,
  iconColor,
  children,
}: {
  label: string;
  onClick: (e: MouseEvent<HTMLButtonElement>) => void;
  pressed?: boolean;
  expanded?: boolean;
  controls?: string;
  iconColor?: string;
  children: ReactNode;
}) {
  return (
    <SiteIconButton
      icon={children as IconRef}
      label={label}
      selected={pressed}
      aria-expanded={expanded}
      aria-controls={controls}
      data-icon-color={iconColor}
      className="mo-editor-inline-list-slot"
      onClick={onClick}
    />
  );
}
