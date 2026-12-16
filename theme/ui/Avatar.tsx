import type { ReactNode } from 'react';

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
    <img src={image.src} alt={image.alt ?? ''} className={classes} loading="lazy" />
  ) : (
    <span className={classes}>{children}</span>
  );
}
