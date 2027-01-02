import type { MouseEvent, ReactNode } from 'react';
import { SiteToolbar } from '../../themeUi';
import { useBeside, type Place } from '../hooks/useBeside';
import { usePageEvent } from '../hooks/usePageEvent';

/** The actions of what is selected on the page, in a floating toolbar beside it. `onScroll` hears that the page scrolls. */
export function PageToolbar({
  place,
  frame,
  label,
  docked,
  hidden,
  onScroll,
  children,
}: {
  place: Place | null;
  frame: HTMLIFrameElement;
  label: string;
  docked?: boolean;
  hidden?: boolean;
  onScroll?: () => void;
  children: ReactNode;
}) {
  const { part, shown } = useBeside(place, frame, 'above', docked);
  usePageEvent(frame, 'scroll', onScroll);
  if (!shown) return null;
  return (
    <SiteToolbar
      ref={part}
      label={label}
      kind="floating"
      style={{ position: 'absolute', margin: 'var(--mo-ref-space-200)', visibility: hidden ? 'hidden' : undefined }}
      onMouseDown={(e: MouseEvent) => e.preventDefault()}
    >
      {children}
    </SiteToolbar>
  );
}
