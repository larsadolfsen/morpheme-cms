import type { Props } from './Props';
import { PathHere, joined } from './context';
import { useContext } from 'react';
import { FieldList } from './FieldList';

export function ObjectFields({ field, value, onChange }: Props) {
  return (
    <PathHere.Provider value={joined(useContext(PathHere), field.name)}>
      <FieldList fields={field.fields!} value={(value ?? {}) as Record<string, unknown>} onChange={onChange} />
    </PathHere.Provider>
  );
}
