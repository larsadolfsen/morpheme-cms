import type { HTMLAttributes } from 'react';
import TextField from '@theme/ui/TextField';
import { placeScrollField } from '@theme/ui/scrollFieldControl';
import {
  isNumeric,
  loopCopies,
  scrollFieldItems,
  sizeOfItems,
  type ScrollFieldItemInput,
  type ScrollFieldSize,
} from '@theme/ui/scrollFieldValues';

export type ScrollFieldMode = 'scroll' | 'input';

export type ScrollFieldContainerProps = {
  items: readonly ScrollFieldItemInput[];
  value: string | number;
  label: string;
  size?: ScrollFieldSize;
  looping?: boolean;
  mode?: ScrollFieldMode;
  disabled?: boolean;
  valueText?: string;
  error?: string;
  className?: string;
  listProps?: Record<string, string | number | undefined>;
};

export default function ScrollFieldContainer({
  items: given,
  value,
  label,
  size,
  looping = false,
  mode = 'scroll',
  disabled = false,
  valueText,
  error,
  className,
  listProps,
}: ScrollFieldContainerProps) {
  const items = scrollFieldItems(given);
  const current = String(value);
  const index = Math.max(
    0,
    items.findIndex((i) => i.value === current),
  );
  const selected = items[index];
  const numeric = isNumeric(items);
  const copies = looping ? loopCopies : 1;
  const classes = [
    'mo-scroll-field',
    `mo-is-${size ?? sizeOfItems(items)}`,
    mode === 'input' && 'mo-is-input',
    disabled && 'mo-is-disabled',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const data = {
    'data-scroll-field': '',
    'data-scroll-field-count': items.length,
    'data-scroll-field-value': current,
    'data-scroll-field-looping': looping ? '' : undefined,
  } as HTMLAttributes<HTMLElement>;
  if (mode === 'input')
    return (
      <div className={classes} data-scroll-field-input-mode="">
        <TextField
          label={label}
          hideLabel
          supporting={label}
          error={error}
          defaultValue={selected?.label ?? ''}
          inputMode={numeric ? 'numeric' : 'text'}
          autoComplete="off"
          disabled={disabled}
          className="mo-scroll-field__text-field"
          data-scroll-field-text=""
          {...listProps}
        />
        {error && (
          <p className="mo-scroll-field__error" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  return (
    <div className={classes}>
      <div
        className="mo-scroll-field__list"
        role="spinbutton"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-disabled={disabled || undefined}
        aria-valuemin={numeric ? Number(items[0]?.value) : 1}
        aria-valuemax={numeric ? Number(items[items.length - 1]?.value) : items.length}
        aria-valuenow={numeric ? Number(selected?.value) : index + 1}
        aria-valuetext={valueText ?? selected?.label}
        ref={placeScrollField}
        {...data}
        {...listProps}
      >
        {Array.from({ length: copies }, (_, copy) =>
          items.map((item, i) => {
            const place = copy * items.length + i;
            const resting = (looping ? 1 : 0) === copy && i === index;
            return (
              <span
                key={`${copy}-${item.value}`}
                className="mo-scroll-field__item"
                data-selected={resting || undefined}
                data-scroll-field-item={item.value}
                data-scroll-field-place={place}
                aria-hidden="true"
              >
                {item.label}
              </span>
            );
          }),
        )}
      </div>
    </div>
  );
}
