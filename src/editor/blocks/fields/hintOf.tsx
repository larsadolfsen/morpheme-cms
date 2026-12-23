import type { Field } from '../../../schema';
import type { ReactNode } from 'react';
import { EditLink } from './EditLink';

export function hintOf(field: Field, value?: string): ReactNode {
  const edit = field.type === 'relation' && field.multiple ? undefined : field.edit;
  const hint = field.hint ?? field.options?.find((o) => o.value === value)?.hint;
  if (!hint && !edit) return undefined;
  return (
    <>
      {hint}
      {hint && edit && ' '}
      {edit && <EditLink edit={edit} />}
    </>
  );
}
