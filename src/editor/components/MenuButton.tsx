import { SiteTooltip, SiteIconButton } from '../../themeUi';

export function MenuButton({
  label,
  open,
  onClick,
  className = '',
}: {
  label: string;
  open?: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <SiteTooltip text={label}>
      <SiteIconButton
        icon={open ? 'left_panel_close' : 'left_panel_open'}
        label={label}
        aria-expanded={open}
        className={className}
        onClick={onClick}
      />
    </SiteTooltip>
  );
}
