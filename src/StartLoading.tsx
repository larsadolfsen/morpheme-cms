import { useLayoutEffect, useRef, useState } from 'react';
import { defaultDashboard } from './dashboard.mjs';
import type { StoredDashboard } from './dashboard.mjs';
import { cmsWidgets } from './cmsWidgets';
import { spanClass } from './widgets';
import { SkeletonLoader, SkeletonRegion, useAtLeast } from './ui';
import { useSkeletonLeave } from './useSkeletonLeave';

type Steps = [number, string][];
const COMPACT: Record<string, string> = { 'cms:continue': '5.75rem', 'cms:blog-rhythm': '7.75rem', 'cms:status': '6.5rem' };
const BY_WIDTH: Record<string, Steps | null> = {
  'cms:continue': [
    [150, '13.75rem'],
    [162, '12.5rem'],
    [176, '11.25rem'],
    [215, '9.75rem'],
    [Infinity, '8.5rem'],
  ],
  'cms:unfinished': null,
  'cms:blog-rhythm': [
    [143, '10.25rem'],
    [Infinity, '9rem'],
  ],
  'cms:status': [
    [143, '10.25rem'],
    [Infinity, '7.75rem'],
  ],
};
const OTHER = ['7.75rem', '9rem'];

function heightOf(widget: string, medium: boolean, column: number): string | null {
  if (!medium) return widget in COMPACT ? COMPACT[widget]! : widget in BY_WIDTH ? null : OTHER[0]!;
  const steps = widget in BY_WIDTH ? BY_WIDTH[widget] : null;
  if (widget in BY_WIDTH) return steps ? steps.find(([max]) => column <= max)![1] : null;
  return OTHER[1]!;
}

export default function StartLoading({ dashboard }: { dashboard?: StoredDashboard | null }) {
  const root = useRef<HTMLDivElement>(null);
  const medium = useAtLeast('medium');
  const widgets = (dashboard ?? defaultDashboard(() => '')).widgets
    .map(({ widget }) => widget)
    .filter((w) => heightOf(w, medium, 0) !== null);
  const [heights, setHeights] = useState<string[] | null>(null);
  const [count, setCount] = useState(widgets.length);
  useLayoutEffect(() => {
    const slots = [...(root.current?.querySelectorAll('.mo-editor-widget-slot') ?? [])];
    setHeights(widgets.map((widget, i) => heightOf(widget, medium, slots[i]?.getBoundingClientRect().width ?? 0) ?? ''));
  }, []);
  useLayoutEffect(() => {
    if (!heights) return;
    const slots = [...(root.current?.querySelectorAll('.mo-editor-widget-slot') ?? [])];
    setCount(slots.filter((e) => e.getBoundingClientRect().top < innerHeight).length);
  }, [heights]);
  useSkeletonLeave(root);
  return (
    <div ref={root} className="mo-editor-start-loading">
      <SkeletonRegion
        loading
        skeleton={
          <div className="mo-staggered-grid mo-editor-dashboard-grid">
            {widgets.slice(0, count).map((widget, i) => (
              <div
                key={i}
                className={`${spanClass(widget.startsWith('cms:') ? cmsWidgets[widget.slice(4)]?.span : undefined)} mo-editor-widget-slot`}
              >
                <SkeletonLoader shape="rectangle" height={heights?.[i] ?? heightOf(widget, medium, 0) ?? ''} data-widget={widget} />
              </div>
            ))}
          </div>
        }
      />
    </div>
  );
}
