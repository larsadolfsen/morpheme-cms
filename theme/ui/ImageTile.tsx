import type { ReactNode } from 'react';
import Card, { CardMedia, type CardKind } from './Card';

export default function ImageTile({
  ratio,
  selected,
  label,
  kind = 'filled',
  children,
  ...rest
}: {
  ratio?: number;
  selected?: boolean;
  label: string;
  kind?: CardKind;
  children: ReactNode;
  [prop: string]: unknown;
}) {
  return (
    <Card
      as="button"
      kind={kind}
      media
      selected={selected}
      aria-label={label}
      aria-pressed={selected === undefined ? undefined : selected}
      {...rest}
    >
      <CardMedia kind={kind} ratio={ratio}>
        {children}
      </CardMedia>
    </Card>
  );
}
