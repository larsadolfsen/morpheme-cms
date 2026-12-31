import type { ReactNode } from 'react';
import Image from '@theme/ui/Image';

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
    <Image image={image} sizes={image.sizes} className={classes} loading={loading} />
  ) : (
    <span className={classes}>{children}</span>
  );
}
