import { type ReactNode, useRef, useEffect } from 'react';

export function MainDrawerLevel({
  shown = true,
  focus,
  from,
  children,
}: {
  shown?: boolean;
  focus?: 'list' | 'top';
  from?: string;
  children: ReactNode;
}) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = el.current;
    if (!shown || !focus || !root) return;
    const target =
      focus === 'list'
        ? root.querySelector<HTMLElement>('.mo-navigation-drawer__item:not(.mo-navigation-drawer__back), .mo-navigation-drawer__subitem')
        : ((from ? root.querySelector<HTMLElement>(`[data-section="${CSS.escape(from)}"]`) : null) ??
          root.querySelector<HTMLElement>('[data-active]') ??
          root.querySelector<HTMLElement>('.mo-navigation-drawer__item'));
    target?.focus();
  }, [shown, focus, from]);
  return (
    <div ref={el} hidden={!shown} className={shown ? 'mo-contents' : undefined}>
      {children}
    </div>
  );
}
