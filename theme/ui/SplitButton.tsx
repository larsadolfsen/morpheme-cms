import { useId, type MouseEventHandler, type ReactNode } from 'react';
import { Svg } from '@morphemecms/cms/src/icon';
import type { ButtonKind } from '@morphemecms/cms/src/standard/view';
import Button, { buttonClass, type ButtonSize } from '@theme/ui/Button';
import { Menu } from '@theme/ui/Menu';

export type SplitButtonKind = Exclude<ButtonKind, 'text'>;
export const splitButtonKinds: SplitButtonKind[] = ['filled', 'tonal', 'elevated', 'outlined'];

export const splitButtonClass = 'mo-split-button';

/** With `onMenu`, the arrow only calls it, and the page draws the menu: `<Menu anchor>` with the button of the click as its anchor. */
export default function SplitButton({
  kind = 'filled',
  size,
  icon,
  label,
  href,
  menuLabel,
  open,
  disabled,
  onMenu,
  menuDisabled = disabled,
  className,
  children,
  ...rest
}: {
  kind?: SplitButtonKind;
  size?: ButtonSize;
  icon?: string;
  label: string;
  href?: string;
  menuLabel: string;
  open?: boolean;
  disabled?: boolean;
  onMenu?: MouseEventHandler<HTMLButtonElement>;
  menuDisabled?: boolean;
  className?: string;
  children?: ReactNode;
} & Record<string, unknown>) {
  const menu = useId();
  const toggle = onMenu ? { 'aria-haspopup': 'menu' as const, onClick: onMenu } : { 'aria-controls': menu, 'data-split-button-toggle': '' };
  return (
    <div className={[splitButtonClass, className].filter(Boolean).join(' ')} data-split-button={onMenu ? undefined : ''}>
      <Button kind={kind} size={size} icon={icon} href={href} disabled={disabled} className="mo-split-button__leading" {...rest}>
        {label}
      </Button>
      <button
        type="button"
        className={`${buttonClass(kind, size)} mo-split-button__trailing`}
        aria-label={menuLabel}
        aria-expanded={Boolean(open)}
        disabled={menuDisabled}
        {...toggle}
      >
        <Svg name="keyboard_arrow_down" size={22} className="mo-split-button__arrow" />
      </button>
      {!onMenu && (
        <Menu id={menu} className="mo-split-button__menu" aria-label={menuLabel} hidden={!open} data-split-button-menu="">
          {children}
        </Menu>
      )}
    </div>
  );
}
