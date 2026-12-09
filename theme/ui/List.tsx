// A list (m3.material.io/components/lists, .mo-list in ../styles/ui/list.css): items under each other (List, a <ul>), each
// (ListItem, an <li>) with what leads it, its headline, evt. its subhead over it (`subhead`, M3's overline, label small) and a supporting text
// under it (`supporting`), and what trails it. Its kind (`kind`: standard, the default, the items on what the list
// stands on, or segmented, M3 Expressive's, each item on its own surface with a small gap between them) and its dividers
// (`dividers`: full-width, the default for a standard list, inset (16 dp from the start, 24 dp from the end), middle-inset or
// none) are Material's. An item has one, two or three lines (`lines`): a headline alone is one (56 dp), with a supporting text two (72 dp;
// an empty text is no text, so an item never reserves a line it does not fill), with a subhead too three (88 dp); a supporting text of two lines needs
// `lines={3}`. What leads it: `leading` (anything: an icon, an image, a block's own), or Material's leading
// kinds, an icon (`leadingIcon`), an avatar (`leadingAvatar`: a letter or an image), an image (`leadingImage`) or a
// video's thumbnail (`leadingVideo`). What trails it: a trailing supporting text (`trailingSupporting`: a number, a
// date), anything (`trailing`: swatches, what is chosen) and an icon (`trailingIcon`: an arrow). With `control` the item is a choice, the theme's
// Checkbox, RadioButton or Switch before or after its text (`at`; a switch after it, the others before it by default),
// and a tap anywhere on the item changes it; its name is the headline. `selected`: the chosen one; `disabled`: it
// cannot be followed or changed. With `href` the item is a link (Link: on the site; in the editor only drawn), with
// `onClick` a button (what a tap does: the editor's rows), else a <div>; the rest (data-…, aria-…) on it, and
// `presentation` takes the <li>'s own role away (an item that is an option of a listbox: Search.tsx). `leadingIconSelected`:
// its icon in the selected colour (the open one, where the item itself is not drawn selected). `truncate`: its texts each
// on one line, cut off (a name, an address); else they wrap. `actions`: secondary actions beside it (icon buttons, a
// switch), a multi-action item (Material's) with the item its primary action; `children`: what is in its <li> after it
// (a sheet it opens, a text it folds out). `selectable`: on a phone (a touch or a pen) a long press selects it, or unselects
// it, through `onSelectedChange` (useLongPress, longPress.ts), the browser's own menu for a long press kept away; with
// `selecting` (while some item of its list is selected) a tap does the same instead of following or pressing it. Its
// `selected` is then that selection, told to screen readers by aria-pressed (a button) or as a checkbox (a link, a div). A selectable item draws
// Material's selection checkbox (ListItemSelectBox, one selection interaction per item, drawn like the theme's Checkbox but not an <input>:
// the item itself is the checkbox for screen readers): in the trailing slot of an item that has something leading it (an icon, an image, an
// avatar, a video: "With leading icon and trailing checkbox"), in the leading slot of a text-only item ("With leading checkbox"); with a mouse
// on the item pointed at or in focus (one box, nothing moves), on every item once some item is selected (`selecting`), never with a touch
// before that. A click on the box selects it; a tap on what leads the item (`selectOnLeading`, default on when something leads it) selects it
// with a touch or a pen, and opens nothing; with `onSelectDrag` the finger of the long press can go on across the list, selecting what it passes over; while selecting its trailing count, arrow and buttons (`actions`) are not shown. How it looks is the theme's. `expand` (with `expand` on its List: Material's "List - Expand",
// m3.material.io/components/lists/specs): the item folds out its `children` (a native <details>/<summary>, no script needed: the same
// `expandName` keeps one item of a list open at a time, `expandOpen` opens it, `expandProps` go on the <details>; the rest, as for
// every item, on its summary) and its trailing icon, a caret in a round container, turns over when it is open; the item is the summary,
// so it is the button for screen readers and the keyboard (Enter, Space). `className` after the list's own classes (its
// place in a block), and after an item's own on the item (its place on a screen). An Astro component without React gives its elements the same classes with listClasses and listItemClass.
// What leads an item, its leading icon, trailing supporting text and trailing icon are parts of their own (ListItemLeading,
// ListItemLeadingIcon, ListItemTrailingSupporting, ListItemTrailingIcon), so the editor's rows have the same; an icon is its name, as the site
// gives it, or an icon made, as the editor gives it (IconRef).
import { useId, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { Glyph, Svg, type IconRef } from '@morphemecms/cms/src/icon';
import { Link } from '@morphemecms/cms/src/standard/view';
import Avatar from '@theme/ui/Avatar';
import Checkbox from '@theme/ui/Checkbox';
import RadioButton from '@theme/ui/RadioButton';
import Switch, { type SwitchIcons } from '@theme/ui/Switch';
import { useLongPress } from '@theme/ui/longPress';

/** A list's kinds and dividers, and its items' lines, as Material 3 names them. */
export type ListKind = 'standard' | 'segmented';
export type ListDividers = 'full-width' | 'inset' | 'middle-inset' | 'none';
export type ListItemLines = 1 | 2 | 3;

/** A list's class. */
export const listClass = 'mo-list';

/** A standard list's class (Material 3 baseline). */
export const standardListClass = 'mo-list mo-is-not-prose';

/** A segmented list's class (Material 3 Expressive). */
export const segmentedListClass = 'mo-list mo-is-not-prose mo-list__segmented';

/** A list is never in the text's style (prose, which gives a <ul> its bullets, its indent and its space): its rows are
 * Material's, wherever it is drawn (the site, the editor, the Preview). */
const listOutOfProse = 'mo-is-not-prose';

/** A list's classes: its kind's (none for standard), its dividers' (none for full-width; a segmented list has none) and
 * `list-expand` for a list whose items fold out (Material's "List - Expand": ListItem `expand`). */
export const listClasses = (
  kind: ListKind = 'standard',
  dividers: ListDividers = kind === 'segmented' ? 'none' : 'full-width',
  expand = false,
) =>
  [
    listClass,
    listOutOfProse,
    kind === 'segmented' && 'mo-list__segmented',
    expand && 'mo-list__expand',
    dividers !== 'full-width' && `mo-list__dividers-${dividers}`,
  ]
    .filter(Boolean)
    .join(' ');

/** A multi-action item's class (Material's): on what holds an item's container, its primary action (a link or a button
 * with listItemClass), and its secondary actions (icon buttons, a switch) beside it, on one row, which has the primary
 * action's state (pointed at, pressed). Never an <li> of its own: the <li> holds it. */
export const listItemMultiActionClass = 'mo-list__item-multi-action';

/** A list item's classes: its lines' (true is two lines), and selected, disabled or dragged. */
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
}: { kind?: ListKind; dividers?: ListDividers; expand?: boolean } & HTMLAttributes<HTMLUListElement>) {
  return (
    <ul className={[listClasses(kind, dividers, expand), className].filter(Boolean).join(' ')} {...rest}>
      {children}
    </ul>
  );
}

