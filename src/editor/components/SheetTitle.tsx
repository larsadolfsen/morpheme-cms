import { useRef, useState, useEffect, type PointerEvent } from 'react';
import { drag } from './drag';
import { motionTiming } from '../../../lib/motion';
import { atLeast } from '../../../lib/breakpoints.mjs';
import { SiteBottomSheetHeader } from '../../themeUi';
import { t } from '../../i18n';

export function SheetTitle({ title, onClose }: { title: string; onClose: () => void }) {
  const top = useRef<HTMLDivElement>(null);
  const [tall, setTall] = useState(false);
  const drag = useRef<{
    id: number;
    y: number;
    last: number;
    at: number;
    v: number;
    from: number;
    small: number;
    big: number;
    moved: boolean;
  } | null>(null);
  const dragged = useRef(false);
  const sheetOf = () => top.current?.closest('dialog') ?? null;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const settle = (sheet: HTMLDialogElement, big: boolean) => {
    sheet.toggleAttribute('data-tall', big);
    sheet.style.removeProperty('height');
    sheet.style.removeProperty('max-height');
    sheet.style.removeProperty('transform');
    sheet.style.removeProperty('transition');
    setTall(big);
  };
  useEffect(() => {
    const sheet = sheetOf();
    if (!sheet) return;
    const reset = () => settle(sheet, false);
    sheet.addEventListener('close', reset);
    return () => sheet.removeEventListener('close', reset);
  }, []);
  const heights = (sheet: HTMLDialogElement) => {
    const was = sheet.hasAttribute('data-tall');
    sheet.toggleAttribute('data-tall', false);
    const small = sheet.offsetHeight;
    sheet.toggleAttribute('data-tall', true);
    const big = sheet.offsetHeight;
    sheet.toggleAttribute('data-tall', was);
    return { small, big, now: was ? big : small };
  };
  const glide = (sheet: HTMLDialogElement, to: number, small: number, big: number) => {
    const done = () => (to ? settle(sheet, to === big && big > small) : (onClose(), settle(sheet, false)));
    if (reduced()) return done();
    const { duration, easing } = motionTiming('spatial');
    sheet.style.transition = `height ${duration}ms ${easing}, transform ${duration}ms ${easing}`;
    sheet.style.height = `${to || small}px`;
    sheet.style.transform = to ? 'none' : `translateY(${small}px)`;
    setTimeout(done, duration);
  };
  const toggle = () => {
    const sheet = sheetOf();
    if (!sheet) return;
    const { small, big, now } = heights(sheet);
    if (big <= small) return;
    sheet.style.maxHeight = 'none';
    sheet.style.height = `${now}px`;
    void sheet.offsetHeight;
    glide(sheet, tall ? small : big, small, big);
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest('button:not([data-bottom-sheet-handle])') || matchMedia(atLeast('medium')).matches) return;
    drag.current = { id: e.pointerId, y: e.clientY, last: e.clientY, at: e.timeStamp, v: 0, from: 0, small: 0, big: 0, moved: false };
    dragged.current = false;
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const sheet = sheetOf();
    if (!d || d.id !== e.pointerId || !sheet) return;
    const dy = e.clientY - d.y;
    if (!d.moved) {
      if (Math.abs(dy) < 6) return;
      const { small, big, now } = heights(sheet);
      Object.assign(d, { moved: true, from: now, small, big });
      dragged.current = true;
      top.current?.setPointerCapture(e.pointerId);
      sheet.style.transition = 'none';
      sheet.style.maxHeight = 'none';
    }
    d.v = (e.clientY - d.last) / Math.max(1, e.timeStamp - d.at);
    d.last = e.clientY;
    d.at = e.timeStamp;
    const high = d.from - dy;
    const height = high > d.big ? d.big + (high - d.big) / 4 : Math.max(high, d.small);
    sheet.style.height = `${height}px`;
    sheet.style.transform = high < d.small ? `translateY(${d.small - high}px)` : 'none';
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    const sheet = sheetOf();
    if (!d?.moved || d.id !== e.pointerId || !sheet) return;
    const high = d.from - (e.clientY - d.y);
    const { small, big } = d;
    const fast = Math.abs(d.v) > 0.5 && e.timeStamp - d.at < 100;
    let to: number;
    if (fast && d.v > 0) to = high > small + 1 ? small : 0;
    else if (fast) to = big > small ? big : small;
    else if (high < small) to = high < small * 0.7 ? 0 : small;
    else to = big > small && high - small > (big - small) / 2 ? big : small;
    glide(sheet, to, small, big);
  };

  return (
    <div
      ref={top}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      className="mo-keep mo-editor-sheet-handle"
    >
      <SiteBottomSheetHeader
        headline={title}
        closeLabel={t.common.close}
        handleLabel={tall ? t.common.sheetSmaller : t.common.sheetTaller}
        onHandle={() => !dragged.current && toggle()}
        onClose={onClose}
      />
    </div>
  );
}
