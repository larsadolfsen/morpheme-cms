import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { clamp, swatchEdge, thumb } from './color';
import { drag } from '../drag';
import { ring } from '../ring';
import { contrast } from '../../../../lib/colors';
import { Icon as MaterialIcon } from '../../../icon';

export function ColorWheel({
  edge,
  middle,
  dots,
  label,
  valueText,
  disabled = false,
  onMove,
  onMoveDot,
  onMoveStart,
  onMoveEnd,
}: {
  edge: string[];
  middle: string;
  dots: { x: number; y: number; color: string; locked?: boolean; label?: string }[];
  label: string;
  valueText: string;
  disabled?: boolean;
  onMove: (x: number, y: number) => void;
  onMoveDot?: (dot: number, x: number, y: number) => void;
  onMoveStart?: (dot: number) => void;
  onMoveEnd?: () => void;
}) {
  const free = !!onMoveDot;
  const held = useRef(0);
  const [first] = dots;
  const stepOf = (dot: { x: number; y: number }, e: KeyboardEvent): [number, number] | undefined => {
    const step = ({ ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] } as Record<string, number[]>)[e.key];
    if (!step || disabled) return;
    e.preventDefault();
    const a = Math.atan2(dot.x, -dot.y) + (step[0] * Math.PI) / 180;
    const r = clamp(Math.hypot(dot.x, dot.y) + step[1]);
    return [r * Math.sin(a), -r * Math.cos(a)];
  };
  const keys = (e: KeyboardEvent) => {
    const to = stepOf(first, e);
    if (to) onMove(...to);
  };
  const dotKeys = (i: number) => (e: KeyboardEvent) => {
    const to = stepOf(dots[i], e);
    if (to) {
      onMoveStart?.(i);
      onMoveDot?.(i, ...to);
      onMoveEnd?.();
    }
  };
  const handlers = disabled
    ? {}
    : free
      ? (() => {
          const at = drag((x, y) => onMoveDot?.(held.current, x * 2 - 1, y * 2 - 1));
          return {
            onPointerDown: (e: PointerEvent<HTMLElement>) => {
              const box = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - box.left) / box.width) * 2 - 1;
              const y = ((e.clientY - box.top) / box.height) * 2 - 1;
              held.current = dots.reduce(
                (best, d, i) => (Math.hypot(d.x - x, d.y - y) < Math.hypot(dots[best].x - x, dots[best].y - y) ? i : best),
                0,
              );
              onMoveStart?.(held.current);
              at.onPointerDown(e);
            },
            onPointerMove: at.onPointerMove,
            onPointerUp: () => onMoveEnd?.(),
            onPointerCancel: () => onMoveEnd?.(),
          };
        })()
      : drag((x, y) => onMove(x * 2 - 1, y * 2 - 1));
  const angle = Math.atan2(first.x, -first.y);
  return (
    <div
      {...(free
        ? { role: 'group' }
        : {
            role: 'slider',
            tabIndex: 0,
            'aria-valuemin': 0,
            'aria-valuemax': 360,
            'aria-valuenow': Math.round(((angle * 180) / Math.PI + 360) % 360),
            'aria-valuetext': valueText,
          })}
      aria-label={label}
      aria-disabled={disabled || undefined}
      className={`mo-editor-wheel ${swatchEdge} ${free ? 'mo-editor-drag-free' : ring}`}
      style={{ background: `radial-gradient(closest-side, ${middle}, transparent), conic-gradient(${[...edge, edge[0]].join(', ')})` }}
      {...handlers}
      onKeyDown={free ? undefined : keys}
    >
      {dots.map((dot, i) => (
        <span
          key={i}
          {...(free && {
            role: 'slider',
            tabIndex: 0,
            'aria-label': dot.label,
            'aria-valuemin': 0,
            'aria-valuemax': 360,
            'aria-valuenow': Math.round(((Math.atan2(dot.x, -dot.y) * 180) / Math.PI + 360) % 360),
            'aria-valuetext': dot.color,
            onKeyDown: dotKeys(i),
          })}
          className={`${thumb} mo-editor-wheel-dot ${i ? 'mo-editor-wheel-dot-small' : 'mo-editor-wheel-dot-large'} ${free ? 'mo-editor-wheel-dot-focus' : ''}`}
          style={{
            left: `${(dot.x + 1) * 50}%`,
            top: `${(dot.y + 1) * 50}%`,
            zIndex: dots.length - i,
            background: dot.color,
            color: contrast(dot.color, '#000000') >= contrast(dot.color, '#ffffff') ? '#000000' : '#ffffff',
          }}
        >
          {dot.locked && <MaterialIcon name="lock" size={i ? 12 : 16} aria-hidden="true" />}
        </span>
      ))}
    </div>
  );
}
