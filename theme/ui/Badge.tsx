import type { ReactNode } from 'react';

export type BadgeTone = 'ok' | 'minor' | 'major' | 'unknown';

export const badgeClass = (large: boolean) => `mo-badge ${large ? 'mo-is-large' : 'mo-is-small'}`;

export default function Badge({
  count,
  max = 999,
  label,
  tone,
  className,
  children,
  ...rest
}: {
  count?: number;
  max?: number;
  label?: string;
  tone?: BadgeTone;
  className?: string;
  children?: ReactNode;
} & Record<string, unknown>) {
  const large = count !== undefined;
  const badge = (
    <span className={[badgeClass(large), className].filter(Boolean).join(' ')} aria-hidden="true" data-tone={tone} {...rest}>
      {large && (count > max ? `${max}+` : count)}
    </span>
  );
  const read = label && <span className="mo-badge__label">{label}</span>;
  return children === undefined ? (
    <>
      {badge}
      {read}
    </>
  ) : (
    <span className="mo-badge__anchor">
      {children}
      {badge}
      {read}
    </span>
  );
}
