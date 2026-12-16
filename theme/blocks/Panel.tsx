import type { HTMLAttributes, ReactNode } from 'react';
import { Svg } from '@morphemecms/cms/src/icon';
import Card from '@theme/ui/Card';

type Props = Omit<HTMLAttributes<HTMLElement>, 'title'> & {
  as?: 'section' | 'div';
  icon?: string;
  title?: ReactNode;
  titleAs?: 'h2' | 'h3' | 'p';
  titleId?: string;
  [data: `data-${string}`]: string | undefined;
};

const levels = { h2: 2, h3: 3, p: undefined } as const;

export default function Panel({ as = 'section', icon, title, titleAs = 'h2', titleId, className, children, ...rest }: Props) {
  return (
    <Card
      as={as}
      className={className ? `mo-block-panel ${className}` : 'mo-block-panel'}
      icon={icon ? <Svg name={icon} size={24} /> : undefined}
      headline={title != null && title !== '' ? titleId ? <span id={titleId}>{title}</span> : title : undefined}
      headingLevel={levels[titleAs]}
      {...rest}
    >
      {children}
    </Card>
  );
}
