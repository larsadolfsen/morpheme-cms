import type { ReactNode } from 'react';
import ImageFrame from '@theme/ui/ImageFrame';

export type AvatarImage = { src: string; alt?: string };

export type AvatarProps = {
  children?: ReactNode;
  image?: AvatarImage;
  className?: string;
};

export const avatarClass = 'mo-avatar';

export default function Avatar({ children, image, className }: AvatarProps) {
  const classes = className ? `${avatarClass} ${className}` : avatarClass;
  return image ? (
    <ImageFrame className={classes} sized={false}>
      <img src={image.src} alt={image.alt ?? ''} loading="lazy" />
    </ImageFrame>
  ) : (
    <span className={classes}>{children}</span>
  );
}