/** An image before an item: its address and what it shows (empty: the headline says it). */
export type ListItemImage = { src: string; alt?: string };

/** A choice in an item: the theme's checkbox, radio button or switch, before or after the text (`at`). */
export type ListItemControl = {
  type: 'checkbox' | 'radio-button' | 'switch';
  at?: 'leading' | 'trailing';
  checked?: boolean;
  name?: string;
  value?: string;
  icons?: SwitchIcons;
};

/** What leads an item: anything (an image, a block's own). */
export function ListItemLeading({ children }: { children: ReactNode }) {
  return <span className="mo-list__item-leading">{children}</span>;
}

/** What leads an item, an icon (`icon`, or something drawn as one: `children`), in the muted colour; in the selected
 * colour in a selected item, or with `selected` (the open one, where the item itself is not drawn selected). */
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

/** What trails an item as text: a number, a date. */
export function ListItemTrailingSupporting({ children }: { children: ReactNode }) {
  return <span className="mo-list__item-trailing-supporting">{children}</span>;
}

/** What trails an item as an icon (an arrow), or anything (`children`). */
export function ListItemTrailingIcon({ icon, children }: { icon?: IconRef; children?: ReactNode }) {
  return <span className="mo-list__item-trailing">{icon ? <Glyph icon={icon} size={24} /> : children}</span>;
}

