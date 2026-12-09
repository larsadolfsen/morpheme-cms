// What the start screen shows while it waits (App.tsx: the site's files; DashboardGrid.tsx: the person's dashboard from the Worker): the cards of
// the dashboard as skeletons (M3's *Skeleton loaders* pattern: placeholders that "hint at where content will appear once it's loaded"), in the
// dashboard's own grid, each with the span of its widget and as high as the widget draws on the demo's default dashboard, so the cards stand where
// the widgets come. Only as many as fill the window. Shown after --mo-comp-skeleton-delay (M3: a loading state is shown from 200ms), in CSS, counted
// from the first of the two waits, so the two make one skeleton; a quick load shows the title and nothing else. The widgets fade in on top
// (useSkeletonLeave).
import { useLayoutEffect, useRef, useState } from 'react';
import { defaultDashboard } from './dashboard.mjs';
import type { StoredDashboard } from './dashboard.mjs';
import { cmsWidgets } from './cmsWidgets';
import { spanClass } from './widgets';
import { SkeletonLoader, SkeletonRegion, useAtLeast } from './ui';
import { useSkeletonLeave } from './useSkeletonLeave';

// The height a widget's card draws on the demo's default dashboard (measured 9 Dec 2026), which is set by the width of its column: its text wraps. On a compact
// screen the one column is as wide as the window, and a card is as high as its widget draws it there; from medium, the heights are those of the column's width,
// as [widest column this height is for (px), height (rem)], the last one for any wider. An app's widget (not in the list) gets OTHER. `null`: the widget
// draws nothing on the demo's default dashboard, so it has no skeleton.
type Steps = [number, string][];
const COMPACT: Record<string, string> = { 'cms:continue': '5.75rem', 'cms:blog-rhythm': '7.75rem', 'cms:status': '6.5rem' };
const BY_WIDTH: Record<string, Steps | null> = {
  'cms:continue': [
    [160, '13.75rem'],
    [177, '11.25rem'],
    [205, '9.75rem'],
    [Infinity, '8.5rem'],
  ],
  'cms:unfinished': null,
  'cms:blog-rhythm': [
    [143, '11.75rem'],
    [160, '10.25rem'],
    [Infinity, '9rem'],
  ],
  'cms:status': [
    [143, '10.25rem'],
    [Infinity, '7.75rem'],
  ],
};
const OTHER = ['7.75rem', '9rem'];

/** The height of a card in a column this wide (px); null: no card. */
function heightOf(widget: string, medium: boolean, column: number): string | null {
  if (!medium) return widget in COMPACT ? COMPACT[widget]! : widget in BY_WIDTH ? null : OTHER[0]!;
  const steps = widget in BY_WIDTH ? BY_WIDTH[widget] : null;
  if (widget in BY_WIDTH) return steps ? steps.find(([max]) => column <= max)![1] : null;
  return OTHER[1]!;
}

// When the wait began, kept from the first skeleton to the second one that takes its place in the same commit (the new one renders while the old one is
// still mounted), so the 200 ms are counted once. A skeleton that starts with none mounted starts the count.
let since = 0;
let mounted = 0;

export default function StartLoading({ dashboard }: { dashboard?: StoredDashboard | null }) {
  const root = useRef<HTMLDivElement>(null);
  const medium = useAtLeast('medium');
  const [waited] = useState(() => {
    const now = performance.now();
    if (!mounted) since = now;
    return now - since;
  });
  useLayoutEffect(() => {
    mounted++;
    return () => void mounted--;
  }, []);
  const widgets = (dashboard ?? defaultDashboard(() => '')).widgets
    .map(({ widget }) => widget)
    .filter((w) => heightOf(w, medium, 0) !== null);
  const [heights, setHeights] = useState<string[] | null>(null);
  const [count, setCount] = useState(widgets.length);
  // Before the first paint: first each card gets the height its widget draws in a column this wide, then only the cards that start inside the window are kept
  // (none, when the dashboard's place is below it).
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
    <div
      ref={root}
      className="mo-editor-start-loading"
      style={{ animationDelay: `calc(var(--mo-comp-skeleton-delay) - ${Math.round(waited)}ms)` }}
    >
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
