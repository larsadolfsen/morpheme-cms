import type { ReactNode } from 'react';
import { Svg } from '@morphemecms/cms/src/icon';
import Divider from '@theme/ui/Divider';
import IconButton from '@theme/ui/IconButton';

export const dialogClass = 'mo-dialog';
export const dialogClassOf = (parts = false, kind: DialogKind = 'basic') =>
  kind === 'full-screen' ? 'mo-dialog mo-is-full-screen' : parts ? 'mo-dialog mo-is-basic' : dialogClass;
export type DialogKind = 'basic' | 'full-screen';
export const dialogModalClass = 'mo-is-modal';

export function ModalDialog({ children, ...rest }: { children?: ReactNode } & Record<string, unknown>) {
  return (
    <dialog className={dialogModalClass} {...rest}>
      {children}
    </dialog>
  );
}

export default function Dialog({
  kind = 'basic',
  closeLabel,
  action,
  dismiss,
  actionBar,
  close,
  image,
  icon,
  headline,
  headlineId,
  supportingText,
  divider,
  actions,
  className,
  children,
  ...rest
}: {
  kind?: DialogKind;
  closeLabel?: string;
  action?: ReactNode;
  dismiss?: ReactNode;
  actionBar?: boolean;
  close?: ReactNode;
  image?: ReactNode;
  icon?: string;
  headline?: ReactNode;
  headlineId?: string;
  supportingText?: ReactNode;
  divider?: boolean;
  actions?: ReactNode;
  className?: string;
  children?: ReactNode;
} & Record<string, unknown>) {
  const full = kind === 'full-screen';
  const parts = Boolean(icon || headline || supportingText || actions);
  const classes = [dialogClassOf(parts, kind), icon && !full && 'mo-has-icon', className].filter(Boolean).join(' ');
  const title = headline && (
    <h2 id={headlineId} className="mo-dialog__headline">
      {headline}
    </h2>
  );
  const supporting = supportingText && <div className="mo-dialog__supporting-text">{supportingText}</div>;

  const buttons = (
    <>
      {dismiss && <div className="mo-dialog__dismiss">{dismiss}</div>}
      {action && <div className="mo-dialog__action">{action}</div>}
    </>
  );

  if (full)
    return (
      <div className={classes} {...rest}>
        <div className="mo-dialog__header">
          <IconButton icon="close" label={closeLabel ?? 'Close'} className="mo-dialog__close" data-dialog-close />
          {title}
          {!actionBar && buttons}
        </div>
        {divider && <Divider className="mo-dialog__divider" />}
        <div className="mo-dialog__content">
          {supporting}
          {children}
        </div>
        {actionBar && <div className="mo-dialog__action-bar">{buttons}</div>}
      </div>
    );

  if (!parts)
    return (
      <div className={classes} {...rest}>
        {children}
      </div>
    );

  return (
    <div className={classes} {...rest}>
      {close}
      {image}
      {icon && <Svg name={icon} size={24} className="mo-dialog__icon" />}
      {title}
      {supporting}
      {children && <div className="mo-dialog__content">{children}</div>}
      {divider && <Divider className="mo-dialog__divider" />}
      {actions && <div className="mo-dialog__actions">{actions}</div>}
    </div>
  );
}
