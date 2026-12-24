import type { ReactNode } from 'react';
import { SiteAppBar } from '../../themeUi';
import { useScrollClearance } from '../hooks/useScrollClearance';
import type { AppBarProgress, AppBarScrollBehavior } from '@theme/ui/AppBar';

export function ScreenAppBar({
  children,
  progress,
  scrollBehavior = 'HideOnScroll',
}: {
  children: ReactNode;
  progress?: AppBarProgress;
  scrollBehavior?: AppBarScrollBehavior;
}) {
  useScrollClearance('top', '.mo-editor-app-bar-inset');
  return (
    <SiteAppBar className="mo-editor-app-bar-inset" trackScroll scrollBehavior={scrollBehavior} progress={progress}>
      {children}
    </SiteAppBar>
  );
}
