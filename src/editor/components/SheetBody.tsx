import type { FormEvent, ReactNode } from 'react';

export function SheetBody({
  inPane = false,
  onSubmit,
  children,
}: {
  inPane?: boolean;
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
}) {
  const className = inPane ? 'mo-editor-rhythm-250' : 'mo-editor-rhythm-250 mo-sheet__content mo-editor-sheet-body';
  return onSubmit ? (
    <form className={className} onSubmit={onSubmit}>
      {children}
    </form>
  ) : (
    <div className={className}>{children}</div>
  );
}
