import { useEffect, useId, useRef, type ReactNode } from 'react';
import Button from '@theme/ui/Button';
import { cutList, showMore } from '@theme/ui/listMoreControl';

export const extraItem = (index: number, cut?: number) => (cut !== undefined && index >= cut ? { 'data-list-extra': '' } : {});

export default function ListMore({
  cut,
  label,
  className,
  after,
  children,
}: {
  cut?: number;
  label: string;
  className?: string;
  after?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (cut !== undefined && root.current) cutList(root.current);
  }, [cut]);
  if (cut === undefined)
    return (
      <>
        {children}
        {after}
      </>
    );
  return (
    <div ref={root} className="mo-block-more mo-is-not-prose" data-list-more="">
      <div id={id}>{children}</div>
      <div className={['mo-block-more__actions', className].filter(Boolean).join(' ')}>
        <div className="mo-block-more__button">
          <Button kind="text" aria-controls={id} aria-expanded="false" onClick={() => root.current && showMore(root.current)}>
            {label}
          </Button>
        </div>
        {after}
      </div>
    </div>
  );
}
