import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Svg } from '@morphemecms/cms/src/icon';

export const checkboxClass = (error = false) => (error ? 'mo-checkbox mo-is-error' : 'mo-checkbox');

export default function Checkbox({
  label,
  hideLabel,
  supporting,
  checked,
  indeterminate,
  error,
  className,
  ...rest
}: {
  label: string;
  hideLabel?: boolean;
  supporting?: ReactNode;
  checked?: boolean;
  indeterminate?: boolean;
  error?: string | boolean;
  className?: string;
} & Record<string, unknown>) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (input.current) input.current.indeterminate = Boolean(indeterminate);
  }, [indeterminate]);
  const lineId = useId();
  const line = hideLabel ? null : typeof error === 'string' && error ? error : supporting;
  return (
    <label className={[checkboxClass(Boolean(error)), hideLabel && 'mo-is-label-hidden', className].filter(Boolean).join(' ')}>
      <span className="mo-checkbox__box">
        <input
          ref={input}
          type="checkbox"
          className="mo-checkbox__input"
          {...(rest.onChange ? { checked: Boolean(checked) } : { defaultChecked: checked })}
          aria-label={hideLabel ? label : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={line ? lineId : undefined}
          data-indeterminate={indeterminate ? '' : undefined}
          {...rest}
        />
        <Svg name="check" size={14} className="mo-checkbox__icon" />
        {indeterminate && <Svg name="remove" size={14} className="mo-checkbox__indeterminate-icon" />}
      </span>
      {!hideLabel && (
        <span className="mo-checkbox__text">
          <span className="mo-checkbox__label">{label}</span>
          {line && (
            <span id={lineId} className="mo-checkbox__supporting">
              {line}
            </span>
          )}
        </span>
      )}
    </label>
  );
}
