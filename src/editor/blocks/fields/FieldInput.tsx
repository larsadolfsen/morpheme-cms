import type { Props } from './Props';
import { joined, PathHere } from './context';
import { useContext, useRef, useEffect } from 'react';
import { WrongField } from './wrongField';
import { FieldControl } from './FieldControl';

export function useMarked<T extends HTMLElement>(props: Props) {
  const path = joined(useContext(PathHere), props.field.name);
  const wrong = useContext(WrongField);
  const here = wrong?.path === path;
  const box = useRef<T>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || !here) return;
    el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    el.querySelector<HTMLElement>('input:not([type=hidden]), textarea, select, [contenteditable=true], [role=textbox], button')?.focus({
      preventScroll: true,
    });
  }, [here, wrong?.at]);
  const onChange = (v: unknown) => {
    if (here) wrong.clear();
    props.onChange(v);
  };
  return { path, box, onChange };
}

export function FieldInput(props: Props) {
  const { path, box, onChange } = useMarked<HTMLDivElement>(props);
  return (
    <PathHere.Provider value={path}>
      <div ref={box}>
        <FieldControl {...props} onChange={onChange} />
      </div>
    </PathHere.Provider>
  );
}
