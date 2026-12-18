import { useId, type ChangeEvent, type ReactNode } from 'react';
import { Svg } from '@morphemecms/cms/src/icon';
import { textFieldClass, type TextFieldKind } from '@theme/ui/TextField';

export type ExposedDropdownMenuOption = { value: string; label: string; disabled?: boolean };

export const exposedDropdownMenuClass = (kind: TextFieldKind = 'outlined', error = false) => `${textFieldClass(kind, error)} mo-select`;

export default function ExposedDropdownMenu({
  label,
  options,
  value,
  onChange,
  supporting,
  error,
  kind,
  id,
  className,
  ...rest
}: {
  label: string;
  options: ExposedDropdownMenuOption[];
  value?: string;
  onChange?: (value: string) => void;
  supporting?: ReactNode;
  error?: string;
  kind?: TextFieldKind;
  id?: string;
  className?: string;
} & Record<string, unknown>) {
  const own = useId();
  const field = id ?? own;
  const line = error || supporting;
  return (
    <div className={[exposedDropdownMenuClass(kind, !!error), className].filter(Boolean).join(' ')}>
      <div className="mo-text-field__container">
        <select
          id={field}
          className="mo-text-field__input mo-select__select"
          {...(onChange
            ? { value: value ?? '', onChange: (e: ChangeEvent<HTMLSelectElement>) => onChange(e.target.value) }
            : { defaultValue: value ?? '' })}
          aria-invalid={error ? true : undefined}
          aria-describedby={line ? `${field}-supporting` : undefined}
          {...rest}
        >
          {!options.some((o) => o.value === '') && <option value="" hidden className="mo-select__empty" />}
          {options.map((o) => (
            <option key={o.value} value={o.value} disabled={o.disabled} className="mo-select__option">
              {o.label}
            </option>
          ))}
        </select>
        <label htmlFor={field} className="mo-text-field__label">
          {label}
        </label>
        <Svg name="keyboard_arrow_down" size={20} className="mo-select__icon" />
      </div>
      {line && (
        <div className="mo-text-field__supporting-row">
          <p id={`${field}-supporting`} className="mo-text-field__supporting">
            {line}
          </p>
        </div>
      )}
    </div>
  );
}
