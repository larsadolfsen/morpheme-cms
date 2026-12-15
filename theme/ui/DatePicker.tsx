import { useEffect, useRef, type ReactNode } from 'react';
import { siteText, locale } from '@morphemecms/cms/src/i18n';
import { datePickerField } from '@theme/ui/datePicker.script';
import IconButton from '@theme/ui/IconButton';
import TextField from '@theme/ui/TextField';
import { dateOf, dayTyped } from '@theme/ui/dates';
import { datePickerTextsIn } from '@theme/ui/pickerTexts';
import type { DatePickerKind, DatePickerTexts } from '@theme/ui/DatePickerContainer';

export const datePickerTexts = (): DatePickerTexts => datePickerTextsIn(siteText, locale);

export type DatePickerSettings = { texts: DatePickerTexts; kind: DatePickerKind; range: boolean; min: string; max: string };

export default function DatePicker({
  label,
  name,
  endName,
  value = '',
  endValue = '',
  kind = 'docked',
  range = false,
  min = '',
  max = '',
  supporting,
  error,
  texts: given,
  onChange,
  className,
  ...rest
}: {
  label: string;
  name: string;
  endName?: string;
  value?: string;
  endValue?: string;
  kind?: DatePickerKind;
  range?: boolean;
  min?: string;
  max?: string;
  supporting?: ReactNode;
  error?: string | boolean;
  texts?: DatePickerTexts;
  onChange?: (value: string, endValue: string) => void;
  className?: string;
} & Record<string, unknown>) {
  const texts = given ?? datePickerTexts();
  const modal = kind === 'modal' || range;
  const settings: DatePickerSettings = { texts, kind: modal ? 'modal' : 'docked', range, min, max };
  const typed = [value, range ? endValue : '']
    .filter((d) => dateOf(d))
    .map((d) => dayTyped(d, texts.locale))
    .join(' – ');
  const format = range ? `${texts.format} – ${texts.format}` : texts.format;
  const title = range ? texts.selectRange : texts.select;
  const box = useWorking(onChange, [value, endValue], typed);
  return (
    <div ref={box} className={['mo-date-picker__field', className].filter(Boolean).join(' ')} data-date-picker={JSON.stringify(settings)}>
      <TextField
        label={label}
        supporting={supporting ?? format}
        error={error}
        placeholder={format}
        defaultValue={typed}
        inputMode="numeric"
        autoComplete="off"
        data-date-picker-text=""
        {...rest}
      />
      <IconButton
        icon="calendar_today"
        label={label ? `${title}: ${label}` : title}
        className="mo-date-picker__field-button"
        aria-haspopup="dialog"
        aria-expanded="false"
        data-date-picker-open=""
      />
      <input type="hidden" name={name} defaultValue={dateOf(value) ? value : ''} data-date-picker-value="0" />
      {range && <input type="hidden" name={endName} defaultValue={dateOf(endValue) ? endValue : ''} data-date-picker-value="1" />}
      <dialog
        className={modal ? 'mo-is-modal mo-is-dialog' : 'mo-date-picker__popover'}
        aria-label={title}
        data-date-picker-dialog=""
      ></dialog>
    </div>
  );
}

function useWorking(onChange: ((value: string, endValue: string) => void) | undefined, values: string[], typed: string) {
  const box = useRef<HTMLDivElement>(null);
  const told = useRef(onChange);
  told.current = onChange;
  const working = onChange !== undefined;
  useEffect(() => {
    const field = box.current;
    if (!working || !field) return;
    datePickerField(field);
    const inputs = [...field.querySelectorAll<HTMLInputElement>('[data-date-picker-value]')];
    const changed = () => told.current?.(inputs[0]?.value ?? '', inputs[1]?.value ?? '');
    inputs.forEach((i) => i.addEventListener('change', changed));
    return () => inputs.forEach((i) => i.removeEventListener('change', changed));
  }, [working]);
  useEffect(() => {
    const field = box.current;
    if (!working || !field) return;
    const inputs = [...field.querySelectorAll<HTMLInputElement>('[data-date-picker-value]')];
    if (inputs.every((input, i) => input.value === (dateOf(values[i] ?? '') ? values[i] : ''))) return;
    inputs.forEach((input, i) => (input.value = dateOf(values[i] ?? '') ? values[i]! : ''));
    const text = field.querySelector<HTMLInputElement>('[data-date-picker-text]');
    if (text) text.value = typed;
  }, [working, ...values]);
  return box;
}
