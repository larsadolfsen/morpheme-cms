import type { HTMLAttributes, ReactNode } from 'react';
import { Link } from '@morphemecms/cms/src/standard/view';
import { Svg } from '@morphemecms/cms/src/icon';
import Divider from './Divider';

export const cardKinds = ['elevated', 'filled', 'outlined'] as const;
export type CardKind = (typeof cardKinds)[number];

export const cardClass = (kind: CardKind = 'outlined', { dragged = false, media = false, selected = false } = {}) =>
  ['mo-card', `mo-is-${kind}`, dragged && 'mo-is-dragged', media && 'mo-has-media', selected && 'mo-is-selected'].filter(Boolean).join(' ');

export function CardMedia({ ratio, className, children }: { ratio?: number; className?: string; children: ReactNode }) {
  return (
    <span className={['mo-card__media', className].filter(Boolean).join(' ')} style={ratio ? { aspectRatio: String(ratio) } : undefined}>
      {children}
    </span>
  );
}

type Element = 'div' | 'section' | 'article' | 'aside' | 'figure' | 'li';

type Common = Omit<HTMLAttributes<HTMLElement>, 'className' | 'children'> & {
  kind?: CardKind;
  dragged?: boolean;
  selected?: boolean;
  media?: ReactNode;
  icon?: ReactNode;
  headline?: ReactNode;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  subhead?: ReactNode;
  supporting?: ReactNode;
  className?: string;
  children?: ReactNode;
  [data: `data-${string}`]: string | undefined;
};

export type CardProps = Common &
  (
    | { href?: string; as?: Element | 'button'; actions?: never; divider?: never }
    | { href?: undefined; as?: Element; actions?: ReactNode; divider?: boolean }
  );

export default function Card({
  kind,
  dragged,
  media,
  icon,
  headline,
  headingLevel,
  subhead,
  supporting,
  actions,
  divider,
  selected,
  as: Box = 'div',
  href,
  className,
  children,
  ...rest
}: CardProps) {
  const slotMedia = media !== undefined && media !== null && media !== false && media !== true;
  const parts = slotMedia || icon || headline || subhead || supporting || actions;
  const classes = [cardClass(kind, { dragged, media: media === true || slotMedia, selected }), className].filter(Boolean).join(' ');
  const Headline = headingLevel ? (`h${headingLevel}` as const) : 'div';
  const body = icon || headline || subhead || supporting || children || actions;
  const content = parts ? (
    <>
      {slotMedia && <div className="mo-card__media-slot">{media}</div>}
      {body && (
        <div className="mo-card__body">
          {icon && <div className="mo-card__icon">{icon}</div>}
          {headline && <Headline className="mo-card__headline">{headline}</Headline>}
          {subhead && <div className="mo-card__subhead">{subhead}</div>}
          {supporting && <div className="mo-card__supporting">{supporting}</div>}
          {children && <div className="mo-card__content">{children}</div>}
          {actions && divider && <Divider className="mo-card__divider" />}
          {actions && <div className="mo-card__actions">{actions}</div>}
        </div>
      )}
    </>
  ) : (
    children
  );
  return href === undefined ? (
    <Box className={classes} {...(Box === 'button' ? { type: 'button' as const } : {})} {...rest}>
      {content}
      {selected && <Svg name="check" size={18} className="mo-card__check" />}
    </Box>
  ) : (
    <Link href={href} className={classes} {...rest}>
      {content}
    </Link>
  );
}
