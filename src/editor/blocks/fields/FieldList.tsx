import type { Field } from '../../../schema';
import { type Around, inUse } from '../../data/save/check';
import { useContext, Fragment } from 'react';
import { AroundHere, Fields } from './context';
import { Label } from '../../../ui';
import { FieldInput } from './FieldInput';
import { changedFields } from './changedFields.mjs';

function offeredOf(field: Field, fields: Field[], value: Record<string, unknown>, around?: Around): Field {
  if (field.type !== 'select' || !field.options?.some((o) => o.only)) return field;
  const chosen = String(value[field.name] ?? '');
  return {
    ...field,
    options: field.options.filter(
      (o) => !o.only || o.value === chosen || inUse({ name: '', label: '', type: 'string', only: o.only }, fields, value, around),
    ),
  };
}

export function FieldList({
  fields,
  value,
  onChange,
}: {
  fields: Field[];
  value: Record<string, unknown>;
  onChange: (v: unknown) => void;
}) {
  const around = useContext(AroundHere);
  const context = useContext(Fields);
  const asSwitch = (f: Field) => {
    if (!f.switchFor)
      return { value: value[f.name], change: (v: unknown) => onChange(changedFields(fields, value, f.name, v, context?.libraryAlt)) };
    const target = fields.find((x) => x.name === f.switchFor);
    const first = (target?.to && context?.relations[target.to]?.[0]?.value) || '';
    return {
      value: String(value[f.switchFor] ?? '').trim() !== '',
      change: (on: unknown) => onChange({ ...value, [f.switchFor!]: on ? first : '' }),
    };
  };
  return (
    <AroundHere.Provider value={{ fields, value, around }}>
      {fields
        .filter((f) => inUse(f, fields, value, around))
        .map((f) => (
          <Fragment key={f.name}>
            {f.heading && (
              <div className="mo-editor-field-group-body">
                <Label hint={f.heading.hint}>{f.heading.label}</Label>
              </div>
            )}
            <FieldInput field={offeredOf(f, fields, value, around)} value={asSwitch(f).value} onChange={asSwitch(f).change} />
          </Fragment>
        ))}
    </AroundHere.Provider>
  );
}
