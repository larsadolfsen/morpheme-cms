import { t } from '../../../i18n';
import type { CSSProperties } from 'react';
import { SupportingText } from '../../../ui';

export function ColorsPreview({ colors, title }: { colors: Record<string, string>; title: string }) {
  const p = t.colors.preview;
  const vars = {
    ...Object.fromEntries(Object.entries(colors).map(([name, value]) => [`--mo-sys-color-${name}`, value])),
    '--mo-comp-button-filled-container-color': 'var(--mo-sys-color-primary)',
    '--mo-comp-button-filled-hover':
      'color-mix(in srgb, var(--mo-sys-color-on-primary) calc(var(--mo-sys-state-hover-state-layer-opacity) * 100%), var(--mo-sys-color-primary))',
    '--mo-comp-button-filled-label-text-color': 'var(--mo-sys-color-on-primary)',
  } as CSSProperties;
  return (
    <div style={vars} aria-label={title} role="img" className="mo-editor-rhythm-150 mo-editor-colors-preview">
      <p className="mo-typescale-body-large mo-editor-colors-preview-heading">{p.heading}</p>
      <SupportingText medium>{p.text}</SupportingText>
      <p>
        <span className="mo-link">{p.link}</span>
      </p>
      <div className="mo-editor-gapped-100 mo-editor-colors-preview-card">
        <p className="mo-editor-colors-preview-text">{p.card}</p>
        <p className="mo-editor-colors-preview-box">{p.box}</p>
      </div>
      <div className="mo-grid mo-editor-colors-preview-pair">
        <p className="mo-editor-colors-preview-secondary">{p.secondary}</p>
        <p className="mo-editor-colors-preview-tertiary">{p.tertiary}</p>
      </div>
      <span className="mo-button mo-is-filled">{p.button}</span>
    </div>
  );
}
