import type { Props } from './Props';
import { useContext } from 'react';
import { PathHere } from './context';
import { WrongField } from './wrongField';
import { LinkList } from './LinkList';
import { hintOf } from './hintOf';

export function Links({ field, value, onChange }: Props) {
  const path = useContext(PathHere);
  const wrong = useContext(WrongField);
  const index = wrong?.path.startsWith(`${path}.`) ? Number(wrong.path.slice(path.length + 1).split('.')[0]) : NaN;
  return (
    <LinkList
      field={field}
      value={(Array.isArray(value) ? value : []) as Record<string, unknown>[]}
      onChange={(v) => {
        if (Number.isInteger(index)) wrong?.clear();
        onChange(v);
      }}
      hint={hintOf(field)}
      wrong={Number.isInteger(index) ? { index, at: wrong!.at } : null}
    />
  );
}
