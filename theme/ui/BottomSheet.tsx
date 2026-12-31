import { useEffect, useId, useRef, type ReactNode } from 'react';
import { useOnSite } from '@morphemecms/cms/src/standard/view';
import IconButton from '@theme/ui/IconButton';
import BottomSheetResizeIcon from '@theme/ui/BottomSheetResizeIcon';
import { followKeyboard, standardBottomSheet } from '@theme/ui/bottomSheetControl';

export type BottomSheetKind = 'modal' | 'standard';
export type BottomSheetState = 'collapsed' | 'half-expanded' | 'expanded' | 'hidden';
export type BottomSheetWide = 'side-sheet' | 'dialog' | 'sheet';
export type BottomSheetStart = 'half' | 'full';
export type BottomSheetKindWide =
  | { kind?: 'modal'; wide?: BottomSheetWide; startAt?: BottomSheetStart }
  | { kind: 'standard'; wide?: Exclude<BottomSheetWide, 'dialog'>; startAt?: never };

export const bottomSheetClass = 'mo-sheet mo-is-bottom';
export const bottomSheetCoverClass = 'mo-sheet__cover';
export const bottomSheetContainerClass = (kind: BottomSheetKind = 'modal') =>
  kind === 'standard' ? 'mo-sheet__container mo-is-bottom mo-sheet__standard' : 'mo-sheet__container mo-is-bottom';
export const bottomSheetFitClass = 'mo-sheet mo-is-bottom mo-sheet__fit';
export const bottomSheetFullClass = 'mo-sheet mo-is-bottom mo-sheet__full';

const hasHeader = (headline: ReactNode, ...labels: (string | undefined)[]) => headline !== undefined || labels.some(Boolean);

export type BottomSheetName =
  | { headline: Exclude<ReactNode, undefined | null>; headlineId?: string; label?: never }
  | { label: string; headline?: never; headlineId?: never };

type FixedStates = [Exclude<BottomSheetState, 'hidden'>] | ['hidden', Exclude<BottomSheetState, 'hidden'>];
export type BottomSheetResize =
  | { dragHandle?: true; resizeLabel?: string }
  | { dragHandle: false; resizeLabel: string }
  | { dragHandle: false; resizeLabel?: undefined; states: FixedStates };

const startState = (states?: BottomSheetState[]): BottomSheetState =>
  (['collapsed', 'half-expanded', 'expanded'] as const).find((s) => !states || states.includes(s)) ?? 'collapsed';

/** The headline and the text of a sheet that scrolls as a whole: the first thing in its content. */
export function BottomSheetHeading({
  headline,
  headlineId,
  supportingText,
}: {
  headline?: ReactNode;
  headlineId?: string;
  supportingText?: ReactNode;
}) {
  return (
    <div className="mo-sheet__heading">
      {headline !== undefined && (
        <h2 id={headlineId} className="mo-sheet__headline">
          {headline}
        </h2>
      )}
      {supportingText && <p className="mo-sheet__supporting-text">{supportingText}</p>}
    </div>
  );
}

