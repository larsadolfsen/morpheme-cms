import type { Field } from '../../../schema';
import { Group } from '../../../ui';
import type { Props } from './Props';
import { useMarked } from './FieldInput';
import { PageListItem } from './PagePicker';
import { pageGroups } from './pageGroups';
import { useContext } from 'react';
import { Fields } from './context';

export function FieldRows({
  fields,
  value,
  onChange,
}: {
  fields: Field[];
  value: Record<string, unknown>;
  onChange: (v: Record<string, unknown>) => void;
}) {
  return (
    <Group>
      {fields.map((f) => (
        <FieldRow key={f.name} field={f} value={value[f.name]} onChange={(v) => onChange({ ...value, [f.name]: v })} />
      ))}
    </Group>
  );
}

function FieldRow(props: Props) {
  const { box, onChange } = useMarked<HTMLButtonElement>(props);
  const { field, value } = props;
  return (
    <PageListItem
      ref={box}
      title={field.label}
      hint={field.hint}
      value={value == null ? '' : String(value)}
      groups={pageGroups(field, useContext(Fields)!)}
      required={field.required}
      onChange={onChange}
    />
  );
}
