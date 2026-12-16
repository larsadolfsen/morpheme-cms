import { useId, type ReactNode } from 'react';
import { Svg } from '@morphemecms/cms/src/icon';
import type { ButtonKind } from '@morphemecms/cms/src/standard/view';
import Button, { buttonClass, type ButtonSize } from '@theme/ui/Button';
import { Menu } from '@theme/ui/Menu';

export type SplitButtonKind = Exclude<ButtonKind, 'text'>;
export const splitButtonKinds: SplitButtonKind[] = ['filled', 'tonal', 'elevated', 'outlined'];

export const splitButtonClass = 'mo-split-button';

export default function SplitButton({
  kind = 'filled',
  size,
  icon,
  label,
  href,
  menuLabel,
  open,
  disabled,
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
  className?: string;
  children: ReactNode;
} & Record<string, unknown>) {
  const menu = useId();
  return (
    <div className={[splitButtonClass, className].filter(Boolean).join(' ')} data-split-button="">
      <Button kind={kind} size={size} icon={icon} href={href} disabled={disabled} className="mo-split-button__leading" {...rest}>
        {label}
      </Button>
      <button
        type="button"
        className={`${buttonClass(kind, size)} mo-split-button__trailing`}
        aria-label={menuLabel}
        aria-expanded={Boolean(open)}
        aria-controls={menu}
        disabled={disabled}
        data-split-button-toggle=""
      >
        <Svg name="keyboard_arrow_down" size={22} className="mo-split-button__arrow" />
      </button>
      <Menu id={menu} className="mo-split-button__menu" aria-label={menuLabel} hidden={!open} data-split-button-menu="">
        {children}
      </Menu>
    </div>
  );
}
