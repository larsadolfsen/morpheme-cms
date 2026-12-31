import { useEffect, useRef, type ReactNode } from 'react';
import { Glyph, Svg, drawsFilled, type IconRef } from '@morphemecms/cms/src/icon';
import { siteT } from '@morphemecms/cms/src/i18n';
import { Link, type ButtonKind } from '@morphemecms/cms/src/standard/view';
import BusyContent from './BusyContent';

export const buttonSizes = ['xsmall', 'small', 'medium', 'large', 'xlarge'] as const;
export type ButtonSize = (typeof buttonSizes)[number];
export const buttonShapes = ['round', 'square'] as const;
export type ButtonShape = (typeof buttonShapes)[number];

export const buttonClass = (kind: ButtonKind = 'filled', size: ButtonSize = 'small', shape: ButtonShape = 'round', tone?: 'error') =>
  [
    'mo-button',
    `mo-is-${kind}`,
    size !== 'small' && `mo-is-${size}`,
    shape !== 'round' && `mo-is-${shape}`,
    tone === 'error' && 'mo-is-error',
  ]
    .filter(Boolean)
    .join(' ');

export function ToggleIcon({ part, name, size }: { part: 'button' | 'icon-button' | 'navigation-drawer'; name: string; size: number }) {
  if (!drawsFilled(name)) return <Svg name={name} size={size} />;
  return (
    <>
      <Svg name={name} size={size} className={`mo-${part}__unselected-icon`} />
      <Svg name={name} weight="fill" size={size} className={`mo-${part}__selected-icon`} />
    </>
  );
}

export default function Button({
  kind,
  size,
  shape,
  tone,
  selected,
  busy,
  icon,
  trailingIcon,
  href,
  copyText,
  type = 'button',
  className,
  children,
  ...rest
}: {
  kind?: ButtonKind;
  size?: ButtonSize;
  shape?: ButtonShape;
  tone?: 'error';
  selected?: boolean;
  busy?: boolean;
  icon?: IconRef;
  trailingIcon?: IconRef;
  href?: string;
  copyText?: string;
  type?: 'button' | 'submit';
  className?: string;
  children: ReactNode;
} & Record<string, unknown>) {
  const isBusy = busy === true && href === undefined;
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (isBusy && ref.current) ref.current.style.setProperty('--mo-comp-button-busy-from', `${ref.current.offsetWidth}px`);
  }, [isBusy]);
  const classes = [buttonClass(kind, size, shape, tone), isBusy && 'mo-button__busy', className].filter(Boolean).join(' ');
  const toggle = selected !== undefined && href === undefined;
  const content = (
    <>
      {icon && (toggle && typeof icon === 'string' ? <ToggleIcon part="button" name={icon} size={20} /> : <Glyph icon={icon} size={20} />)}
      {children}
      {trailingIcon && <Glyph icon={trailingIcon} size={18} className="mo-button__trailing-icon" />}
    </>
  );
  return href === undefined ? (
    <button
      ref={ref}
      type={type}
      className={classes}
      aria-pressed={toggle ? selected : undefined}
      {...(copyText === undefined
        ? {}
        : { 'data-copy-text': copyText, 'data-copied': siteT.theme.copied, 'data-not-copied': siteT.theme.notCopied })}
      {...rest}
      {...(isBusy ? { disabled: true, 'aria-busy': true } : {})}
    >
      {isBusy ? <BusyContent>{content}</BusyContent> : content}
    </button>
  ) : (
    <Link href={href} className={classes} {...rest}>
      {content}
    </Link>
  );
}
