// A skeleton loader (Material 3's *Skeleton loaders* transition pattern, m3.material.io/styles/motion/transitions/transition-patterns;
// M3 has no component page for it, prints no shapes and no API; the shapes come from M3's shape scale, typescale and list item, PM decision
// 8 Dec 2026). Placeholders that "hint at where content will appear once it's loaded", with "a subtle pulsing animation" that "starts at the
// top left of the screen and moves down to the bottom right"; "once content is loaded, it quickly fades in on top of the skeleton loader".
// .mo-skeleton, .mo-skeleton-region in ../styles/ui/skeleton.css, tokens --mo-comp-skeleton-*.
//   SkeletonLoader: one placeholder (`shape`: 'text' a line of body text, 'rectangle' a block, 'circle' a list item's leading avatar;
//     `width` and `height`, any CSS length, to fit what it stands for). It is hidden from screen readers and holds no text.
//   SkeletonRegion: the place where content loads. While `loading` it shows `skeleton` (the placeholders, laid out as the content will be)
//     and tells screen readers it is busy (aria-busy); when `loading` ends, `children` fade in on top of the skeleton, which fades out.
//     With reduced motion the placeholders do not pulse and the content still fades in.
import type { CSSProperties, ReactNode } from 'react';
import { inPhase } from '@morphemecms/cms/lib/imageLoading.mjs';

/** A skeleton's shapes: a line of text, a block, or a round one (a list item's leading avatar). */
export type SkeletonShape = 'text' | 'rectangle' | 'circle';

/** A placeholder's classes. */
export const skeletonClass = (shape: SkeletonShape = 'rectangle') => `mo-skeleton mo-is-${shape}`;

/** A skeleton region's classes: loading or loaded. */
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
    // While loading, its pulse is put in phase with every other frame's and region's (lib/imageLoading.mjs, `inPhase`).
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
