import type { ReactNode } from 'react';
import Button from '@theme/ui/Button';
import { SiteRadioButton, SiteRadioGroup } from './themeUi';

export type MediaPanelSpec = {
  preview?: ReactNode;
  actions?: { label: string; kind?: 'tonal' | 'outlined' | 'text'; action: () => void }[];
  kinds?: { label: string; name: string; value: string; options: { label: string; value: string }[]; onChange: (value: string) => void };
};

export default function MediaPanel({ spec }: { spec: MediaPanelSpec }) {
  return (
    <div className="mo-editor-media-panel">
      {spec.preview && <div className="mo-editor-media-panel-preview">{spec.preview}</div>}
      {spec.actions && spec.actions.length > 0 && (
        <div className="mo-row mo-editor-media-panel-actions">
          {spec.actions.map((a) => (
            <Button key={a.label} kind={a.kind ?? 'outlined'} onClick={a.action}>
              {a.label}
            </Button>
          ))}
        </div>
      )}
      {spec.kinds && (
        <SiteRadioGroup label={spec.kinds.label}>
          {spec.kinds.options.map((o) => (
            <SiteRadioButton
              key={o.value}
              label={o.label}
              name={spec.kinds!.name}
              value={o.value}
              checked={o.value === spec.kinds!.value}
              onChange={() => spec.kinds!.onChange(o.value)}
              onClick={() => o.value === spec.kinds!.value && spec.kinds!.onChange(o.value)}
            />
          ))}
        </SiteRadioGroup>
      )}
    </div>
  );
}
