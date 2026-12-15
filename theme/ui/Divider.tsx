export type DividerKind = 'full-width' | 'inset' | 'middle-inset';

export const dividerClass = (kind: DividerKind = 'full-width', vertical?: boolean) =>
  ['mo-divider', kind !== 'full-width' && `mo-is-${kind}`, vertical && 'mo-is-vertical'].filter(Boolean).join(' ');

export default function Divider({
  kind,
  vertical,
  className,
  ...rest
}: { kind?: DividerKind; vertical?: boolean; className?: string } & Record<string, unknown>) {
  return (
    <hr
      className={[dividerClass(kind, vertical), className].filter(Boolean).join(' ')}
      aria-orientation={vertical ? 'vertical' : undefined}
      {...rest}
    />
  );
}
