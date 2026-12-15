import type { ReactNode } from 'react';

export const radioButtonClass = () => 'mo-radio-button';
export const radioGroupClass = () => 'mo-radio-group';

export default function RadioButton({
  label,
  supporting,
  checked,
  className,
  ...rest
}: { label: string; supporting?: string; checked?: boolean; className?: string } & Record<string, unknown>) {
  return (
    <label className={[radioButtonClass(), className].filter(Boolean).join(' ')}>
      <span className="mo-radio-button__box">
        <input type="radio" className="mo-radio-button__input" defaultChecked={checked} {...rest} />
      </span>
      <span className="mo-radio-button__text">
        <span className="mo-radio-button__label">{label}</span>
        {supporting && <span className="mo-radio-button__supporting">{supporting}</span>}
      </span>
    </label>
  );
}

export function RadioGroup({
  label,
  className,
  children,
  ...rest
}: { label: string; className?: string; children: ReactNode } & Record<string, unknown>) {
  return (
    <fieldset className={[radioGroupClass(), className].filter(Boolean).join(' ')} {...rest}>
      <legend className="mo-radio-group__label">{label}</legend>
      {children}
    </fieldset>
  );
}
