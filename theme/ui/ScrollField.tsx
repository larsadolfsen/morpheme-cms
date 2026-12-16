import { useEffect, useMemo, useRef, useState } from 'react';
import ScrollFieldContainer, { type ScrollFieldContainerProps } from '@theme/ui/ScrollFieldContainer';
import { isNumeric, itemOfTyped, scrollFieldItems } from '@theme/ui/scrollFieldValues';
import { placeScrollField, scrollFieldControl, scrollFieldsTo } from '@theme/ui/scrollFieldControl';

export type ScrollFieldProps = Omit<ScrollFieldContainerProps, 'error' | 'listProps' | 'value'> & {
  value?: string | number;
  name?: string;
  onChange?: (value: string) => void;
  invalidText?: string;
};

export default function ScrollField({ value, name, onChange, invalidText, items, mode = 'scroll', ...rest }: ScrollFieldProps) {
  const host = useRef<HTMLDivElement>(null);
  const told = useRef(onChange);
  told.current = onChange;
  const list = useMemo(() => scrollFieldItems(items), [items]);
  const [current, setCurrent] = useState(String(value ?? list[0]?.value ?? ''));
  const [invalid, setInvalid] = useState(false);
  useEffect(() => {
    if (value !== undefined) setCurrent(String(value));
  }, [value]);
  useEffect(() => {
    const box = host.current;
    if (!box) return;
    const off = scrollFieldControl(box, {
      onChange: (_list, picked, settled) => {
        if (!settled) return;
        setCurrent(picked);
        told.current?.(picked);
      },
    });
    const typed = (e: Event) => {
      const input = e.target as HTMLInputElement;
      if (!input.matches('[data-scroll-field-text] input, input[data-scroll-field-text]')) return;
      const item = itemOfTyped(list, input.value, !isNumeric(list));
      setInvalid(!item && input.value.trim() !== '');
      if (!item) return;
      setCurrent(item.value);
      told.current?.(item.value);
    };
    box.addEventListener('change', typed);
    return off;
  }, [list]);
  useEffect(() => {
    const box = host.current;
    if (!box) return;
    box.querySelectorAll<HTMLElement>('[data-scroll-field-count]').forEach(placeScrollField);
    scrollFieldsTo(box);
  }, [current, mode, list]);
  return (
    <div ref={host} className="mo-scroll-field__host" style={{ display: 'contents' }}>
      <ScrollFieldContainer items={items} value={current} mode={mode} error={invalid ? invalidText : undefined} {...rest} />
      {name && <input type="hidden" name={name} value={current} readOnly />}
    </div>
  );
}
