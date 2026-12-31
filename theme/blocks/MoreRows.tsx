import { useEffect, useId, useRef, type ReactNode } from 'react';
import Button from '@theme/ui/Button';
import { cutMoreRows, showMoreRows } from '@theme/blocks/cutRows';

export default function MoreRows({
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
    if (cut !== undefined && root.current) cutMoreRows(root.current);
  }, [cut]);
  if (cut === undefined)
    return (
      <>
        {children}
        {after}
      </>
    );
  return (
    <div ref={root} className="mo-block-more mo-is-not-prose" data-max={cut}>
      <div id={id}>{children}</div>
      <div className={className ? `mo-block-buttons__row ${className}` : 'mo-block-buttons__row'}>
        <div
          className={className ? `mo-block-more__button mo-block-list__button ${className}` : 'mo-block-more__button mo-block-list__button'}
        >
          <Button kind="text" aria-controls={id} aria-expanded="false" onClick={() => root.current && showMoreRows(root.current)}>
            {label}
          </Button>
        </div>
        {after}
      </div>
    </div>
  );
}
