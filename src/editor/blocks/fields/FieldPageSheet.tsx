import type { Field } from '../../../schema';
import { PageSheet } from './PagePicker';
import { pageGroups } from './pageGroups';
import { useContext } from 'react';
import { Fields } from './context';

export function FieldPageSheet({
  field,
  value,
  title,
  onPick,
  onClosed,
}: {
  field: Field;
  value: string;
  title: string;
  onPick: (value: string) => void;
  onClosed: () => void;
}) {
  return (
    <PageSheet
      value={value}
      title={title}
      groups={pageGroups(field, useContext(Fields)!)}
      required={field.required}
      onChange={onPick}
      onClosed={onClosed}
    />
  );
}
