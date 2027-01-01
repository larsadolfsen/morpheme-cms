import { COLOR_PAIRS } from '../../../../lib/color-pairs.mjs';
import { t } from '../../../i18n';
import { Icon as MaterialIcon } from '../../../icon';

export type ThemeColorOption = { value: string; label: string };

const groupOf = (color: string) => {
  if (!color) return 'none';
  if (color.includes('-fixed')) return 'fixed';
  if (color.includes('surface')) return 'neutral';
  return color.endsWith('-container') ? 'soft' : 'strong';
};

const GROUPS = ['none', 'strong', 'soft', 'neutral', 'fixed'] as const;

export function ThemeColors({
  label,
  value,
  options,
  defaultColor,
  onChange,
}: {
  label: string;
  value: string;
  options: ThemeColorOption[];
  defaultColor: string;
  onChange: (value: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="mo-editor-rhythm-250">
      {GROUPS.map((group) => (
        <div key={group}>
          {group !== 'none' && <h3 className="mo-editor-swatches-title">{t.common.themeColors[group]}</h3>}
          <div className="mo-editor-theme-colors">
            {options
              .filter((o) => groupOf(o.value) === group)
              .map((o) => {
                const color = o.value || defaultColor;
                return (
                  <button
                    key={o.value}
                    type="button"
                    aria-pressed={o.value === value}
                    className="mo-typescale-label-medium mo-editor-theme-color"
                    style={{ backgroundColor: `var(--mo-sys-color-${color})`, color: `var(--mo-sys-color-${COLOR_PAIRS[color].on})` }}
                    onClick={() => onChange(o.value)}
                  >
                    {o.label}
                    {o.value === value && <MaterialIcon name="check" size={20} aria-hidden className="mo-editor-theme-color-check" />}
                  </button>
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
}
