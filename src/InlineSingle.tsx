import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { InlineField, type Change, type Focus } from './InlineItems';

const fits = typeof CSS !== 'undefined' && CSS.supports?.('field-sizing', 'content');

export default function InlineSingle({
  props,
  active,
  focus,
  fields,
  onChange,
  render,
}: {
  props: Record<string, any>;
  active: number | null;
  focus: Focus | null;
  fields: string[];
  onChange: (change: Change) => void;
  render: (c: { here: boolean; field: (name: string, label: string, placeholder: string) => ReactNode }) => ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!focus) return;
    const field = root.current?.querySelector<HTMLTextAreaElement>(`[data-field="${focus.field}"]`);
    field?.focus({ preventScroll: false });
    field?.setSelectionRange(field.value.length, field.value.length);
  }, [focus]);
  useLayoutEffect(() => {
    if (fits) return;
    for (const f of root.current?.querySelectorAll<HTMLTextAreaElement>('textarea') ?? []) {
      f.style.height = '0';
      f.style.height = `${f.scrollHeight}px`;
    }
  });
  return (
    <div ref={root} className="mo-editor-inline-list-host">
      {render({
        here: active === 0,
        field: (name, label, placeholder) => (
          <InlineField
            name={name}
            value={String(props[name] ?? '')}
            label={label}
            placeholder={placeholder}
            onType={(v) => onChange({ items: [{ ...props, [name]: v }], active: 0 })}
            onFocus={() => active !== 0 && onChange({ active: 0 })}
            onKeys={(e) => {
              if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
              e.preventDefault();
              const next = fields[fields.indexOf(name) + 1];
              if (next) onChange({ active: 0, focus: { row: 0, field: next } });
            }}
          />
        ),
      })}
    </div>
  );
}
