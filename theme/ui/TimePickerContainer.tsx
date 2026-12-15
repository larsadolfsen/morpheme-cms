import type { CSSProperties, ElementType } from 'react';
import Dialog from '@theme/ui/Dialog';
import IconButton from '@theme/ui/IconButton';
import Button from '@theme/ui/Button';
import TextField from '@theme/ui/TextField';
import { timeSeparator, twoDigits } from '@theme/ui/dates';
import { scrollValues } from '@theme/ui/scrollTime';
import ScrollFieldContainer from '@theme/ui/ScrollFieldContainer';

export type TimePickerView = 'scroll' | 'dial' | 'input';
export type TimePickerKind = 'dial' | 'scroll';
export type TimePickerFormat = '24h' | '12h';
export type TimePickerOrientation = 'vertical' | 'horizontal';

export type TimePickerTexts = {
  locale: string;
  select: string;
  enter: string;
  hour: string;
  minute: string;
  format: string;
  wrong: string;
  format12: string;
  wrong12: string;
  period: string;
  am: string;
  pm: string;
  toInput: string;
  toDial: string;
  toScroll: string;
  cancel: string;
  ok: string;
};

export type TimePickerState = {
  view: TimePickerView;
  selecting: 'hour' | 'minute';
  hour: number;
  minute: number;
  typed?: string[];
  error?: { field: number; message: string };
};

export type TimePickerContainerProps = TimePickerState & {
  texts: TimePickerTexts;
  timeFormat?: TimePickerFormat;
  orientation?: TimePickerOrientation;
  kind?: TimePickerKind;
  inline?: boolean;
  headlineId?: string;
  className?: string;
};

const hours = Array.from({ length: 24 }, (_, h) => h);
const twelveHours = Array.from({ length: 12 }, (_, h) => h);
const minutes = Array.from({ length: 12 }, (_, i) => i * 5);

export const handOf = (selecting: 'hour' | 'minute', value: number, twelve = false) =>
  selecting === 'hour' ? { angle: (value % 12) * 30, inner: !twelve && value >= 12 } : { angle: value * 6, inner: false };

const at = (angle: number) => ({ '--mo-comp-time-picker-angle': `${angle}deg` }) as CSSProperties;

