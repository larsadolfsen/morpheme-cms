import type { Props } from './Props';
import { useMarked } from './FieldInput';
import { useRef, useLayoutEffect } from 'react';
import { oneLine } from '../../../../lib/one-line.mjs';

export function HeadTitle(props: Props) {
  const { box, onChange } = useMarked<HTMLDivElement>(props);
  const area = useRef<HTMLTextAreaElement>(null);
  const text = props.value == null ? '' : String(props.value);
  useLayoutEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [text]);
  return (
    <div ref={box}>
      <textarea
        ref={area}
        rows={1}
        value={text}
        aria-label={props.field.label}
        placeholder={props.field.label}
        className="mo-page-title mo-editor-theme-title-input"
        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
        onChange={(e) => onChange(oneLine(e.target.value))}
      />
    </div>
  );
}
