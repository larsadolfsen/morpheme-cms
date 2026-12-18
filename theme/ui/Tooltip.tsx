import { cloneElement, isValidElement, useEffect, useId, type ReactElement, type ReactNode } from 'react';
import Button from '@theme/ui/Button';
import tooltips from '@theme/ui/tooltip.script';

export type TooltipAction = { label: string; href?: string } & Record<string, unknown>;

export const tooltipClass = (rich?: boolean) => `mo-tooltip ${rich ? 'mo-is-rich' : 'mo-is-plain'}`;

export default function Tooltip({
  text,
  subhead,
  supportingText,
  action,
  open,
  className,
  children,
}: {
  text?: ReactNode;
  subhead?: ReactNode;
  supportingText?: ReactNode;
  action?: TooltipAction;
  open?: boolean;
  className?: string;
  children: ReactElement<{ 'aria-describedby'?: string }>;
}) {
  const id = useId();
  useEffect(() => tooltips(), []);
  const rich = text === undefined;
  const { label, ...actionRest } = action ?? { label: '' };
  return (
    <span className={['mo-tooltip__anchor', className].filter(Boolean).join(' ')} data-tooltip="" data-tooltip-open={open || undefined}>
      {isValidElement(children) ? cloneElement(children, { 'aria-describedby': id }) : children}
      <span
        id={id}
        role={action ? undefined : 'tooltip'}
        popover={open === undefined ? 'manual' : undefined}
        className={tooltipClass(rich)}
      >
        {rich ? (
          <>
            {subhead && <span className="mo-tooltip__subhead">{subhead}</span>}
            {supportingText && <span className="mo-tooltip__supporting-text">{supportingText}</span>}
            {action && (
              <span className="mo-tooltip__actions">
                <Button kind="text" className="mo-tooltip__action" {...actionRest}>
                  {label}
                </Button>
              </span>
            )}
          </>
        ) : (
          text
        )}
      </span>
    </span>
  );
}
