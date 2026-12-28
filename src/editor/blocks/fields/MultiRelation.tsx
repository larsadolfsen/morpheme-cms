import type { Field } from '../../../schema';
import { type Option, Fields } from './context';
import { useContext } from 'react';
import { MultiChoice } from '../../components/MultiChoice';
import { SheetLink } from '../../components/SheetLink';
import { editTarget } from './EditLink';
import { leaveTo } from '../../shell/FormFrame';

export function MultiRelation({
  field,
  options,
  value,
  onChange,
}: {
  field: Field;
  options: Option[];
  value: string[];
  onChange: (v: unknown) => void;
}) {
  const context = useContext(Fields);
  return (
    <MultiChoice
      label={field.label}
      options={options}
      value={value}
      add={field.add}
      max={field.maxItems}
      keep={field.to}
      footer={
        field.edit &&
        ((close) => (
          <SheetLink
            href={`#${editTarget(field.edit!, context)}`}
            onClick={(e) => {
              e.preventDefault();
              close();
              leaveTo(`#${editTarget(field.edit!, context)}`);
            }}
          >
            {field.edit!.text}
          </SheetLink>
        ))
      }
      onChange={onChange}
    />
  );
}
