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

// The height a widget's card draws on the demo's default dashboard (measured 9 Dec 2026 at 390 px, a phone, and at 1280 px, from 600 dp), as [compact, medium and up].
// A widget not in the list (an app's) gets OTHER. `null`: the widget draws nothing on the demo's default dashboard, so it has no skeleton.
const HEIGHTS: Record<string, [string, string] | null> = {
  'cms:continue': ['5.75rem', '11.25rem'],
  'cms:unfinished': null,
  'cms:blog-rhythm': ['7.75rem', '9rem'],
  'cms:status': ['6.5rem', '7.75rem'],
};
const OTHER: [string, string] = ['7.75rem', '9rem'];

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
  const cards = (dashboard ?? defaultDashboard(() => '')).widgets.flatMap(({ widget }) => {
    const heights = widget in HEIGHTS ? HEIGHTS[widget] : OTHER;
    return heights
      ? [{ widget, height: heights[medium ? 1 : 0], span: widget.startsWith('cms:') ? cmsWidgets[widget.slice(4)]?.span : undefined }]
      : [];
  });
  const [count, setCount] = useState(cards.length);
  // Before the first paint: only the cards that start inside the window are kept (none, when the dashboard's place is below it).
  useLayoutEffect(() => {
    const slots = [...(root.current?.querySelectorAll('.mo-editor-widget-slot') ?? [])];
    setCount(slots.filter((e) => e.getBoundingClientRect().top < innerHeight).length);
  }, []);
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
            {cards.slice(0, count).map(({ widget, height, span }, i) => (
              <div key={i} className={`${spanClass(span)} mo-editor-widget-slot`}>
                <SkeletonLoader shape="rectangle" height={height} data-widget={widget} />
              </div>
            ))}
          </div>
        }
      />
    </div>
  );
}
