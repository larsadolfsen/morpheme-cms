import { useEffect, type MouseEvent, type ReactNode } from 'react';
import { SiteToolbar } from '../../themeUi';
import { useBeside, type Place } from '../hooks/useBeside';

/** The actions of what is selected on the page, in a floating toolbar beside it. `onScroll` hears that the page scrolls. */
export function PageToolbar({
  place,
  frame,
  label,
  docked,
  onScroll,
  children,
}: {
  place: Place | null;
  frame: HTMLIFrameElement;
  label: string;
  docked?: boolean;
  onScroll?: () => void;
  children: ReactNode;
}) {
  const { part, shown } = useBeside(place, frame, 'above', docked);
  useEffect(() => {
    if (!onScroll) return;
    const page = frame.contentDocument!;
    page.addEventListener('scroll', onScroll, { passive: true });
    return () => page.removeEventListener('scroll', onScroll);
  }, [frame, onScroll]);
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
