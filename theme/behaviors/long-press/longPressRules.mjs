export const MOVE = 10;

export const HOLD = 500;

export const canPress = (pointerType, isPrimary) => pointerType !== 'mouse' && !!isPrimary;

export const isTap = (pointerType) => pointerType === 'touch' || pointerType === 'pen';

export const secondFinger = (pointerType, isPrimary, pressing) => pointerType !== 'mouse' && !isPrimary && !!pressing;

export const movedAway = (start, x, y) => !!start && Math.hypot(x - start.x, y - start.y) > MOVE;

export function clickAfter(fired, tapToo) {
  if (fired) return 'swallow';
  return tapToo ? 'select' : 'pass';
}

export function edgeScroll(y, top, bottom, edge = 72, max = 16) {
  if (y < top + edge) return -Math.min(max, (Math.max(0, top + edge - y) / edge) * max);
  if (y > bottom - edge) return Math.min(max, (Math.max(0, y - (bottom - edge)) / edge) * max);
  return 0;
}
