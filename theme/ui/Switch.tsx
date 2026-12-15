import type { ReactNode } from 'react';
import { Svg } from '@morphemecms/cms/src/icon';
import SettingRow from './SettingRow';

export type SwitchIcons = 'both' | 'selected';

export const switchClass = (icons?: SwitchIcons) => (icons ? 'mo-switch mo-switch__icons' : 'mo-switch');

export default function Switch({
  label,
  hideLabel,
  supporting,
  checked,
  icons,
  className,
  ...rest
}: {
  label: string;
  hideLabel?: boolean;
  supporting?: ReactNode;
  checked?: boolean;
  icons?: SwitchIcons;
  className?: string;
} & Record<string, unknown>) {
  const on = rest.onChange ? { checked: Boolean(checked) } : { defaultChecked: checked };
  return (
    <SettingRow
      as="label"
      className={[switchClass(icons), className].filter(Boolean).join(' ')}
      label={hideLabel ? null : label}
      supporting={hideLabel ? null : supporting}
    >
      <span className="mo-switch__track">
        <input type="checkbox" role="switch" className="mo-switch__input" aria-label={hideLabel ? label : undefined} {...on} {...rest} />
        <span className="mo-switch__handle">
          {icons && <Svg name="check" size={16} className="mo-switch__icon mo-switch__icon-on" />}
          {icons === 'both' && <Svg name="close" size={16} className="mo-switch__icon mo-switch__icon-off" />}
        </span>
      </span>
    </SettingRow>
  );
}
