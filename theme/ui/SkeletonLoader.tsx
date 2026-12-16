import type { CSSProperties, ReactNode } from 'react';
import { inPhase } from '@morphemecms/cms/lib/imageLoading.mjs';

export type SkeletonShape = 'text' | 'rectangle' | 'circle';

export const skeletonClass = (shape: SkeletonShape = 'rectangle') => `mo-skeleton mo-is-${shape}`;

export const skeletonRegionClass = (loading: boolean) => `mo-skeleton-region mo-is-${loading ? 'loading' : 'loaded'}`;

export default function SkeletonLoader({
  shape = 'rectangle',
  width,
  height,
  className,
  style,
  ...rest
}: { shape?: SkeletonShape; width?: string; height?: string; className?: string; style?: CSSProperties } & Record<string, unknown>) {
  return (
    <span
      aria-hidden="true"
      className={[skeletonClass(shape), className].filter(Boolean).join(' ')}
      style={{ ...(width ? { inlineSize: width } : null), ...(height ? { blockSize: height } : null), ...style }}
      {...rest}
    />
  );
}

export function SkeletonRegion({
  loading,
  skeleton,
  children,
  className,
  ...rest
}: { loading: boolean; skeleton: ReactNode; children?: ReactNode; className?: string } & Record<string, unknown>) {
  return (
    <div
      className={[skeletonRegionClass(loading), className].filter(Boolean).join(' ')}
      aria-busy={loading}
      ref={(element) => {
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
