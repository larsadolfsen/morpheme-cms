import type { ReactNode } from 'react';
import ImageFrame from '@theme/ui/ImageFrame';

export type AvatarImage = { src: string; alt?: string; srcset?: string; sizes?: string; width?: number; height?: number };

export type AvatarProps = {
  children?: ReactNode;
  image?: AvatarImage;
  className?: string;
  loading?: 'lazy' | 'eager';
};

export const avatarClass = 'mo-avatar';

export default function Avatar({ children, image, className, loading = 'lazy' }: AvatarProps) {
  const classes = className ? `${avatarClass} ${className}` : avatarClass;
  return image ? (
    <ImageFrame className={classes} sized={false}>
      <img
        src={image.src}
        srcSet={image.srcset}
        sizes={image.srcset && image.sizes}
        width={image.width}
        height={image.height}
        alt={image.alt ?? ''}
        loading={loading}
        decoding="async"
      />
    </ImageFrame>
  ) : (
    <span className={classes}>{children}</span>
  );
}
