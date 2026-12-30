import { useState } from 'react';
import { locale, t } from '../../i18n';
import { dayPeriods, SiteDatePicker, SiteTimePicker } from '../../themeUi';
import type { InField } from './InField';

export const editorDatePickerTexts = { locale, ...t.common.datePicker };

const [am, pm] = dayPeriods(locale);

const { time: timePickerLabel, ...timePickerRest } = t.common.timePicker;

const timePickerTexts = { locale, am, pm, ...timePickerRest };

const hour12 = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hour12 ?? false;

export function DateTimeField({
  id,
  value,
  onChange,
  label = '',
  hint,
  problem,
}: InField & { id: string; value: string; onChange: (value: string) => void }) {
  const [day = '', stored = ''] = value.split('T');
  const [picked, setPicked] = useState(stored);
  const time = stored || picked;
  const join = (d: string, h: string) => (d ? `${d}T${h || '00:00'}` : '');
  return (
    <div className="mo-editor-date-time-field">
      <div className="mo-editor-date-time-field-row">
        <SiteDatePicker
          id={id}
          name={id}
          label={label}
          supporting={hint}
          error={problem}
          value={day}
          texts={editorDatePickerTexts}
          onChange={(d: string) => {
            setPicked(time);
            onChange(join(d, time));
          }}
        />
        <SiteTimePicker
          id={`${id}-time`}
          name={`${id}-time`}
          label={timePickerLabel}
          value={time.slice(0, 5)}
          timeFormat={hour12 ? '12h' : '24h'}
          texts={timePickerTexts}
          onChange={(h: string) => {
            setPicked(h);
            onChange(join(day, h));
          }}
        />
      </div>
    </div>
  );
}
