import { type ReactNode, useId } from 'react';
import { siteCardClass } from '../../themeUi';
import { SupportingText } from '../../ui';

export function FieldGroup({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={`${siteCardClass('outlined')} mo-editor-rhythm-250 mo-editor-field-group`}>
      <h3 id={id} className="mo-typescale-title-medium mo-editor-field-group-title">
        {label}
      </h3>
      {hint && <SupportingText>{hint}</SupportingText>}
      {children}
    </div>
  );
}
