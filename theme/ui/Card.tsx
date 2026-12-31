import type { HTMLAttributes, ReactNode } from 'react';
import { Link } from '@morphemecms/cms/src/standard/view';
import { Svg } from '@morphemecms/cms/src/icon';
import Checkbox from './Checkbox';
import Divider from './Divider';

export const cardKinds = ['elevated', 'filled', 'outlined'] as const;
export type CardKind = (typeof cardKinds)[number];

export const cardClass = (kind: CardKind = 'outlined', { dragged = false, media = false, selected = false } = {}) =>
  [`mo-${kind}-card`, dragged && 'mo-is-dragged', media && 'mo-has-media', selected && 'mo-is-selected'].filter(Boolean).join(' ');

export function CardMedia({
  kind = 'outlined',
  ratio,
  className,
  children,
}: {
  kind?: CardKind;
  ratio?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={[`mo-${kind}-card__media`, className].filter(Boolean).join(' ')}
      style={ratio ? { aspectRatio: String(ratio) } : undefined}
    >
      {children}
    </span>
  );
}

export type CardSelection = { label: string; checked: boolean; selecting: boolean; onChange: () => void };

export type MediaPlacement = 'Top' | 'Leading' | 'Trailing';

type Element = 'div' | 'section' | 'article' | 'aside' | 'figure' | 'li';

type Common = Omit<HTMLAttributes<HTMLElement>, 'className' | 'children'> & {
  media?: ReactNode;
  mediaPlacement?: MediaPlacement;
  mediaPlacementFrom?: { large?: MediaPlacement; extraLarge?: MediaPlacement };
  icon?: ReactNode;
  headline?: ReactNode;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  subhead?: ReactNode;
  supporting?: ReactNode;
  className?: string;
  children?: ReactNode;
  [data: `data-${string}`]: string | undefined;
};

type Look = { kind?: CardKind; dragged?: boolean; selected?: boolean } | { kind: 'plain'; as?: Element; dragged?: never; selected?: never };

export type CardProps = Common &
  Look &
  (
    | { href?: string; as?: Element | 'button'; actions?: never; divider?: never; selection?: never }
    | { href?: undefined; as?: Element | 'button'; actions?: never; divider?: never; selection?: CardSelection }
    | { href?: undefined; as?: Element; actions?: ReactNode; divider?: boolean; selection?: never }
  );

export default function Card({
  kind = 'outlined',
  dragged,
  media,
  mediaPlacement = 'Top',
  mediaPlacementFrom,
  icon,
  headline,
  headingLevel,
  subhead,
  supporting,
  actions,
  divider,
  selected,
  selection,
  as: Box = 'div',
  href,
  className,
  children,
  ...rest
}: CardProps) {
  const slotMedia = media !== undefined && media !== null && media !== false && media !== true;
  const plain = kind === 'plain';
  const parts = plain || slotMedia || icon || headline || subhead || supporting || actions;
  const look = plain ? 'mo-card mo-card--plain' : cardClass(kind, { dragged, media: media === true || slotMedia, selected });
  const part = plain ? 'mo-card' : `mo-${kind}-card`;
  const Headline = headingLevel ? (`h${headingLevel}` as const) : 'div';
  const body = icon || headline || subhead || supporting || children || actions;
  const sided = slotMedia && body;
  const { large, extraLarge } = mediaPlacementFrom ?? {};
  const placements = sided
    ? [
        mediaPlacement !== 'Top' && `mo-card--media-${mediaPlacement.toLowerCase()}`,
        large && `mo-card--media-${large.toLowerCase()}-from-large`,
        extraLarge && `mo-card--media-${extraLarge.toLowerCase()}-from-extra-large`,
      ]
    : [];
  const classes = [look, ...placements, className].filter(Boolean).join(' ');
  const content = parts ? (
    <>
      {slotMedia && <div className={plain ? 'mo-card__media' : `${part}__media-slot`}>{media}</div>}
      {body && (
        <div className={`${part}__body`}>
          {icon && <div className={`${part}__icon`}>{icon}</div>}
          {headline && <Headline className={`${part}__headline`}>{headline}</Headline>}
          {subhead && <div className={`${part}__subhead`}>{subhead}</div>}
          {supporting && <div className={`${part}__supporting`}>{supporting}</div>}
          {children && <div className={`${part}__content`}>{children}</div>}
          {actions && divider && <Divider className={`${part}__divider`} />}
          {actions && <div className={`${part}__actions`}>{actions}</div>}
        </div>
      )}
    </>
  ) : (
    children
  );
  if (href !== undefined)
    return (
      <Link href={href} className={classes} {...rest}>
        {content}
      </Link>
    );
  const card = (
    <Box
      className={classes}
      {...(Box === 'button' ? { type: 'button' as const } : {})}
      {...rest}
      {...(selection?.selecting ? { role: 'checkbox', 'aria-checked': selection.checked } : {})}
    >
      {content}
      {selected && <Svg name="check" size={18} className={`${part}__check`} />}
    </Box>
  );
  return selection ? (
    <div className="mo-card mo-card--selectable">
      {card}
      <Checkbox label={selection.label} hideLabel tabIndex={-1} checked={selection.checked} onChange={selection.onChange} />
    </div>
  ) : (
    card
  );
}
