import { indexAfterKey, indexAtScroll, loopCopies, placeIn, restingIndex } from '@theme/ui/scrollFieldValues';

export type ScrollFieldControlOptions = {
  onChange?: (list: HTMLElement, value: string, settled: boolean) => void;
  onEnter?: (list: HTMLElement, event: KeyboardEvent) => void;
  valueText?: (list: HTMLElement, value: string, label: string) => string | undefined;
  page?: (list: HTMLElement) => number;
};

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const itemsOf = (list: HTMLElement) => [...list.querySelectorAll<HTMLElement>('[data-scroll-field-item]')];
const countOf = (list: HTMLElement) => Number(list.dataset.scrollFieldCount) || 0;
const loops = (list: HTMLElement) => list.dataset.scrollFieldLooping !== undefined;
const copiesOf = (list: HTMLElement) => (loops(list) ? loopCopies : 1);

export const pitchOf = (list: HTMLElement): number => {
  const items = itemsOf(list);
  return items.length > 1 ? items[1].getBoundingClientRect().top - items[0].getBoundingClientRect().top : 0;
};

const indexOfValue = (list: HTMLElement) => {
  const items = itemsOf(list).slice(0, countOf(list));
  return Math.max(
    0,
    items.findIndex((i) => i.dataset.scrollFieldItem === list.dataset.scrollFieldValue),
  );
};

const restingOf = (list: HTMLElement) => (loops(list) ? restingIndex(indexOfValue(list), countOf(list)) : indexOfValue(list));

const going = new WeakMap<HTMLElement, number>();

export function scrollFieldTo(list: HTMLElement, instant = false) {
  const pitch = pitchOf(list);
  if (!pitch) return;
  const top = restingOf(list) * pitch;
  if (Math.abs(list.scrollTop - top) <= 1) return going.delete(list);
  going.set(list, top);
  list.scrollTo({ top, behavior: instant || reduced() ? 'instant' : 'smooth' });
}

export const scrollFieldsTo = (host: ParentNode, instant = false) =>
  host.querySelectorAll<HTMLElement>('[data-scroll-field-count]').forEach((list) => scrollFieldTo(list, instant));

export function placeScrollField(list: HTMLElement | null) {
  if (!list || list.dataset.scrollFieldPlaced !== undefined) return;
  const pitch = pitchOf(list);
  if (!pitch) return;
  list.dataset.scrollFieldPlaced = '';
  list.scrollTop = restingOf(list) * pitch;
}

function show(list: HTMLElement, value: string, options: ScrollFieldControlOptions, rest?: number) {
  const items = itemsOf(list);
  const count = countOf(list);
  list.dataset.scrollFieldValue = value;
  const selected = items.filter((i) => i.dataset.scrollFieldItem === value);
  items.forEach((item) => delete item.dataset.selected);
  const chosen = loops(list) ? (items[rest ?? restingOf(list)] ?? selected[0]) : selected[0];
  if (chosen) chosen.dataset.selected = '';
  const label = chosen?.textContent ?? value;
  const index = items.slice(0, count).findIndex((i) => i.dataset.scrollFieldItem === value);
  if (list.getAttribute('aria-valuemin') === '1' && list.getAttribute('aria-valuemax') === String(count))
    list.setAttribute('aria-valuenow', String(index + 1));
  else list.setAttribute('aria-valuenow', value);
  list.setAttribute('aria-valuetext', options.valueText?.(list, value, label) ?? label);
}

