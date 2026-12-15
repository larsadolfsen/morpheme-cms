import type {
  TimePickerFormat,
  TimePickerKind,
  TimePickerOrientation,
  TimePickerState,
  TimePickerTexts,
} from '@theme/ui/TimePickerContainer';
import { timeFromTyped, timeOf, timeString, timeTyped, twoDigits } from '@theme/ui/dates';
import { fieldAfterArrow, hourOfShown, pageOf, shownHour, type ScrollField } from '@theme/ui/scrollTime';
import { scrollFieldControl, scrollFieldsTo } from '@theme/ui/scrollFieldControl';

const load = () => Promise.all([import('react'), import('react-dom'), import('react-dom/client'), import('@theme/ui/TimePickerContainer')]);
let loading: ReturnType<typeof load> | undefined;
const drawing = () => (loading ??= load());

let opened = 0;

export default function timePicker() {
  document.querySelectorAll<HTMLElement>('[data-time-picker]').forEach(timePickerField);
}

export function timePickerField(field: HTMLElement) {
  if (field.dataset.timePickerReady !== undefined) return;
  field.dataset.timePickerReady = '';
  const {
    texts,
    timeFormat,
    orientation,
    kind = 'dial',
    inline = false,
  } = JSON.parse(field.dataset.timePicker!) as {
    texts: TimePickerTexts;
    timeFormat?: TimePickerFormat;
    orientation?: TimePickerOrientation;
    kind?: TimePickerKind;
    inline?: boolean;
  };
  const home = kind === 'scroll' ? 'scroll' : 'dial';
  const { locale } = texts;
  const twelve = timeFormat === '12h';
  const turned = matchMedia('(orientation: landscape) and (max-height: 30rem)');
  const shape = () => ({ timeFormat, kind, inline, orientation: orientation ?? (turned.matches ? 'horizontal' : 'vertical') }) as const;
  const text = field.querySelector<HTMLInputElement>('[data-time-picker-text]');
  const textField = text?.closest<HTMLElement>('.mo-text-field');
  const opener = field.querySelector<HTMLButtonElement>('[data-time-picker-open]');
  const input = field.querySelector<HTMLInputElement>('[data-time-picker-value]')!;
  const dialog = field.querySelector<HTMLDialogElement>('[data-time-picker-dialog]')!;
  const headlineId = `time-picker-headline-${++opened}`;

  let state: TimePickerState;
  let root: import('react-dom/client').Root | undefined;

  field.addEventListener('pointerover', () => drawing(), { once: true });
  field.addEventListener('focusin', () => drawing(), { once: true });

  async function render(focus?: 'dial' | 'input' | 'scroll', instant = false) {
    const [react, reactDom, client, container] = await drawing();
    root ??= client.createRoot(dialog);
    reactDom.flushSync(() => root!.render(react.createElement(container.default, { ...state, ...shape(), texts, headlineId })));
    if (focus === 'dial') dialog.querySelector<HTMLElement>('[data-time-picker-dial]')?.focus();
    if (focus === 'scroll') dialog.querySelector<HTMLElement>('[data-time-picker-scroll]')?.focus({ preventScroll: true });
    if (focus === 'input') dialog.querySelector<HTMLInputElement>('[data-time-picker-input]')?.select();
    scrollTo(instant);
  }

  const valueOf = (name: ScrollField) => (name === 'hour' ? shownHour(state.hour, twelve) : state.minute);
  function scrollTo(instant = false) {
    if (state.view === 'scroll') scrollFieldsTo(dialog, instant);
  }

  const start = (): TimePickerState => {
    const now = new Date();
    const { hour, minute } = timeOf(input.value) ?? { hour: now.getHours(), minute: 0 };
    return { view: home, selecting: 'hour', hour, minute };
  };

  async function open() {
    if (dialog.open) return;
    state = start();
    await render(undefined, true);
    dialog.setAttribute('aria-labelledby', headlineId);
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
    opener?.setAttribute('aria-expanded', 'true');
    scrollTo(true);
    dialog.querySelector<HTMLElement>('[data-time-picker-dial], [data-time-picker-scroll]')?.focus({ preventScroll: true });
  }

  function close() {
    if (!dialog.open) return;
    dialog.close();
    dialog.removeAttribute('aria-labelledby');
    document.documentElement.style.overflow = '';
    opener?.setAttribute('aria-expanded', 'false');
    opener?.focus();
  }

  function write(time: string) {
    if (input.value !== time) {
      input.value = time;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (text) text.value = time ? timeTyped(time, locale, twelve) : '';
    mark(false);
  }

  const commit = () => inline && write(timeString(state.hour, state.minute));

  function mark(wrong: boolean) {
    textField?.classList.toggle('mo-is-error', wrong);
    if (wrong) text?.setAttribute('aria-invalid', 'true');
    else text?.removeAttribute('aria-invalid');
  }

  function set(value: number, focus?: 'dial') {
    const half = state.hour >= 12 ? 12 : 0;
    const hour = twelve ? half + (((value % 12) + 12) % 12) : (value + 24) % 24;
    state = state.selecting === 'hour' ? { ...state, hour } : { ...state, minute: (value + 60) % 60 };
    void render(focus);
  }

  function typedTime(): string | null {
    const typed = [...dialog.querySelectorAll<HTMLInputElement>('[data-time-picker-input]')].map((i) => i.value.trim());
    const [h, m] = typed.map((t) => (/^\d{1,2}$/.test(t) ? Number(t) : NaN));
    const wrong = !(twelve ? h >= 1 && h <= 12 : h <= 23) ? 0 : !(m <= 59) ? 1 : -1;
    if (wrong >= 0) {
      state = { ...state, typed, error: { field: wrong, message: twelve ? texts.wrong12 : texts.wrong } };
      void render();
      return null;
    }
    return timeString(twelve ? (h % 12) + (state.hour >= 12 ? 12 : 0) : h, m);
  }

  function done() {
    if (state.view === 'input') {
      const time = typedTime();
      if (time === null) return;
      write(time);
      return close();
    }
    write(timeString(state.hour, state.minute));
    close();
  }

  opener?.addEventListener('click', () => void open());

  text?.addEventListener('change', () => {
    const typed = text.value.trim();
    if (!typed) return write('');
    const time = timeFromTyped(typed, twelve ? [texts.am, texts.pm] : undefined);
    if (time) write(time);
    else mark(true);
  });

  dialog.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target === dialog) return close();
    const action = target.closest<HTMLElement>('[data-time-picker-action]')?.dataset.timePickerAction;
    if (action === 'hour' || action === 'minute') {
      state = { ...state, selecting: action };
      return void render();
    }
    if (action === 'am' || action === 'pm') {
      const typed =
        state.view === 'input' ? [...dialog.querySelectorAll<HTMLInputElement>('[data-time-picker-input]')].map((i) => i.value) : undefined;
      state = { ...state, hour: (state.hour % 12) + (action === 'pm' ? 12 : 0), typed: typed ?? state.typed };
      commit();
      return void render();
    }
    if (action === 'mode') {
      state =
        state.view !== 'input'
          ? {
              ...state,
              view: 'input',
              error: undefined,
              typed: [twoDigits(twelve ? state.hour % 12 || 12 : state.hour), twoDigits(state.minute)],
            }
          : { ...state, view: home, selecting: 'hour', error: undefined };
      return void render(state.view === 'input' ? 'input' : home === 'scroll' ? 'scroll' : 'dial', true);
    }
    if (action === 'cancel') return close();
    if (action === 'ok') return done();
  });

  scrollFieldControl(dialog, {
    onChange: (list, value, settled) => {
      const name = list.dataset.timePickerScroll as ScrollField | undefined;
      if (!name || state.view !== 'scroll') return;
      const n = Number(value);
      state = name === 'hour' ? { ...state, hour: hourOfShown(n, twelve, state.hour >= 12) } : { ...state, minute: n };
      if (!settled) return;
      commit();
      void render();
    },
    valueText: (list, value) => {
      const name = list.dataset.timePickerScroll as ScrollField | undefined;
      return name === 'hour' && twelve ? `${value} ${state.hour >= 12 ? texts.pm : texts.am}` : twoDigits(Number(value));
    },
    page: (list) => pageOf(list.dataset.timePickerScroll as ScrollField),
    onEnter: (_list, e) => {
      e.preventDefault();
      if (!inline) done();
    },
  });

  function valueAt(dial: HTMLElement, e: PointerEvent): number {
    const box = dial.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;
    const angle = (Math.atan2(x, -y) * 180) / Math.PI + 360;
    if (state.selecting === 'minute') return Math.round(angle / 6) % 60;
    const number = dial.querySelector<HTMLElement>('.mo-time-picker__dial-number');
    const knob = number?.offsetWidth ?? 48;
    const inner = !twelve && Math.hypot(x, y) < box.width / 2 - knob * 0.875;
    return (Math.round(angle / 30) % 12) + (inner ? 12 : 0);
  }

  let dragging = false;
  dialog.addEventListener('pointerdown', (e) => {
    const dial = (e.target as HTMLElement).closest<HTMLElement>('[data-time-picker-dial]');
    if (!dial) return;
    e.preventDefault();
    dragging = true;
    dial.setPointerCapture(e.pointerId);
    set(valueAt(dial, e), 'dial');
  });
  dialog.addEventListener('pointermove', (e) => {
    const dial = (e.target as HTMLElement).closest<HTMLElement>('[data-time-picker-dial]');
    if (dragging && dial) set(valueAt(dial, e));
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (state.selecting === 'hour') {
      state = { ...state, selecting: 'minute' };
      void render('dial');
    }
  };
  dialog.addEventListener('pointerup', endDrag);
  dialog.addEventListener('pointercancel', () => (dragging = false));

  dialog.addEventListener('keydown', (e) => {
    const target = e.target as HTMLElement;
    if (target.matches('[data-time-picker-dial]')) {
      const value = state.selecting === 'hour' ? state.hour : state.minute;
      const big = state.selecting === 'hour' ? 6 : 5;
      const top = state.selecting === 'hour' ? 23 : 59;
      const to: Record<string, number> = {
        ArrowUp: value + 1,
        ArrowRight: value + 1,
        ArrowDown: value - 1,
        ArrowLeft: value - 1,
        PageUp: value + big,
        PageDown: value - big,
        Home: 0,
        End: top,
      };
      if (e.key in to) {
        e.preventDefault();
        set(to[e.key], 'dial');
      } else if (e.key === 'Enter' && state.selecting === 'hour') {
        e.preventDefault();
        state = { ...state, selecting: 'minute' };
        void render('dial');
      }
      return;
    }
    const scroller = target.closest<HTMLElement>('[data-time-picker-scroll]');
    if (scroller && state.view === 'scroll') {
      const sideways = fieldAfterArrow(scroller.dataset.timePickerScroll as ScrollField, e.key);
      if (sideways) {
        e.preventDefault();
        dialog.querySelector<HTMLElement>(`[data-time-picker-scroll="${sideways}"]`)?.focus({ preventScroll: true });
      }
    }
  });

  dialog.addEventListener('input', (e) => {
    const field = e.target as HTMLInputElement;
    if (!field.matches('[data-time-picker-input]')) return;
    field.value = field.value.replace(/\D/g, '').slice(0, 2);
    if (field.dataset.timePickerInput === '0' && field.value.length === 2)
      dialog.querySelector<HTMLInputElement>('[data-time-picker-input="1"]')?.select();
  });

  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });

  if (inline) {
    state = start();
    void drawing().then(() => render(undefined, true));
  }
}
