import type { ReactNode } from 'react';

export function SheetList({ div, title, children }: { div?: boolean; title?: string; children: ReactNode }) {
  if (title !== undefined)
    return (
      <section>
        {title && <h3 className="mo-typescale-label-large mo-editor-sheet-group-title">{title}</h3>}
        <ul>{children}</ul>
      </section>
    );
  const className = 'mo-sheet__content mo-editor-sheet-list';
  return div ? <div className={className}>{children}</div> : <ul className={className}>{children}</ul>;
}