export function scrollFieldControl(host: HTMLElement, options: ScrollFieldControlOptions = {}): () => void {
  const listOf = (target: EventTarget | null) =>
    (target as HTMLElement | null)?.closest?.<HTMLElement>('[data-scroll-field-count]') ?? null;
  const own = (list: HTMLElement | null): list is HTMLElement => !!list && host.contains(list);

  const choose = (list: HTMLElement, index: number) => {
    const items = itemsOf(list);
    const value = items[placeIn(index, countOf(list), loops(list))]?.dataset.scrollFieldItem;
    if (value === undefined) return;
    const changed = value !== list.dataset.scrollFieldValue;
    show(list, value, options);
    scrollFieldTo(list);
    if (changed) options.onChange?.(list, value, true);
  };

  const settling = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>();
  const moved = new WeakSet<HTMLElement>();
  const onScroll = (e: Event) => {
    const list = listOf(e.target);
    if (!own(list) || list !== e.target) return;
    const goal = going.get(list);
    if (goal !== undefined) {
      clearTimeout(settling.get(list));
      if (Math.abs(list.scrollTop - goal) <= 1) going.delete(list);
      else
        return void settling.set(
          list,
          setTimeout(() => going.delete(list), 300),
        );
    }
    const pitch = pitchOf(list);
    const count = countOf(list);
    const place = indexAtScroll(list.scrollTop, pitch, count * copiesOf(list));
    const index = placeIn(place, count, loops(list));
    const value = itemsOf(list)[index]?.dataset.scrollFieldItem;
    if (value !== undefined && value !== list.dataset.scrollFieldValue) {
      moved.add(list);
      show(list, value, options, place);
      options.onChange?.(list, value, false);
    }
    clearTimeout(settling.get(list));
    settling.set(
      list,
      setTimeout(() => {
        if (loops(list) && pitch && (place < count || place >= count * 2)) {
          list.style.scrollSnapType = 'none';
          list.scrollTop = restingOf(list) * pitch;
          requestAnimationFrame(() => (list.style.scrollSnapType = ''));
        }
        if (moved.delete(list)) options.onChange?.(list, list.dataset.scrollFieldValue ?? '', true);
      }, 150),
    );
  };
  host.addEventListener('scroll', onScroll, true);

  let dragged = false;
  let grab: { list: HTMLElement; y: number; top: number } | undefined;
  const onDown = (e: PointerEvent) => {
    const list = listOf(e.target);
    if (!own(list) || e.pointerType !== 'mouse' || e.button !== 0) return;
    grab = { list, y: e.clientY, top: list.scrollTop };
    dragged = false;
  };
  const onMove = (e: PointerEvent) => {
    if (!grab) return;
    const dy = e.clientY - grab.y;
    if (!dragged && Math.abs(dy) < 4) return;
    if (!dragged) {
      dragged = true;
      grab.list.style.scrollSnapType = 'none';
      grab.list.setPointerCapture(e.pointerId);
    }
    grab.list.scrollTop = grab.top - dy;
  };
  const release = () => {
    if (!grab) return;
    const { list } = grab;
    grab = undefined;
    list.style.scrollSnapType = '';
    if (dragged) {
      scrollFieldTo(list);
      setTimeout(() => (dragged = false), 0);
    }
  };
  host.addEventListener('pointerdown', onDown);
  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerup', release);
  host.addEventListener('pointercancel', release);

  const onClick = (e: MouseEvent) => {
    const item = (e.target as HTMLElement).closest<HTMLElement>('[data-scroll-field-item]');
    const list = listOf(item);
    if (!item || !own(list) || dragged) return;
    list.focus({ preventScroll: true });
    choose(list, Number(item.dataset.scrollFieldPlace));
  };
  host.addEventListener('click', onClick);

  const onKey = (e: KeyboardEvent) => {
    const list = listOf(e.target);
    if (!own(list) || list !== e.target) return;
    if (e.key === 'Enter') return e.isComposing ? undefined : options.onEnter?.(list, e);
    const index = indexAfterKey(e.key, indexOfValue(list), countOf(list), loops(list), options.page?.(list) ?? 5);
    if (index === undefined) return;
    e.preventDefault();
    choose(list, index);
  };
  host.addEventListener('keydown', onKey);

  return () => {
    host.removeEventListener('scroll', onScroll, true);
    host.removeEventListener('pointerdown', onDown);
    host.removeEventListener('pointermove', onMove);
    host.removeEventListener('pointerup', release);
    host.removeEventListener('pointercancel', release);
    host.removeEventListener('click', onClick);
    host.removeEventListener('keydown', onKey);
  };
}
