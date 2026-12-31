import type { ReactNode } from 'react';

export function SheetList({
  div,
  title,
  inPane = false,
  children,
}: {
  div?: boolean;
  title?: string;
  inPane?: boolean;
  children: ReactNode;
}) {
  if (title !== undefined)
    return (
      <section>
        {title && <h3 className="mo-typescale-label-large mo-editor-sheet-group-title">{title}</h3>}
        <ul>{children}</ul>
      </section>
    );
  const className = inPane ? 'mo-editor-sheet-list' : 'mo-sheet__content mo-editor-sheet-list';
  return div ? <div className={className}>{children}</div> : <ul className={className}>{children}</ul>;
}
