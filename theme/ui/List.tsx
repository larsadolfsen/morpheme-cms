import { useId, type ComponentProps, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { Glyph, Svg, type IconRef } from '@morphemecms/cms/src/icon';
import { Link } from '@morphemecms/cms/src/standard/view';
import Avatar from '@theme/ui/Avatar';
import Checkbox from '@theme/ui/Checkbox';
import RadioButton from '@theme/ui/RadioButton';
import Switch, { type SwitchIcons } from '@theme/ui/Switch';
import { useLongPress } from '@theme/behaviors/long-press/longPress';

export type ListKind = 'standard' | 'segmented';
export type ListDividers = 'full-width' | 'inset' | 'middle-inset' | 'none';
export type ListItemLines = 1 | 2 | 3;

export const listItemColumnSpan = 'full';
export const expandableListItemColumnSpan = 'full';

export const listClass = 'mo-list';

export const standardListClass = 'mo-list mo-is-not-prose';

export const segmentedListClass = 'mo-list mo-is-not-prose mo-is-segmented';

const listOutOfProse = 'mo-is-not-prose';

export const listClasses = (
  kind: ListKind = 'standard',
  dividers: ListDividers = kind === 'segmented' ? 'none' : 'full-width',
  expand = false,
) =>
  [
    listClass,
    listOutOfProse,
    kind === 'segmented' && 'mo-is-segmented',
    expand && 'mo-is-expand',
    dividers !== 'full-width' && `mo-list__dividers-${dividers}`,
  ]
    .filter(Boolean)
    .join(' ');

export const listItemMultiActionClass = 'mo-list__item-multi-action';

export const listItemClass = (
  lines: boolean | ListItemLines = 1,
  state: { selected?: boolean; disabled?: boolean; dragged?: boolean } = {},
) => {
  const n = lines === true ? 2 : lines === false ? 1 : lines;
  return [
    'mo-list__item-container',
    n === 2 && 'mo-list__item-two-line',
    n === 3 && 'mo-list__item-three-line',
    state.selected && 'mo-list__item-selected',
    state.disabled && 'mo-list__item-disabled',
    state.dragged && 'mo-list__item-dragged',
  ]
    .filter(Boolean)
    .join(' ');
};

export default function List({
  kind,
  dividers,
  expand,
  className,
  children,
  ...rest
}: { kind?: ListKind; dividers?: ListDividers; expand?: boolean } & ComponentProps<'ul'>) {
  return (
    <ul className={[listClasses(kind, dividers, expand), className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </ul>
  );
}

export type ListItemImage = { src: string; alt?: string };

export type ListItemControl = {
  type: 'checkbox' | 'radio-button' | 'switch';
  at?: 'leading' | 'trailing';
  checked?: boolean;
  name?: string;
  value?: string;
  icons?: SwitchIcons;
};

export function ListItemLeading({ children }: { children: ReactNode }) {
  return <span className="mo-list__item-leading">{children}</span>;
}

export function ListItemLeadingIcon({ icon, selected, children }: { icon?: IconRef; selected?: boolean; children?: ReactNode }) {
  return (
    <span
      className={['mo-list__item-leading mo-list__item-leading-icon', selected && 'mo-list__item-leading-icon-selected']
        .filter(Boolean)
        .join(' ')}
    >
      {icon ? <Glyph icon={icon} size={24} /> : children}
    </span>
  );
}

export function ListItemTrailingSupporting({ children }: { children: ReactNode }) {
  return <span className="mo-list__item-trailing-supporting">{children}</span>;
}

export function ListItemTrailingIcon({ icon, children }: { icon?: IconRef; children?: ReactNode }) {
  return <span className="mo-list__item-trailing">{icon ? <Glyph icon={icon} size={24} /> : children}</span>;
}

export function ListItemSelectBox({ selected, at, onChange }: { selected: boolean; at: 'leading' | 'trailing'; onChange: () => void }) {
  return (
    <span
      className={`mo-checkbox mo-list__item-select-box mo-list__item-select-box-${at}`}
      aria-hidden="true"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onChange();
      }}
    >
      <span className="mo-checkbox__box">
        <span className="mo-checkbox__input" data-checked={selected ? '' : undefined} />
        <Svg name="check" size={14} className="mo-checkbox__icon" />
      </span>
    </span>
  );
}

export function ListItem({
  href,
  onClick,
  leading,
  leadingIcon,
  leadingIconSelected,
  leadingAvatar,
  leadingImage,
  leadingVideo,
  leadingMedia,
  li,
  subhead,
  headline,
  supporting,
  trailingSupporting,
  trailingIcon,
  trailing,
  control,
  lines,
  selected,
  disabled,
  dragged,
  presentation,
  truncate,
  actions,
  selectable,
  selecting,
  selectOnLeading,
  onSelectDrag,
  onSelectedChange,
  expand,
  expandName,
  expandOpen,
  expandProps,
  expandToggle,
  className,
  children,
  ...rest
}: {
  href?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  leading?: ReactNode;
  leadingIcon?: IconRef;
  leadingIconSelected?: boolean;
  leadingAvatar?: string | ListItemImage;
  leadingImage?: ListItemImage;
  leadingVideo?: ListItemImage;
  leadingMedia?: ReactNode;
  li?: HTMLAttributes<HTMLLIElement>;
  subhead?: ReactNode;
  headline: ReactNode;
  supporting?: ReactNode;
  trailingSupporting?: ReactNode;
  trailingIcon?: IconRef;
  trailing?: ReactNode;
  control?: ListItemControl;
  lines?: ListItemLines;
  selected?: boolean;
  disabled?: boolean;
  dragged?: boolean;
  presentation?: boolean;
  truncate?: boolean;
  actions?: ReactNode;
  selectable?: boolean;
  selecting?: boolean;
  selectOnLeading?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  onSelectDrag?: (x: number, y: number) => void;
  expand?: boolean;
  expandName?: string;
  expandOpen?: boolean;
  expandProps?: { className?: string } & Record<string, unknown>;
  expandToggle?: { label: string; onToggle?: () => void; row?: boolean };
  className?: string;
  children?: ReactNode;
} & Record<string, unknown>) {
  const id = useId();
  const press = useLongPress(
    selectable && onSelectedChange ? () => onSelectedChange(!selected) : undefined,
    !!selecting,
    selectable ? onSelectDrag : undefined,
  );
  const shown = (v: ReactNode) => v != null && v !== false && v !== '' && !(typeof v === 'string' && v.trim() === '');
  const n: ListItemLines = lines ?? (shown(subhead) && shown(supporting) ? 3 : shown(supporting) || shown(subhead) ? 2 : 1);
  const at = control?.at ?? (control?.type === 'switch' ? 'trailing' : 'leading');

  const choice = control && (
    <span className="mo-list__item-control">
      {(() => {
        const { type, at: _, icons, ...input } = control;
        const own = {
          ...input,
          label: '',
          id: `${id}-control`,
          disabled,
          'aria-labelledby': `${id}-headline`,
          'aria-describedby': shown(supporting) ? `${id}-supporting` : undefined,
        };
        return type === 'checkbox' ? (
          <Checkbox {...own} />
        ) : type === 'radio-button' ? (
          <RadioButton {...own} />
        ) : (
          <Switch icons={icons} {...own} />
        );
      })()}
    </span>
  );

  const image = (p: ListItemImage, kind: string) => (
    <img src={p.src} alt={p.alt ?? ''} className={`mo-list__item-${kind}`} loading="lazy" />
  );
  const lead =
    control && at === 'leading' ? (
      choice
    ) : leading != null ? (
      <ListItemLeading>{leading}</ListItemLeading>
    ) : leadingIcon ? (
      <ListItemLeadingIcon icon={leadingIcon} selected={leadingIconSelected} />
    ) : typeof leadingAvatar === 'string' ? (
      <span className="mo-list__item-leading mo-list__item-leading-avatar" aria-hidden="true">
        <Avatar>{leadingAvatar}</Avatar>
      </span>
    ) : leadingAvatar ? (
      <span className="mo-list__item-leading mo-list__item-leading-avatar">
        <Avatar image={leadingAvatar} />
      </span>
    ) : leadingImage ? (
      <span className="mo-list__item-leading mo-list__item-leading-image">{image(leadingImage, 'image')}</span>
    ) : leadingVideo ? (
      <span className="mo-list__item-leading mo-list__item-leading-video">{image(leadingVideo, 'video')}</span>
    ) : leadingMedia != null ? (
      <span className="mo-list__item-leading mo-list__item-leading-image">{leadingMedia}</span>
    ) : null;

  const hasLead = lead != null;
  const box = press && onSelectedChange && !control && (
    <ListItemSelectBox selected={!!selected} at={hasLead ? 'trailing' : 'leading'} onChange={() => onSelectedChange(!selected)} />
  );
  const shortcut = !!press && !control && hasLead && selectOnLeading !== false;

  const cut = truncate ? ' mo-truncate' : '';
  const text = (
    <>
      {shown(subhead) && <span className="mo-list__item-overline">{subhead}</span>}
      <span id={control && `${id}-headline`} className={`mo-list__item-headline${cut}`}>
        {headline}
      </span>
      {shown(supporting) && (
        <span id={control && `${id}-supporting`} className={`mo-list__item-supporting${cut}`}>
          {supporting}
        </span>
      )}
    </>
  );
  const tail = (shown(trailingSupporting) || trailingIcon || trailing != null || (control && at === 'trailing') || (box && hasLead)) && (
    <>
      {shown(trailingSupporting) && <ListItemTrailingSupporting>{trailingSupporting}</ListItemTrailingSupporting>}
      {trailing != null && <ListItemTrailingIcon>{trailing}</ListItemTrailingIcon>}
      {trailingIcon && <ListItemTrailingIcon icon={trailingIcon} />}
      {control && at === 'trailing' && choice}
      {box && hasLead && box}
    </>
  );
  const content = (
    <>
      {box && !hasLead ? box : lead}
      {control ? (
        <label htmlFor={`${id}-control`} className="mo-list__item-content">
          {text}
        </label>
      ) : (
        <span className="mo-list__item-content">{text}</span>
      )}
      {tail}
    </>
  );
  const classes = [
    listItemClass(n, { selected, disabled, dragged }),
    control && 'mo-list__item-with-control',
    press && 'mo-list__item-selectable',
    press && selecting && 'mo-list__item-selecting',
    shortcut && 'mo-list__item-selectable-leading',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const picking = !!press && (!!selecting || !!selected);
  const toggle = picking ? { role: 'checkbox', 'aria-checked': !!selected } : undefined;
  const handlers =
    press && shortcut && onSelectedChange
      ? {
          ...press,
          onClickCapture: (e: MouseEvent) => {
            const type = (e.nativeEvent as PointerEvent).pointerType;
            if (!selecting && (type === 'touch' || type === 'pen') && (e.target as Element).closest('.mo-list__item-leading')) {
              e.preventDefault();
              e.stopPropagation();
              onSelectedChange(!selected);
              return;
            }
            press.onClickCapture(e);
          },
        }
      : press;
  if (expand && expandToggle) {
    const { className: detailsClass, ...detailsRest } = expandProps ?? {};
    const open = !!expandOpen;
    return (
      <li role={presentation ? 'presentation' : undefined} {...li}>
        <div
          {...(open ? { open: true } : {})}
          className={['mo-list__item-expand', detailsClass].filter(Boolean).join(' ')}
          {...detailsRest}
        >
          <div className={`${classes} mo-list__item-expand-summary`} {...rest}>
            {content}
            {actions != null && actions !== false && <span className="mo-list__item-expand-actions">{actions}</span>}
            <button
              type="button"
              className={[
                'mo-list__item-expand-icon',
                'mo-list__item-expand-button',
                expandToggle.row && 'mo-list__item-expand-button--row',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-expanded={open}
              aria-label={expandToggle.label}
              onClick={expandToggle.onToggle}
            >
              <Glyph icon="keyboard_arrow_down" size={24} />
            </button>
          </div>
          <div className="mo-list__item-expand-body">{children}</div>
        </div>
      </li>
    );
  }
  if (expand) {
    const { className: detailsClass, ...detailsRest } = expandProps ?? {};
    return (
      <li role={presentation ? 'presentation' : undefined} {...li}>
        <details
          name={expandName}
          open={expandOpen}
          className={['mo-list__item-expand', detailsClass].filter(Boolean).join(' ')}
          {...detailsRest}
        >
          <summary className={`${classes} mo-list__item-expand-summary`} onClick={onClick} {...rest}>
            {content}
            <span className="mo-list__item-expand-icon" aria-hidden="true">
              <Glyph icon="keyboard_arrow_down" size={24} />
            </span>
          </summary>
          <div className="mo-list__item-expand-body">{children}</div>
        </details>
      </li>
    );
  }
  const item =
    href !== undefined && !control && !disabled ? (
      <Link href={href} className={classes} aria-current={selected && !press ? 'true' : undefined} {...toggle} {...rest} {...handlers}>
        {content}
      </Link>
    ) : onClick && !control ? (
      <button
        type="button"
        className={classes}
        disabled={disabled}
        onClick={onClick}
        aria-pressed={picking ? !!selected : undefined}
        {...rest}
        {...handlers}
      >
        {content}
      </button>
    ) : (
      <div className={classes} aria-disabled={disabled && href !== undefined ? true : undefined} {...toggle} {...rest} {...handlers}>
        {content}
      </div>
    );
  return (
    <li role={presentation ? 'presentation' : undefined} {...li}>
      {actions != null && actions !== false && !(press && selecting) ? (
        <div className={listItemMultiActionClass}>
          {item}
          {actions}
        </div>
      ) : (
        item
      )}
      {children}
    </li>
  );
}
