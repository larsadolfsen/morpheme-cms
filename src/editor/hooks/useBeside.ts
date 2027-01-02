import { useLayoutEffect, useRef } from 'react';

export type Place = { top: number; bottom: number; left: number; right: number };

/** Places a part beside a place in a page's frame: over or under it, whichever is asked for first and has room, and always inside the
 * frame. `docked` puts it at the bottom instead. */
export function useBeside(place: Place | null, frame: HTMLIFrameElement, first: 'above' | 'below', docked = false) {
  const part = useRef<HTMLDivElement>(null);
  const shown = !!place && place.bottom > 0 && place.top < frame.clientHeight;
  useLayoutEffect(() => {
    if (!shown || !part.current?.offsetParent) return;
    const { style, offsetWidth, offsetHeight, offsetParent } = part.current;
    const box = offsetParent.getBoundingClientRect();
    const page = frame.getBoundingClientRect();
    const scale = page.width / frame.offsetWidth;
    const gap = parseFloat(getComputedStyle(part.current).marginBlockStart);
    const room = { width: box.width - offsetWidth - 2 * gap, height: box.height - offsetHeight - 2 * gap };
    const middle = page.left - box.left + ((place.left + place.right) / 2) * scale;
    const sides = [place.top * scale - offsetHeight - 2 * gap, place.bottom * scale];
    if (first === 'below') sides.reverse();
    const top = docked ? undefined : sides.find((side) => side >= 0 && side <= room.height);
    style.left = `${Math.max(0, Math.min(docked ? room.width / 2 : middle - offsetWidth / 2 - gap, room.width))}px`;
    style.top = `${Math.max(0, top ?? room.height)}px`;
  });
  return { part, shown };
}
