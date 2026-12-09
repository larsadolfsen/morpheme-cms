// The frame every image the CMS draws sits in (lib/imageLoading.mjs; the rules are in ../styles/ui/skeleton.css): a span that takes the
// image's class and, when the size is known, its aspect ratio, and shows the theme's skeleton while the image loads.
//   className: the class the image would have had (its rules now apply to the frame; the image fills it).
//   width, height: the image's size, for the aspect ratio. `sized={false}` for a part whose size comes from its own tokens (an avatar, a portrait).
// Without a known size and with sized not false there is no frame: the children are drawn as they are.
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
