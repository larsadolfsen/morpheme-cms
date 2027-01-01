import type { CSSProperties } from 'react';
import Card from '@theme/ui/Card';
import { COLOR_PAIRS } from '../../../../lib/color-pairs.mjs';
import { t } from '../../../i18n';
import type { Field } from '../../../schema';

export type ThemeColorChoice = {
  value: string;
  options: { value: string; label: string }[];
  defaultColor: NonNullable<Field['defaultColor']>;
  onChange: (value: string) => void;
};

const groupOf = (color: string) => {
  if (!color) return 'none';
  if (color.includes('-fixed')) return 'fixed';
  if (color.includes('surface')) return 'neutral';
  return color.endsWith('-container') ? 'soft' : 'strong';
};

const GROUPS = ['none', 'strong', 'soft', 'neutral', 'fixed'] as const;

const LAYOUT = {
  '--mo-comp-stack-gap': 'var(--mo-ref-space-100)',
  '--mo-comp-grid-gap': 'var(--mo-ref-space-100)',
  '--mo-comp-grid-columns': 2,
} as CSSProperties;

export function ThemeColors({ value, options, defaultColor, onChange }: ThemeColorChoice) {
  return GROUPS.map((group) => {
    const colors = options.filter((o) => groupOf(o.value) === group);
    if (!colors.length) return null;
    return (
      <section key={group} className="mo-stack" style={LAYOUT}>
        {group !== 'none' && <h3 className="mo-typescale-label-large mo-editor-muted-text">{t.common.themeColors[group]}</h3>}
        <div className="mo-grid">
          {colors.map((o) => (
            <Card
              key={o.value}
              as="button"
              selected={o.value === value}
              aria-pressed={o.value === value}
              style={{
                backgroundColor: `var(${o.value ? `--mo-sys-color-${o.value}` : defaultColor.container})`,
                color: `var(${o.value ? `--mo-sys-color-${COLOR_PAIRS[o.value].on}` : defaultColor.content})`,
              }}
              onClick={() => onChange(o.value)}
            >
              <div className="mo-typescale-label-medium" style={{ paddingInlineEnd: 'var(--mo-ref-space-200)' }}>
                {o.label}
              </div>
            </Card>
          ))}
        </div>
      </section>
    );
  });
}