/** The checkbox of a selectable item (Material's selection control in a list item's slot): drawn as the theme's Checkbox, but
 * a <span> the item is not nested under an <input> by, hidden from screen readers (the item is the checkbox). A click on it
 * selects or unselects the item. */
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
  /** An image (or its placeholder) the caller draws, with `.mo-list__item-image` on it (srcset, sizes: a site's own image part). */
  leadingMedia?: ReactNode;
  /** Attributes of the item's <li> (hidden, data-…): the rest go on the item. */
  li?: HTMLAttributes<HTMLLIElement>;
  /** The small line over the headline (M3's overline; a card draws the same prop under its headline). */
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
  /** Dragged to another place (M3's dragged state: level 4 shadow, the 16 % state layer, the selected corners). */
  dragged?: boolean;
  presentation?: boolean;
  truncate?: boolean;
  actions?: ReactNode;
  /** A long press with a touch or a pen selects it (or unselects it): `onSelectedChange` with the opposite of `selected`. */
  selectable?: boolean;
  /** Some item of the list is selected: a tap selects or unselects it too, instead of what it does. */
  selecting?: boolean;
  /** A tap with a touch or a pen on what leads the item selects it (default: when something leads it). */
  selectOnLeading?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  /** After a long press that selected it, the finger stays down and is dragged across the list: told its place (x, y), as it moves and each
   * frame while it is held, so the list can select the items it passes over and scroll itself near its edges (useLongPress, longPress.ts). */
  onSelectDrag?: (x: number, y: number) => void;
  /** The item folds out its `children` (a <details>; its trailing icon is the caret). Its list has `expand` too. */
  expand?: boolean;
  /** Items of one list with the same name keep one open at a time (browsers that cannot do this allow several). */
  expandName?: string;
  /** Open (the editor's active row); left out, the item opens and closes by itself. */
  expandOpen?: boolean;
  /** Attributes of the <details> (a class, data-…, aria-…); the <li> and the summary have the rest. */
  expandProps?: { className?: string } & Record<string, unknown>;
  /** For an item whose headline holds fields (the editor's rows typed in place): a <summary> may not hold a control, so the item is a plain
   * container and its caret is a button of its own beside the headline (`aria-expanded`, `label` its name); `expandOpen` says if it is open. */
  expandToggle?: { label: string; onToggle: () => void };
  className?: string;
  children?: ReactNode;
} & Record<string, unknown>) {
  const id = useId();
  const press = useLongPress(
    selectable && onSelectedChange ? () => onSelectedChange(!selected) : undefined,
    !!selecting,
    selectable ? onSelectDrag : undefined,
  );
  // Nothing (null, false, an empty or blank text, a non-breaking space) is no line: a headline alone is Material's one-line item (56 dp,
  // label and trailing icon in the middle), and a second line is reserved only for a text that is there (72 dp), a third for a subhead
  // over it (88 dp). Material mixes the heights in one list ("Label text only", "Label text with supporting text").
  const shown = (v: ReactNode) => v != null && v !== false && v !== '' && !(typeof v === 'string' && v.trim() === '');
  const n: ListItemLines = lines ?? (shown(subhead) && shown(supporting) ? 3 : shown(supporting) || shown(subhead) ? 2 : 1);
  const at = control?.at ?? (control?.type === 'switch' ? 'trailing' : 'leading');

  // The choice: the theme's part, named by the headline and described by the supporting text, without a name of its own.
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

  // What leads the item that is not a choice: the item has a leading visual (the box goes after the text) or has none (the box leads).
  const hasLead = lead != null;
  const box = press && onSelectedChange && !control && (
    <ListItemSelectBox selected={!!selected} at={hasLead ? 'trailing' : 'leading'} onChange={() => onSelectedChange(!selected)} />
  );
  const shortcut = !!press && !control && hasLead && selectOnLeading !== false;

  const cut = truncate ? ' mo-truncate' : '';
  const text = (
    <>
      {shown(subhead) && <span className="mo-list__item-overline">{subhead}</span>}
      {/* Ids only for a choice, which they name and describe. */}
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
        // A second name for the choice's <input>, so a tap on the text (and, stretched, on the whole item) changes it.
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
  // While items are being selected, a tap toggles the item instead of following its link or pressing it: a button says
  // so with aria-pressed, a link or a plain item is a checkbox (aria-selected is only for options and rows).
  const picking = !!press && (!!selecting || !!selected);
  const toggle = picking ? { role: 'checkbox', 'aria-checked': !!selected } : undefined;
  // A tap with a touch or a pen on what leads the item starts the selection (not a mouse: it opens the item); the item's own press
  // handles the rest (a long press, a tap while selecting).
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
      <li role={presentation ? 'presentation' : undefined}>
        <div
          {...(open ? { open: true } : {})}
          className={['mo-list__item-expand', detailsClass].filter(Boolean).join(' ')}
          {...detailsRest}
        >
          <div className={`${classes} mo-list__item-expand-summary`} {...rest}>
            {content}
            <button
              type="button"
              className="mo-list__item-expand-icon mo-list__item-expand-button"
              aria-expanded={open}
              aria-label={expandToggle.label}
              onClick={expandToggle.onToggle}
            >
              <Glyph icon="keyboard_arrow_down" size={24} />
            </button>
          </div>
          <div className="mo-list__item-expand-body" hidden={!open}>
            {children}
          </div>
        </div>
      </li>
    );
  }
  if (expand) {
    const { className: detailsClass, ...detailsRest } = expandProps ?? {};
    return (
      <li role={presentation ? 'presentation' : undefined}>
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
