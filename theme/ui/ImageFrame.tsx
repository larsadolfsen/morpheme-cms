import type { CSSProperties, ReactNode } from 'react';
import { frameOf } from '@morphemecms/cms/lib/imageLoading.mjs';

export default function ImageFrame({
  className,
  width,
  height,
  sized,
  style,
  children,
}: {
  className?: string;
  width?: number;
  height?: number;
  sized?: boolean;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const frame = frameOf({ className, width, height, sized });
  if (!frame) return <>{children}</>;
  return (
    <span className={frame.className} style={{ aspectRatio: frame.aspectRatio, ...style }}>
      {children}
    </span>
  );
}
