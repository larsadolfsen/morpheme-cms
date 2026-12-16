import { useLayoutEffect, useRef } from 'react';
import Dialog from '@theme/ui/Dialog';
import IconButton from '@theme/ui/IconButton';
import Button from '@theme/ui/Button';
import TextField from '@theme/ui/TextField';
import { Svg } from '@morphemecms/cms/src/icon';
import { dayHeadline, dayName, monthName, monthOfDay, weekdaysOf, weeksOf } from '@theme/ui/dates';

export type DatePickerKind = 'docked' | 'modal';
export type DatePickerView = 'days' | 'months' | 'years' | 'input';

export type DatePickerTexts = {
  locale: string;
  select: string;
  selectRange: string;
  enter: string;
  enterRange: string;
  date: string;
  start: string;
  end: string;
  format: string;
  wrongFormat: string;
  notAllowed: string;
  endBeforeStart: string;
  previousMonth: string;
  nextMonth: string;
  previousYear: string;
  nextYear: string;
  chooseMonth: string;
  chooseYear: string;
  toInput: string;
  toCalendar: string;
  cancel: string;
  ok: string;
};

export type DatePickerState = {
  view: DatePickerView;
  month: string;
  start: string;
  end: string;
  focus: string;
  typed?: string[];
  error?: { field: number; message: string };
};

export type DatePickerContainerProps = DatePickerState & {
  kind?: DatePickerKind;
  range?: boolean;
  today: string;
  min?: string;
  max?: string;
  texts: DatePickerTexts;
  headlineId?: string;
  className?: string;
};

export function yearsOf(today: string, min = '', max = ''): number[] {
  const now = Number(today.slice(0, 4));
  const from = min ? Number(min.slice(0, 4)) : now - 100;
  const to = max ? Number(max.slice(0, 4)) : now + 50;
  return Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
}

function rangeOf(day: string, start: string, end: string): 'start' | 'end' | 'middle' | undefined {
  if (!start || !end || start === end) return undefined;
  if (day === start) return 'start';
  if (day === end) return 'end';
  return day > start && day < end ? 'middle' : undefined;
}

