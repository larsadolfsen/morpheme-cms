import type { MouseEvent, ReactNode } from 'react';
import { SiteToolbar } from '../../themeUi';
import { useAtLeast } from '../hooks/useAtLeast';
import { useBeside, type Place } from '../hooks/useBeside';

/** The actions of what is selected on the page, in a floating toolbar beside it. */
export function PageToolbar({
  place,
  frame,
  label,
  children,
}: {
  place: Place | null;
  frame: HTMLIFrameElement;
  label: string;
  children: ReactNode;
}) {
  const beside = useAtLeast('medium');
  const { part, shown } = useBeside(place, frame, 'above', !beside);
  if (!shown) return null;
  return (
    <SiteToolbar
      ref={part}
      label={label}
      kind="floating"
      style={{ position: 'absolute', margin: 'var(--mo-ref-space-200)' }}
      onMouseDown={(e: MouseEvent) => e.preventDefault()}
    >
      {children}
    </SiteToolbar>
  );
}
