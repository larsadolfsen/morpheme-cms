import type { ReactNode } from 'react';
import { SiteSideSheet } from '../../themeUi';

export function SectionPane({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SiteSideSheet headline={title} className="mo-editor-section-pane-sheet">
      {children}
    </SiteSideSheet>
  );
}