export function BottomSheetHeader({
  headline,
  headlineId,
  supportingText,
  closeLabel,
  resizeLabel,
  collapseLabel,
  handleLabel,
  expanded,
  raised,
  standard,
  dragHandle = true,
  onHandle,
  onClose,
}: {
  headline?: ReactNode;
  headlineId?: string;
  supportingText?: ReactNode;
  closeLabel?: string;
  resizeLabel?: string;
  collapseLabel?: string;
  handleLabel?: string;
  expanded?: boolean;
  raised?: boolean;
  standard?: boolean;
  dragHandle?: boolean;
  onHandle?: () => void;
  onClose?: () => void;
}) {
  return (
    <>
      {!dragHandle ? null : handleLabel !== undefined ? (
        <button
          type="button"
          className="mo-sheet__drag-handle"
          aria-label={handleLabel}
          aria-expanded={standard ? expanded : undefined}
          data-bottom-sheet-handle=""
          onClick={onHandle}
        ></button>
      ) : (
        <div className="mo-sheet__drag-handle" data-bottom-sheet-handle=""></div>
      )}
      {hasHeader(headline, closeLabel, resizeLabel, collapseLabel) && (
        <div className="mo-sheet__header" data-bottom-sheet-header={standard ? '' : undefined}>
          <BottomSheetHeading headline={headline} headlineId={headlineId} supportingText={supportingText} />
          {(resizeLabel || collapseLabel || closeLabel) && (
            <div className="mo-sheet__actions">
              {resizeLabel && (
                <IconButton icon={<BottomSheetResizeIcon />} label={resizeLabel} aria-expanded={!!raised} data-bottom-sheet-resize="" />
              )}
              {collapseLabel && <IconButton icon="keyboard_arrow_down" label={collapseLabel} data-bottom-sheet-collapse="" />}
              {closeLabel && <IconButton icon="close" label={closeLabel} data-bottom-sheet-close="" onClick={onClose} />}
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default function BottomSheet({
  kind = 'modal',
  wide,
  startAt,
  state,
  states,
  headline,
  headlineId,
  label,
  supportingText,
  closeLabel,
  resizeLabel,
  collapseLabel,
  dragHandle = true,
  dragHandleLabel,
  peek,
  footer,
  actions,
  height,
  liftAboveKeyboard,
  className,
  children,
  ...rest
}: {
  liftAboveKeyboard?: boolean;
  state?: BottomSheetState;
  states?: [BottomSheetState, ...BottomSheetState[]];
  supportingText?: ReactNode;
  closeLabel?: string;
  collapseLabel?: string;
  dragHandleLabel?: string;
  peek?: ReactNode;
  footer?: ReactNode;
  actions?: ReactNode;
  height?: string;
  className?: string;
  children: ReactNode;
} & Record<`data-${string}`, unknown> &
  BottomSheetKindWide &
  BottomSheetName &
  BottomSheetResize) {
  const shownState = state ?? startState(states);
  const standard = kind === 'standard';
  const onSite = useOnSite();
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (standard && !onSite && sheet.current) standardBottomSheet(sheet.current);
  }, [standard, onSite]);
  useEffect(() => {
    if (standard && liftAboveKeyboard && sheet.current) return followKeyboard(sheet.current);
  }, [standard, liftAboveKeyboard]);
  const generatedId = useId();
  const titleId = headlineId ?? generatedId;
  const Container = standard ? 'section' : 'div';
  const named = headline !== undefined || !!label;
  return (
    <Container
      ref={sheet}
      className={[bottomSheetContainerClass(kind), className].filter(Boolean).join(' ')}
      aria-labelledby={standard && headline !== undefined ? titleId : undefined}
      aria-label={standard && headline === undefined ? label : undefined}
      data-bottom-sheet-container=""
      data-bottom-sheet-standard={standard ? '' : undefined}
      data-wide={wide ?? (standard ? 'side-sheet' : 'dialog')}
      data-start={standard ? undefined : (startAt ?? 'half')}
      data-state={standard ? shownState : undefined}
      data-states={standard && states ? states.join(' ') : undefined}
      data-bottom-sheet-moves={standard && (states ? states.includes('hidden') : !!closeLabel) ? '' : undefined}
      style={height ? { height } : undefined}
      {...rest}
    >
      <BottomSheetHeader
        headline={headline}
        headlineId={headline !== undefined ? titleId : headlineId}
        supportingText={supportingText}
        closeLabel={closeLabel}
        resizeLabel={standard ? resizeLabel : undefined}
        collapseLabel={standard ? collapseLabel : undefined}
        dragHandle={dragHandle}
        handleLabel={standard ? (dragHandleLabel ?? '') : dragHandleLabel}
        expanded={shownState === 'half-expanded' || shownState === 'expanded'}
        raised={shownState !== 'hidden' && shownState !== startState(states)}
        standard={standard}
      />
      {standard && peek && <div className="mo-sheet__peek">{peek}</div>}
      <div
        className="mo-sheet__content"
        role={named ? 'region' : undefined}
        tabIndex={0}
        aria-labelledby={named && headline !== undefined ? titleId : undefined}
        aria-label={named && headline === undefined ? label : undefined}
      >
        {children}
      </div>
      {actions && <div className="mo-sheet__actions">{actions}</div>}
      {footer && <p className="mo-sheet__footer">{footer}</p>}
    </Container>
  );
}
