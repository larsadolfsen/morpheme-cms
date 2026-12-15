export function caretScrollStep({ rectTop, rectBottom, top, bottom, margin = 8 }) {
  const room = bottom - top - 2 * margin;
  if (rectBottom - rectTop > room) return rectBottom < top || rectTop > bottom ? Math.round(rectTop - top - margin) : 0;
  if (rectTop < top + margin) return Math.round(rectTop - top - margin);
  if (rectBottom > bottom - margin) return Math.round(rectBottom - bottom + margin);
  return 0;
}
