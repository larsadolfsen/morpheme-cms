import type { ReactNode } from 'react';
import { Label, SupportingText } from '../../ui';

export function FormField({
  label,
  htmlFor,
  hint,
  problem,
  count,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  problem?: string;
  count?: { length: number; max: number };
  children: ReactNode;
}) {
  return (
    <div className={problem ? 'mo-editor-has-problem' : undefined}>
      <Label htmlFor={htmlFor} hint={problem ? undefined : hint}>
        {label}
      </Label>
      {children}
      {problem && <SupportingText className="mo-editor-error-text">{problem}</SupportingText>}
      {count && (
        <p className={`mo-editor-field-count ${count.length > count.max ? 'mo-editor-error-text' : 'mo-editor-muted-text'}`}>
          {count.length} / {count.max}
        </p>
      )}
    </div>
  );
}
