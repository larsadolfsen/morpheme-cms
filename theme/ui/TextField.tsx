import { useEffect, useId, useRef, type FocusEvent, type FormEvent, type MouseEvent, type ReactNode } from 'react';
import { Glyph, Svg, type IconRef } from '@morphemecms/cms/src/icon';
import IconButton, { iconButtonClass } from '@theme/ui/IconButton';
import { counterText, pressTextField, syncInvalid, updateTextField } from './textFieldUpdate';

export type TextFieldKind = 'outlined' | 'filled';

export const textFieldClass = (kind: TextFieldKind = 'outlined', error = false, multiline = false) =>
  ['mo-text-field', `mo-is-${kind}`, error && 'mo-is-error', multiline && 'mo-is-multiline'].filter(Boolean).join(' ');

export const textFieldContainerClass = 'mo-text-field__container';
export const textFieldInputClass = 'mo-text-field__input';

export default function TextField({
  label,
  hideLabel,
  supporting,
  error,
  kind,
  leadingIcon,
  trailingIcon,
  trailing,
  errorIcon,
  invalidText,
  invalid,
  clearLabel,
  passwordLabel,
  prefix,
  suffix,
  counter: counted,
  maxLength,
  limit,
  rows,
  multiline,
  id,
  placeholder,
  className,
  ...rest
}: {
  label?: string;
  hideLabel?: boolean;
  supporting?: ReactNode;
  error?: string | boolean;
  kind?: TextFieldKind;
  leadingIcon?: string;
  trailingIcon?: string;
  trailing?: ReactNode;
  errorIcon?: boolean;
  invalidText?: string;
  invalid?: boolean;
  clearLabel?: string;
  passwordLabel?: string;
  prefix?: string;
  suffix?: string;
  counter?: boolean;
  maxLength?: number;
  limit?: number;
  rows?: number;
  multiline?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  id?: string;
  placeholder?: string;
  className?: string;
} & Record<string, unknown>) {
  const counter = counted || limit !== undefined;
  const root = useRef<HTMLDivElement>(null);
  const own = useId();
  const field = id ?? own;
  const line = (typeof error === 'string' && error) || supporting;
  const drawn = label !== undefined && !hideLabel;
  const lines = multiline || rows !== undefined;
  const working = counter || multiline || clearLabel || passwordLabel;
  const saying = typeof error === 'string' && error ? undefined : invalidText;
  const described = [line && `${field}-supporting`, counter && `${field}-counter`].filter(Boolean).join(' ');
  const written = String(rest.defaultValue ?? rest.value ?? '');
  const off = Boolean(rest.disabled);
  const input = {
    id: field,
    className: textFieldInputClass,
    placeholder: placeholder ?? (!drawn && !clearLabel ? undefined : ' '),
    maxLength,
    'aria-label': hideLabel ? label : undefined,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': described || undefined,
    'data-error': saying ? `${field}-invalid` : undefined,
    'data-marked': error ? '' : undefined,
    ...rest,
  };
  useEffect(() => {
    const input = root.current?.querySelector<HTMLInputElement | HTMLTextAreaElement>('.mo-text-field__input');
    if (!input) return;
    input.setCustomValidity(invalid && invalidText ? invalidText : '');
    syncInvalid(root.current!);
  });
  return (
    <div
      ref={root}
      className={[textFieldClass(kind, !!error, lines), leadingIcon && 'mo-has-leading-icon', !drawn && 'mo-is-without-label', className]
        .filter(Boolean)
        .join(' ')}
      data-text-field={working ? '' : undefined}
      onInput={working ? (e: FormEvent<HTMLDivElement>) => updateTextField(e.currentTarget) : undefined}
      onBlurCapture={saying ? (e: FocusEvent<HTMLDivElement>) => syncInvalid(e.currentTarget) : undefined}
      onChangeCapture={saying ? (e: FormEvent<HTMLDivElement>) => syncInvalid(e.currentTarget) : undefined}
      onInvalidCapture={saying ? (e: FormEvent<HTMLDivElement>) => syncInvalid(e.currentTarget) : undefined}
      onClick={
        clearLabel || passwordLabel
          ? (e: MouseEvent<HTMLDivElement>) => {
              const button = (e.target as HTMLElement).closest<HTMLElement>('[data-text-field-clear], [data-text-field-visibility]');
              if (button) pressTextField(e.currentTarget, button);
            }
          : undefined
      }
    >
      <div className={textFieldContainerClass}>
        {leadingIcon && <Svg name={leadingIcon} size={20} className="mo-text-field__leading-icon" />}
        {prefix && (
          <span className="mo-text-field__prefix" aria-hidden="true">
            {prefix}
          </span>
        )}
        {lines ? (
          <textarea {...input} rows={rows ?? 1} data-text-field-grow={multiline && rows === undefined ? '' : undefined} />
        ) : (
          <input {...input} />
        )}
        {drawn && (
          <label htmlFor={field} className="mo-text-field__label">
            {label}
          </label>
        )}
        {suffix && (
          <span className="mo-text-field__suffix" aria-hidden="true">
            {suffix}
          </span>
        )}
        {trailingIcon && <Svg name={trailingIcon} size={20} className="mo-text-field__trailing-icon" />}
        {clearLabel && (
          <IconButton
            icon="close"
            label={clearLabel}
            className="mo-text-field__trailing-action mo-text-field__clear"
            disabled={off}
            data-text-field-clear=""
          />
        )}
        {passwordLabel && (
          <button
            type="button"
            className={`${iconButtonClass()} mo-text-field__trailing-action mo-text-field__visibility`}
            aria-label={passwordLabel}
            aria-pressed="false"
            disabled={off}
            data-text-field-visibility=""
          >
            <Svg name="visibility" size={22} className="mo-text-field__visibility-show" />
            <Svg name="visibility_off" size={22} className="mo-text-field__visibility-hide" />
          </button>
        )}
        {trailing && <span className="mo-text-field__trailing-action">{trailing}</span>}
        {(errorIcon || saying || error) && (
          <Svg name="error" size={24} className="mo-text-field__trailing-icon mo-text-field__error-icon" />
        )}
      </div>
      {(line || counter || saying) && (
        <div className="mo-text-field__supporting-row">
          {saying && (
            <p id={`${field}-invalid`} role="alert" className="mo-text-field__supporting mo-text-field__invalid-text">
              {saying}
            </p>
          )}
          {line && (
            <p
              id={`${field}-supporting`}
              role={typeof error === 'string' && error ? 'alert' : undefined}
              className="mo-text-field__supporting"
            >
              {line}
            </p>
          )}
          {counter && (
            <span
              id={`${field}-counter`}
              className={
                limit !== undefined && written.length > limit
                  ? 'mo-text-field__counter mo-text-field__counter-over'
                  : 'mo-text-field__counter'
              }
              data-text-field-counter=""
              data-limit={limit}
            >
              {counterText(written.length, maxLength ?? limit)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function TextFieldButton({
  label,
  supporting,
  error,
  kind,
  size,
  href,
  trailingIcon = 'keyboard_arrow_down',
  id,
  className,
  children,
  ...rest
}: {
  label?: string;
  supporting?: ReactNode;
  error?: string | boolean;
  kind?: TextFieldKind;
  size?: 'small';
  href?: string;
  trailingIcon?: IconRef;
  id?: string;
  className?: string;
  children: ReactNode;
} & Record<string, unknown>) {
  const own = useId();
  const field = id ?? own;
  const line = (typeof error === 'string' && error) || supporting;
  const described = line ? `${field}-supporting` : undefined;
  const { 'aria-label': named, ...others } = rest as { 'aria-label'?: string };
  const aside = label === undefined && href === undefined && typeof named === 'string' ? `${field}-name` : undefined;
  return (
    <div
      className={[textFieldClass(kind, !!error), label === undefined && 'mo-is-without-label', size === 'small' && 'mo-is-small', className]
        .filter(Boolean)
        .join(' ')}
    >
      <div className={textFieldContainerClass}>
        {href === undefined ? (
          <button
            type="button"
            id={field}
            className={textFieldInputClass}
            aria-invalid={error ? true : undefined}
            aria-describedby={described}
            aria-labelledby={aside ? `${field} ${aside}` : undefined}
            aria-label={aside ? undefined : named}
            {...others}
          >
            {children}
          </button>
        ) : (
          <a
            id={field}
            href={href}
            className={textFieldInputClass}
            aria-labelledby={label ? `${field}-label ${field}` : undefined}
            {...rest}
          >
            {children}
          </a>
        )}
        {aside && (
          <span id={aside} hidden>
            {named}
          </span>
        )}
        {label !== undefined &&
          (href === undefined ? (
            <label htmlFor={field} className="mo-text-field__label">
              {label}
            </label>
          ) : (
            <span id={`${field}-label`} className="mo-text-field__label">
              {label}
            </span>
          ))}
        <Glyph icon={trailingIcon} size={20} className="mo-text-field__trailing-icon" />
      </div>
      {line && (
        <div className="mo-text-field__supporting-row">
          <p id={described} className="mo-text-field__supporting">
            {line}
          </p>
        </div>
      )}
    </div>
  );
}