export default function TimePickerContainer({
  view,
  selecting,
  hour,
  minute,
  typed = [],
  error,
  texts,
  timeFormat = '24h',
  orientation = 'vertical',
  kind = 'dial',
  inline = false,
  headlineId,
  className,
}: TimePickerContainerProps) {
  const separator = timeSeparator(texts.locale);
  const twelve = timeFormat === '12h';
  const pm = hour >= 12;
  const shown = twelve ? hour % 12 || 12 : hour;
  const value = selecting === 'hour' ? hour : minute;
  const hand = handOf(selecting, value, twelve);
  const fields = [
    { key: 'hour' as const, label: texts.hour, value: twoDigits(shown) },
    { key: 'minute' as const, label: texts.minute, value: twoDigits(minute) },
  ];
  const period = twelve && (
    <span className="mo-time-picker__period" role="group" aria-label={texts.period}>
      {(['am', 'pm'] as const).map((p) => (
        <button
          key={p}
          type="button"
          className="mo-time-picker__period-button"
          aria-pressed={(p === 'pm') === pm}
          data-time-picker-action={p}
        >
          {texts[p]}
        </button>
      ))}
    </span>
  );
  const scrollField = (f: (typeof fields)[number], i: number) => {
    const field = f.key;
    const current = field === 'hour' ? shown : minute;
    return (
      <span key={field} className="mo-time-picker__selector-part">
        {i === 1 && (
          <span className="mo-time-picker__separator" aria-hidden="true">
            {separator}
          </span>
        )}
        <ScrollFieldContainer
          items={scrollValues(field, twelve).map((n) => ({ value: n, label: twoDigits(n) }))}
          value={current}
          label={f.label}
          size="small"
          valueText={field === 'hour' && twelve ? `${shown} ${pm ? texts.pm : texts.am}` : twoDigits(current)}
          listProps={{ 'data-time-picker-scroll': field }}
        />
      </span>
    );
  };
  const Surface: ElementType = inline ? 'div' : Dialog;
  return (
    <Surface
      className={[
        'mo-time-picker',
        orientation === 'horizontal' && 'mo-is-horizontal',
        twelve && 'mo-time-picker__12h',
        kind === 'scroll' && 'mo-is-scroll',
        inline && 'mo-is-inline',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      data-view={view}
    >
      {!inline && (
        <h2 id={headlineId} className="mo-time-picker__headline">
          {view === 'input' ? texts.enter : texts.select}
        </h2>
      )}

      {view === 'scroll' ? (
        <div className="mo-time-picker__scroll">
          {fields.map(scrollField)}
          {period}
        </div>
      ) : view === 'dial' ? (
        <>
          <div className="mo-time-picker__selector">
            {fields.map((f, i) => (
              <span key={f.key} className="mo-time-picker__selector-part">
                {i === 1 && (
                  <span className="mo-time-picker__separator" aria-hidden="true">
                    {separator}
                  </span>
                )}
                <button
                  type="button"
                  className="mo-time-picker__box"
                  aria-label={`${f.label}: ${f.value}`}
                  aria-pressed={selecting === f.key}
                  data-time-picker-action={f.key}
                >
                  {f.value}
                </button>
              </span>
            ))}
            {period}
          </div>
          <div
            className="mo-time-picker__dial"
            role="slider"
            tabIndex={0}
            aria-label={selecting === 'hour' ? texts.hour : texts.minute}
            aria-valuemin={selecting === 'hour' && twelve ? 1 : 0}
            aria-valuemax={selecting === 'hour' ? (twelve ? 12 : 23) : 59}
            aria-valuenow={selecting === 'hour' ? shown : minute}
            aria-valuetext={selecting === 'hour' && twelve ? `${shown} ${pm ? texts.pm : texts.am}` : twoDigits(value)}
            data-time-picker-dial={selecting}
          >
            <span
              className="mo-time-picker__dial-hand"
              data-inner={hand.inner || undefined}
              data-between={(selecting === 'minute' && value % 5 !== 0) || undefined}
              style={at(hand.angle)}
              aria-hidden="true"
            >
              <span className="mo-time-picker__dial-knob" />
            </span>
            {(selecting === 'minute' ? minutes : twelve ? twelveHours : hours).map((n) => {
              const spot = handOf(selecting, n, twelve);
              const picked = selecting === 'hour' && twelve ? n === hour % 12 : n === value;
              const turn = Math.abs(spot.angle - hand.angle) % 360;
              const covered = !picked && spot.inner === hand.inner && Math.min(turn, 360 - turn) < 15;
              return (
                <span
                  key={n}
                  className="mo-time-picker__dial-number"
                  data-inner={spot.inner || undefined}
                  data-selected={picked || undefined}
                  data-covered={covered || undefined}
                  style={
                    covered
                      ? ({ ...at(spot.angle), '--mo-comp-time-picker-hand-angle': `${hand.angle}deg` } as CSSProperties)
                      : at(spot.angle)
                  }
                  aria-hidden="true"
                >
                  {selecting === 'minute' ? twoDigits(n) : twelve ? n || 12 : n === 0 ? twoDigits(n) : n}
                </span>
              );
            })}
          </div>
        </>
      ) : (
        <div className="mo-time-picker__input">
          {fields.map((f, i) => (
            <span key={f.key} className="mo-time-picker__selector-part">
              {i === 1 && (
                <span className="mo-time-picker__separator" aria-hidden="true">
                  {separator}
                </span>
              )}
              <TextField
                label={f.label}
                hideLabel
                supporting={f.label}
                error={error?.field === i ? f.label : undefined}
                defaultValue={typed[i] ?? f.value}
                inputMode="numeric"
                maxLength={2}
                autoComplete="off"
                className="mo-time-picker__text-field"
                data-time-picker-input={i}
              />
            </span>
          ))}
          {period}
        </div>
      )}
      {error && (
        <p className="mo-time-picker__error" role="alert">
          {error.message}
        </p>
      )}

      <div className="mo-time-picker__actions">
        <IconButton
          icon={view !== 'input' ? 'keyboard' : kind === 'scroll' ? 'swipe_vertical' : 'schedule'}
          label={view !== 'input' ? texts.toInput : kind === 'scroll' ? texts.toScroll : texts.toDial}
          data-time-picker-action="mode"
        />
        {!inline && (
          <span className="mo-time-picker__actions-end">
            <Button kind="text" data-time-picker-action="cancel">
              {texts.cancel}
            </Button>
            <Button kind="text" data-time-picker-action="ok">
              {texts.ok}
            </Button>
          </span>
        )}
      </div>
    </Surface>
  );
}
