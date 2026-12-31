import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { inPhase } from '@morphemecms/cms/lib/imageLoading.mjs';

export type SkeletonShape = 'text' | 'rectangle' | 'circle';

export const skeletonClass = (shape: SkeletonShape = 'rectangle') => `mo-skeleton mo-is-${shape}`;

export const skeletonRegionClass = (loading: boolean) => `mo-skeleton-region mo-is-${loading ? 'loading' : 'loaded'}`;

export default function SkeletonLoader({
  shape = 'rectangle',
  width,
  height,
  ratio,
  className,
  style,
  ...rest
}: { shape?: SkeletonShape; width?: string; height?: string; ratio?: number; className?: string; style?: CSSProperties } & Record<
  string,
  unknown
>) {
  return (
    <span
      aria-hidden="true"
      className={[skeletonClass(shape), className].filter(Boolean).join(' ')}
      style={{
        ...(width ? { inlineSize: width } : null),
        ...(height ? { blockSize: height } : null),
        ...(ratio ? { blockSize: 'auto', aspectRatio: ratio } : null),
        ...style,
      }}
      {...rest}
    />
  );
}

function leave(node: HTMLElement) {
  if (getComputedStyle(node.firstElementChild!).visibility !== 'visible') return;
  const rect = node.getBoundingClientRect();
  const copy = node.cloneNode(true) as HTMLElement;
  copy.classList.remove('mo-skeleton-region--delayed');
  copy.setAttribute('data-leaving', '');
  copy.setAttribute('aria-hidden', 'true');
  copy.style.cssText = `top:${rect.top}px;left:${rect.left}px;width:${rect.width}px;height:${rect.height}px`;
  const page = document.documentElement;
  copy.addEventListener('animationend', () => {
    copy.remove();
    page.removeAttribute('data-skeleton-leaving');
  });
  document.body.append(copy);
  inPhase(copy);
  page.setAttribute('data-skeleton-leaving', '');
}

export function SkeletonRegion({
  loading,
  delayed,
  skeleton,
  children,
  className,
  ...rest
}: { loading: boolean; delayed?: boolean; skeleton: ReactNode; children?: ReactNode; className?: string } & Record<string, unknown>) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = root.current;
    return () => {
      if (delayed && node) leave(node);
    };
  }, [delayed]);
  return (
    <div
      className={[skeletonRegionClass(loading), delayed && 'mo-skeleton-region--delayed', className].filter(Boolean).join(' ')}
      aria-busy={loading}
      ref={(element) => {
        root.current = element;
        if (element && loading) inPhase(element);
      }}
      {...rest}
    >
      <div className="mo-skeleton-region__skeleton" aria-hidden="true">
        {skeleton}
      </div>
      {loading ? null : <div className="mo-skeleton-region__content">{children}</div>}
    </div>
  );
}