export default function DatePickerContainer({
  kind = 'docked',
  range = false,
  view,
  month,
  start,
  end,
  focus,
  typed = [],
  error,
  today,
  min = '',
  max = '',
  texts,
  headlineId,
  className,
}: DatePickerContainerProps) {
  const modal = kind === 'modal' || range;
  const { locale } = texts;
  const [year, monthNumber] = month.split('-');
  const shownYear = Number(year);
  const out = (day: string) => (!!min && day < min) || (!!max && day > max);
  const headline = range
    ? `${start ? dayHeadline(start, locale) : texts.start} – ${end ? dayHeadline(end, locale) : texts.end}`
    : start
      ? dayHeadline(start, locale)
      : texts.date;
  const years = yearsOf(today, min, max);
  const thisYear = Number(today.slice(0, 4));
  const pickedMonth = start ? monthOfDay(start) : '';

  const list = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const shown = list.current?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (list.current && shown) list.current.scrollTop = shown.offsetTop - (list.current.clientHeight - shown.offsetHeight) / 2;
  }, [view, month]);

  const days = (
    <table className="mo-date-picker__grid" role="grid" aria-label={monthName(month, locale)} data-date-picker-grid="">
      <thead>
        <tr>
          {weekdaysOf(locale).map((d) => (
            <th key={d.long} scope="col" abbr={d.long} className="mo-date-picker__weekday">
              {d.short}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeksOf(month, locale).map((week, w) => (
          <tr key={w}>
            {week.map((day, i) => {
              if (!day) return <td key={i} />;
              const picked = day === start || day === end;
              return (
                <td key={day} aria-selected={picked} data-range={rangeOf(day, start, end)} className="mo-date-picker__cell">
                  <button
                    type="button"
                    className="mo-date-picker__day"
                    data-day={day}
                    tabIndex={day === focus ? 0 : -1}
                    aria-label={dayName(day, locale)}
                    aria-current={day === today ? 'date' : undefined}
                    disabled={out(day)}
                  >
                    {Number(day.slice(8))}
                  </button>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );

  const yearList = (
    <div
      className={modal ? 'mo-date-picker__years' : 'mo-date-picker__menu'}
      role="listbox"
      aria-label={texts.chooseYear}
      ref={list}
      data-date-picker-list="years"
    >
      {years.map((y) => (
        <button
          key={y}
          type="button"
          role="option"
          className={modal ? 'mo-date-picker__year' : 'mo-date-picker__menu-item'}
          data-year={y}
          tabIndex={y === shownYear ? 0 : -1}
          aria-selected={y === shownYear}
          aria-current={y === thisYear ? 'date' : undefined}
        >
          {!modal && <Svg name="check" size={20} className="mo-date-picker__menu-check" />}
          {y}
        </button>
      ))}
    </div>
  );

  const monthList = (
    <div ref={list} className="mo-date-picker__menu" role="listbox" aria-label={texts.chooseMonth} data-date-picker-list="months">
      {Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, '0')}`).map((m) => (
        <button
          key={m}
          type="button"
          role="option"
          className="mo-date-picker__menu-item"
          data-month={m}
          tabIndex={m === month ? 0 : -1}
          aria-selected={m === month}
          aria-current={m === pickedMonth ? 'date' : undefined}
        >
          <Svg name="check" size={20} className="mo-date-picker__menu-check" />
          {monthName(m, locale, 'long')}
        </button>
      ))}
    </div>
  );

  const menuButton = (label: string, list: 'months' | 'years', name: string) => (
    <button
      type="button"
      className="mo-date-picker__menu-button"
      aria-label={`${name}: ${label}`}
      aria-expanded={view === list}
      data-date-picker-action={list}
      disabled={view !== 'days' && view !== list}
    >
      {label}
      <Svg name="keyboard_arrow_down" size={18} className="mo-date-picker__menu-button-icon" />
    </button>
  );

  const step = (action: string, icon: string, label: string) => (
    <IconButton icon={icon} label={label} data-date-picker-action={action} disabled={view !== 'days'} />
  );

  return (
    <Dialog
      className={['mo-date-picker', modal ? 'mo-date-picker__modal' : 'mo-is-docked', className].filter(Boolean).join(' ')}
      data-view={view}
      data-range={range || undefined}
    >
      {modal && (
        <div className="mo-date-picker__header">
          <p className="mo-date-picker__supporting-text">
            {view === 'input' ? (range ? texts.enterRange : texts.enter) : range ? texts.selectRange : texts.select}
          </p>
          <div className="mo-date-picker__headline-row">
            <h2 id={headlineId} className="mo-date-picker__headline" aria-live="polite">
              {headline}
            </h2>
            <IconButton
              icon={view === 'input' ? 'calendar_today' : 'edit'}
              label={view === 'input' ? texts.toCalendar : texts.toInput}
              data-date-picker-action="mode"
            />
          </div>
        </div>
      )}

      {view !== 'input' &&
        (modal ? (
          <div className="mo-date-picker__controls">
            {menuButton(monthName(month, locale), 'years', texts.chooseYear)}
            <span className="mo-date-picker__steps">
              {step('previous-month', 'keyboard_arrow_left', texts.previousMonth)}
              {step('next-month', 'keyboard_arrow_right', texts.nextMonth)}
            </span>
          </div>
        ) : (
          <div className="mo-date-picker__controls">
            <span className="mo-date-picker__steps">
              {step('previous-month', 'keyboard_arrow_left', texts.previousMonth)}
              {menuButton(monthName(`${year}-${monthNumber}`, locale, 'short'), 'months', texts.chooseMonth)}
              {step('next-month', 'keyboard_arrow_right', texts.nextMonth)}
            </span>
            <span className="mo-date-picker__steps">
              {step('previous-year', 'keyboard_arrow_left', texts.previousYear)}
              {menuButton(year, 'years', texts.chooseYear)}
              {step('next-year', 'keyboard_arrow_right', texts.nextYear)}
            </span>
          </div>
        ))}

      <div className="mo-date-picker__content">
        {view === 'days' && days}
        {view === 'years' && yearList}
        {view === 'months' && monthList}
        {view === 'input' && (
          <div className="mo-date-picker__input">
            {(range ? [texts.start, texts.end] : [texts.date]).map((label, i) => (
              <TextField
                key={label}
                label={label}
                placeholder={texts.format}
                supporting={error?.field === i ? undefined : texts.format}
                error={error?.field === i ? error.message : undefined}
                defaultValue={typed[i] ?? ''}
                inputMode="numeric"
                autoComplete="off"
                data-date-picker-input={i}
              />
            ))}
          </div>
        )}
      </div>

      <div className="mo-date-picker__actions">
        <Button kind="text" data-date-picker-action="cancel">
          {texts.cancel}
        </Button>
        <Button kind="text" data-date-picker-action="ok">
          {texts.ok}
        </Button>
      </div>
    </Dialog>
  );
}
