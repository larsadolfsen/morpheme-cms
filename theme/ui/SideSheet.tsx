import type { ReactNode } from 'react';
import IconButton from '@theme/ui/IconButton';

export type SideSheetKind = 'standard' | 'modal';

export const sideSheetClass = 'mo-sheet mo-is-side';
export const sideSheetContainerClass = (kind: SideSheetKind = 'standard') => `mo-sheet__container mo-is-side mo-sheet__${kind}`;

export default function SideSheet({
  kind = 'standard',
  headline,
  headlineId,
  id,
  hidden,
  closeLabel,
  onClose,
  backLabel,
  onBack,
  actions,
  className,
  children,
}: {
  kind?: SideSheetKind;
  headline: ReactNode;
  headlineId?: string;
  id?: string;
  hidden?: boolean;
  closeLabel?: string;
  onClose?: () => void;
  backLabel?: string;
  onBack?: () => void;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const Container = kind === 'standard' ? 'aside' : 'div';
  return (
    <Container
      id={kind === 'standard' ? id : undefined}
      hidden={kind === 'standard' ? hidden : undefined}
      data-side-sheet-moves={kind === 'standard' && hidden !== undefined ? '' : undefined}
      className={[sideSheetContainerClass(kind), className].filter(Boolean).join(' ')}
      aria-labelledby={kind === 'standard' ? headlineId : undefined}
      data-side-sheet-container=""
    >
      <div className="mo-sheet__header" data-has-back={onBack ? '' : undefined}>
        {onBack && <IconButton icon="arrow_back" label={backLabel ?? ''} data-side-sheet-back="" onClick={onBack} />}
        <h2 id={headlineId} className="mo-sheet__headline">
          {headline}
        </h2>
        {closeLabel && <IconButton icon="close" label={closeLabel} data-side-sheet-close="" onClick={onClose} />}
      </div>
      <div className="mo-sheet__content">{children}</div>
      {actions && <div className="mo-sheet__actions">{actions}</div>}
    </Container>
  );
}
