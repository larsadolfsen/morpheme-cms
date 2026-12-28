import type { Edit } from '../../../schema';
import { type FieldContext, Fields } from './context';
import { useContext } from 'react';
import { ArrowLink } from '../../components/ArrowLink';
import { leaveTo } from '../../shell/FormFrame';

export const editTarget = (edit: Edit, context: FieldContext | null) => (edit.page && context?.standardFile?.(edit.page)) || edit.to;

export function EditLink({ edit }: { edit: Edit }) {
  const to = editTarget(edit, useContext(Fields));
  return (
    <ArrowLink
      href={`#${to}`}
      onClick={(e) => {
        e.preventDefault();
        leaveTo(`#${to}`);
      }}
    >
      {edit.text}
    </ArrowLink>
  );
}
