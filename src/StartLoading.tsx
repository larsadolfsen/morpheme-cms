import { useLayoutEffect, useRef, useState } from 'react';
import { defaultDashboard } from './editor/data/dashboard/dashboard.mjs';
import type { StoredDashboard } from './editor/data/dashboard/dashboard.mjs';
import { cmsWidgets } from './editor/screens/home/cmsWidgets';
import { sizeClass } from './editor/data/dashboard/widgets';
import SkeletonLoader, { SkeletonRegion } from '@theme/ui/SkeletonLoader';
import { useSkeletonLeave } from './editor/hooks/useSkeletonLeave';

const FULL_HEIGHT: Record<string, string> = { 'cms:continue': 'calc(6.25rem + 2 * var(--mo-comp-outlined-card-outline-width, 1px))' };

const sizeOf = (widget: string) => (widget.startsWith('cms:') ? cmsWidgets[widget.slice(4)]?.size : undefined);

export default function StartLoading({ dashboard }: { dashboard?: StoredDashboard | null }) {
  const root = useRef<HTMLDivElement>(null);
  const widgets = (dashboard ?? defaultDashboard(() => '')).widgets
    .map(({ widget }) => widget)
    .filter((w) => sizeOf(w) === 'small' || w in FULL_HEIGHT);
  const [count, setCount] = useState(widgets.length);
  useLayoutEffect(() => {
    const slots = [...(root.current?.querySelectorAll('.mo-editor-widget-slot') ?? [])];
    setCount(slots.filter((e) => e.getBoundingClientRect().top < innerHeight).length);
  }, []);
  useSkeletonLeave(root);
  return (
    <div ref={root} className="mo-editor-start-loading">
      <SkeletonRegion
        loading
        skeleton={
          <div className="mo-editor-widgets mo-editor-dashboard-grid">
            {widgets.slice(0, count).map((widget, i) => (
              <div key={i} className={`${sizeClass(sizeOf(widget))} mo-editor-widget-slot`}>
                <SkeletonLoader shape="rectangle" height={FULL_HEIGHT[widget] ?? '100%'} data-widget={widget} />
              </div>
            ))}
          </div>
        }
      />
    </div>
  );
}
