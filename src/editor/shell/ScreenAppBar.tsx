import type { ReactNode } from 'react';
import { SiteAppBar } from '../../themeUi';
import { useScrollClearance } from '../../ui';
import type { TopAppBarProgress } from '@theme/ui/TopAppBar';

export function ScreenAppBar({ children, progress }: { children: ReactNode; progress?: TopAppBarProgress }) {
  useScrollClearance('top', '.mo-editor-app-bar-inset');
  return (
    <SiteAppBar className="mo-editor-app-bar-inset" trackScroll scrollBehavior="HideOnScroll" progress={progress}>
      {children}
    </SiteAppBar>
  );
}
