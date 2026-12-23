import type { ReactNode } from 'react';

export function SheetList({ div, children }: { div?: boolean; children: ReactNode }) {
  const className = 'mo-editor-sheet-list';
  return div ? <div className={className}>{children}</div> : <ul className={className}>{children}</ul>;
}
