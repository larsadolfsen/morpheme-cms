import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { IconRef } from '@morphemecms/cms/src/icon';
import Button from '@theme/ui/Button';
import ButtonGroup from '@theme/ui/ButtonGroup';
import List, { ListItem } from '@theme/ui/List';
import { RadioGroup } from '@theme/ui/RadioButton';
import { fitsAsButtons } from '@theme/ui/choiceGroupFit.mjs';

export type Choice = {
  value: string;
  label: string;
  icon?: IconRef;
  swatch?: string;
  sample?: ReactNode;
  disabled?: boolean;
};

export type ChoiceGroupForm = 'auto' | 'buttons' | 'list';

export const choiceGroupClass = 'mo-choice-group';

const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export default function ChoiceGroup({
  label,
  name,
  choices,
  value,
  onChange,
  form = 'auto',
  dots,
  disabled,
  labelHidden,
  className,
  ...rest
}: {
  label: string;
  name?: string;
  choices: Choice[];
  value?: string;
  onChange?: (value: string) => void;
  form?: ChoiceGroupForm;
  dots?: boolean;
  disabled?: boolean;
  labelHidden?: boolean;
  className?: string;
} & Record<string, unknown>) {
  const own = useId();
  const group = name ?? own;
  const root = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<'buttons' | 'list'>('list');
  const shown = form === 'auto' ? measured : form;
  const showing = useRef(shown);

  useBeforePaint(() => {
    if (form !== 'auto') return;
    const el = root.current;
    const row = el?.querySelector<HTMLElement>(':scope > .mo-choice-group__measure');
    if (!el || !row) return;
    const measure = () => {
      const buttons = [...row.children] as HTMLElement[];
      const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
      const fits = fitsAsButtons(
        buttons.map((b) => b.getBoundingClientRect().width),
        row.getBoundingClientRect().width,
        gap,
        showing.current === 'buttons',
      );
      setMeasured(fits ? 'buttons' : 'list');
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    for (const b of row.children) observer.observe(b);
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
    let live = true;
    fonts?.ready.then(() => live && measure());
    fonts?.addEventListener('loadingdone', measure);
    return () => {
      live = false;
      observer.disconnect();
      fonts?.removeEventListener('loadingdone', measure);
    };
  }, [form, choices.length, choices.map((c) => `${c.label}|${c.icon ? 1 : 0}|${c.swatch ?? ''}`).join('\n'), dots]);

  useBeforePaint(() => {
    const el = root.current;
    if (!el) return;
    for (const input of el.querySelectorAll<HTMLInputElement>(':scope > .mo-choice-group__list input[type="radio"]'))
      input.checked = input.value === value;
    if (showing.current !== shown) {
      const was = showing.current;
      showing.current = shown;
      const active = document.activeElement as HTMLElement | null;
      const from = was === 'buttons' ? '.mo-choice-group__buttons' : '.mo-choice-group__list';
      if (active && active.closest(`.mo-choice-group > ${from}`)?.parentElement === el) {
        const v = active.dataset.value ?? (active as HTMLInputElement).value;
        const to =
          shown === 'buttons'
            ? [...el.querySelectorAll<HTMLElement>(':scope > .mo-choice-group__buttons > button')].find((b) => b.dataset.value === v)
            : [...el.querySelectorAll<HTMLInputElement>(':scope > .mo-choice-group__list input[type="radio"]')].find((i) => i.value === v);
        to?.focus();
      }
    }
  });

  const choose = (v: string) => {
    if (v !== value) onChange?.(v);
  };

  const swatchOf = (c: Choice) =>
    c.swatch ? <span className="mo-choice-group__swatch" style={{ background: c.swatch }} aria-hidden="true" /> : null;
  const buttonContent = (c: Choice) => (
    <>
      {swatchOf(c)}
      <span className={dots && c.swatch ? 'mo-choice-group__label mo-choice-group__label-hidden' : 'mo-choice-group__label'}>
        {c.label}
      </span>
    </>
  );

  return (
    <div
      ref={root}
      className={[choiceGroupClass, className].filter(Boolean).join(' ')}
      data-form={shown}
      data-forced={form === 'auto' ? undefined : ''}
      data-label-hidden={labelHidden ? '' : undefined}
      {...rest}
    >
      {form === 'auto' && (
        <div className="mo-button-group mo-is-connected mo-choice-group__measure" aria-hidden="true" inert>
          {choices.map((c) => (
            <Button key={c.value} kind="filled" selected={false} icon={c.icon} tabIndex={-1}>
              {buttonContent(c)}
            </Button>
          ))}
        </div>
      )}
      <ButtonGroup
        kind="connected"
        label={label}
        className="mo-choice-group__buttons"
        selection="required"
        value={value === undefined ? [] : [value]}
        onChange={([v]) => v && choose(v)}
      >
        {choices.map((c) => (
          <Button
            key={c.value}
            kind="filled"
            value={c.value}
            icon={c.icon}
            disabled={disabled || c.disabled}
            data-value={c.value}
            aria-label={dots && c.swatch ? c.label : undefined}
          >
            {buttonContent(c)}
          </Button>
        ))}
      </ButtonGroup>
      <RadioGroup
        label={label}
        className="mo-choice-group__list"
        onChange={(e: { target: EventTarget }) => {
          const input = e.target as HTMLInputElement;
          if (input.type === 'radio' && input.checked) choose(input.value);
        }}
      >
        <List dividers="none">
          {choices.map((c) => {
            const trailing = c.sample ?? swatchOf(c);
            return (
              <ListItem
                key={c.value}
                headline={c.label}
                disabled={disabled || c.disabled}
                control={{ type: 'radio-button', at: 'leading', name: group, value: c.value, checked: c.value === value }}
                trailing={
                  trailing != null ? (
                    <span className="mo-choice-group__sample" aria-hidden="true" inert>
                      {trailing}
                    </span>
                  ) : undefined
                }
              />
            );
          })}
        </List>
      </RadioGroup>
    </div>
  );
}
