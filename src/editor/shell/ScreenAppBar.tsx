import type { ReactNode } from 'react';
import { SiteAppBar } from '../../themeUi';
import { useScrollClearance } from '../hooks/useScrollClearance';
import type { TopAppBarProgress, TopAppBarScrollBehavior } from '@theme/ui/TopAppBar';

export function ScreenAppBar({
  children,
  progress,
  scrollBehavior = 'HideOnScroll',
}: {
  children: ReactNode;
  progress?: TopAppBarProgress;
  scrollBehavior?: TopAppBarScrollBehavior;
}) {
  useScrollClearance('top', '.mo-editor-app-bar-inset');
  return (
    <SiteAppBar className="mo-editor-app-bar-inset" trackScroll scrollBehavior={scrollBehavior} progress={progress}>
      {children}
    </SiteAppBar>
  );
}
