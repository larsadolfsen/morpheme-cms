import type { ReactNode } from 'react';

export const groupHeadingClass = 'mo-group-heading';

export default function GroupHeading({
  as: Tag = 'h2',
  id,
  className,
  children,
}: {
  as?: 'h2' | 'h3' | 'h4';
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tag id={id} className={[groupHeadingClass, className].filter(Boolean).join(' ')}>
      {children}
    </Tag>
  );
}
