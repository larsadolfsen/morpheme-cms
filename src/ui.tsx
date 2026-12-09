// The editor's parts: every button, field, switch, chip and row a screen is made of, each with one
// look, set here. A screen uses these and never writes the classes of a button or a field itself
// (CLAUDE.md), so the editor looks the same everywhere and a change here changes it everywhere. They
// are all shown, in every state, on the screen #developer/parts (Parts.tsx). The screen itself, with its top bar,
// is Screen.tsx.
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useCallback,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ChangeEvent,
  type CSSProperties,
  type DialogHTMLAttributes,
  type DOMAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type FocusEvent,
  type FormEvent,
  type MouseEvent,
  type PointerEvent,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
  type TextareaHTMLAttributes,
} from 'react';
import { createPortal } from 'react-dom';
import {
  SiteBadge,
  SiteBottomSheet,
  SiteBottomSheetHeader,
  siteFollowKeyboard,
  siteBottomSheetContainerClass,
  siteBottomSheetFitClass,
  siteBottomSheetFullClass,
  SiteButton,
  SiteCard,
  siteCardClass,
  siteListClass,
  siteListClasses,
  SiteList,
  SiteListItem,
  SiteListItemLeadingIcon,
  SiteMenu,
  SiteMenuItem,
  SiteMenuDivider,
  sitePlaceMenu,
  SiteCarousel,
  SiteCheckbox,
  SiteChip,
  SiteChipSet,
  SiteDivider,
  SiteDatePicker,
  SiteDialog,
  siteDialogModalClass,
  SiteFab,
  SiteFabMenu,
  SiteIconButton,
  SiteLoadingIndicator,
  SiteSkeletonLoader,
  SiteSkeletonRegion,
  SiteCircularProgressIndicator,
  SiteSearchBar,
  SiteSearchBarButton,
  SiteNavigationDrawer,
  SiteNavigationRail,
  SiteNavigationRailItem,
  SiteNavigationDrawerBack,
  SiteNavigationDrawerItem,
  SiteNavigationDrawerRow,
  SiteNavigationDrawerSection,
  SiteNavigationDrawerSubitem,
  SiteNavigationDrawerToggle,
  siteNavigationDrawerBleedClass,
  siteNavigationDrawerDialogClass,
  siteFocusNavigationDrawerItem,
  SiteButtonGroup,
  SiteChoiceGroup,
  SiteRadioButton,
  SiteSideSheet,
  siteSheetLeft,
  SiteTab,
  SiteTabs,
  SiteSlider,
  SiteSettingRow,
  SiteSwitch,
  SiteTextField,
  SiteToolbar,
  SiteAppBar,
  SiteTextFieldButton,
  SiteTimePicker,
  dayPeriods,
  setUpFabMenu,
  siteRipples,
} from './themeUi';
import { locale, t } from './i18n';
import { Announce, LoadAnnounce } from './useAnnounce';
import { useRegisterFab } from './fabPresence';
import { InEditor, type ButtonKind, type IconButtonKind } from './standard/view';
import { SvgFile, Icon as MaterialIcon, materialIcon, type IconComponent as Icon, type IconRef } from './icon';
import { filterIconNames, ICON_CATEGORIES, iconLabel, inIconCategory } from '../lib/materialIcon.mjs';
import { countries, countryName, dialCodes, flagOf, regionOf } from './countries';
import { byText } from './schema';
import { contrast } from '../lib/colors';
import { isActionEnter } from '../lib/enterKey.mjs';
import { inTransition, motionTiming } from '../lib/motion';
import { atLeast, type Breakpoint } from '../lib/breakpoints.mjs';
import { swipeCloses } from '../lib/drawer-swipe.mjs';
import { menuLayout } from '../lib/menu-layout.mjs';
import { nextInMenu } from '../lib/menuTypeAhead.mjs';
import { ariaShortcut, shortcutText } from './shortcuts';
import { safeImageSrc } from '../lib/safe-url.mjs';
import { scoreOf } from '../lib/score.mjs';

// The parts Material 3 has (a button, an icon button, a chip, a carousel …) are the theme's UI parts
// (packages/editor/theme/ui/, through themeUi.ts), the same the site draws, in the theme's design (its ui.css and
// styles/global.css): here only what the editor gives them (its icons, what a tap does). The editor's own parts (the
// SEO rating, the colour field, the form's layout …) take the theme's design from its variables (--mo-comp-block-radius,
// --mo-comp-block-radius-small, --mo-comp-block-shadow and the site's colours).

// ---------------------------------------------------------------------------------------------------
// Buttons

/** The theme's button (Material 3's buttons): filled, the one thing to do; tonal, an important step that is not the
 * main one; elevated, one on a coloured background; outlined, another choice beside it ("Cancel" too); text, a small
 * step on the side (Remove, Add). small (the default, 40 dp): the width of its text on every screen (Save changes, Change image, Add tag). */
export type { ButtonKind };
export type ButtonSize = 'small';

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & {
  kind?: ButtonKind;
  size?: ButtonSize;
  /** `error`: a danger button (it deletes or removes), outlined or filled in the error role. */
  tone?: 'error';
  /** Before the text. */
  icon?: Icon;
  /** Its action runs: disabled, and after a moment a loading indicator. */
  busy?: boolean;
  type?: 'button' | 'submit';
};

export function Button({ icon: Glyph, className, children, ...rest }: ButtonProps) {
  return (
    <SiteButton icon={Glyph && <Glyph />} className={className} {...rest}>
      {children}
    </SiteButton>
  );
}

/** A link that looks like a Button: to another screen, or a file to open or download. */
export function LinkButton({
  icon: Glyph,
  className,
  href = '',
  children,
  ...rest
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'type'> & { kind?: ButtonKind; size?: ButtonSize; icon?: Icon }) {
  return (
    <SiteButton href={href} icon={Glyph && <Glyph />} className={className} {...rest}>
      {children}
    </SiteButton>
  );
}

/** The theme's icon button: standard (grey: every icon button, the screen's own actions too) or filled (confirms: a
 * tick); `selected`: marked, while what it does applies (a filter, the open one); `badge`: how many are new (a
 * number), or that something is (true), which `label` says too, as the label is the button's name. */
type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'> & {
  /** A Phosphor-shaped icon, or a Material Symbols name (drawn by the shared Icon, in the pack in use). */
  icon: Icon | string;
  /** What it does: its name for screen readers and its tooltip. */
  label: string;
  /** Its key as people read it here ("Ctrl+K"): after the name in the tooltip. Put `aria-keyshortcuts` on the button too. */
  shortcut?: string;
  kind?: IconButtonKind;
  selected?: boolean;
  badge?: number | boolean;
  /** Its action runs: disabled, and after a moment a loading indicator. */
  busy?: boolean;
  type?: 'button' | 'submit';
};

export function IconButton({ icon: Glyph, label, shortcut, ...rest }: IconButtonProps) {
  // The key stands after the name in the tooltip ("Search  Ctrl+K"); the name for screen readers stays the name.
  const tooltip = useTooltip(shortcut ? `${label}  ${shortcut}` : label, rest);
  return (
    <>
      <SiteIconButton icon={typeof Glyph === 'string' ? Glyph : <Glyph />} label={label} {...rest} {...tooltip.on} />
      {tooltip.tip}
    </>
  );
}

/** A link that looks like an IconButton (+ on a list, View on the website, the account). */
export function IconLink({
  icon: Glyph,
  label,
  href = '',
  ...rest
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'type'> & {
  icon: Icon | string;
  label: string;
  kind?: IconButtonKind;
  selected?: boolean;
  badge?: number | boolean;
}) {
  const tooltip = useTooltip(label, rest);
  return (
    <>
      <SiteIconButton icon={typeof Glyph === 'string' ? Glyph : <Glyph />} label={label} href={href} {...rest} {...tooltip.on} />
      {tooltip.tip}
    </>
  );
}

/** A tool in the text's bar (MarkdownEditor.tsx): the theme's icon button, 44 by 44 dp with a 20 dp icon (owner decision, 13 Nov: the
 * editor's bar and menus are 44, not 48), and it keeps the cursor in the text while it is tapped. With `menu` it opens a Menu
 * under it (Text style, List, Alignment, Color): the theme's text button with the icon and a small arrow after it. With `popup` it is the
 * bar's `⋮`: an icon button that opens a menu (aria-haspopup, aria-expanded). With `count` it is the block selection's count with a cross. `disabled`: it does not apply now. */
export function ToolbarButton({
  ref,
  icon: Glyph,
  label,
  selected,
  menu,
  popup,
  count,
  text,
  disabled,
  reason,
  shortcutKey,
  onClick,
}: {
  ref?: Ref<HTMLButtonElement>;
  icon?: Icon;
  label: string;
  /** Its key, as the registry writes it ('Mod+B'): after the name in the tooltip ("Bold  Ctrl+B") and its `aria-keyshortcuts`. */
  shortcutKey?: string;
  /** A labelled text button with no icon, drawn exactly this many dp wide (Alt text; its width is planned on the bar, textBar.mjs). M3: a toolbar's
   * slots "can be populated by buttons, icon buttons, images, text fields, or any kind of custom component" (components/toolbars/guidelines). */
  text?: { width: number };
  /** The block selection's count: the icon (a cross) and this number in the theme's text button, two slots wide; tapping it clears the selection. */
  count?: number;
  /** Marked while it applies where the cursor is (bold); undefined for a tool that is not on or off. */
  selected?: boolean;
  /** It opens a Menu, with an arrow after its icon: whether the menu is open. */
  menu?: boolean;
  /** It is the `⋮` with a menu and no arrow: whether the menu is open. */
  popup?: boolean;
  disabled?: boolean;
  /** Why it is disabled: its `aria-description` and `title` (M3 prints no other way to say it). */
  reason?: string;
  onClick: (e: MouseEvent<HTMLButtonElement>) => void;
}) {
  const tooltip = useTooltip(shortcutKey ? `${label}  ${shortcutText(shortcutKey)}` : label);
  const own = {
    'aria-keyshortcuts': shortcutKey ? ariaShortcut(shortcutKey) : undefined,
    'aria-pressed': selected,
    'aria-expanded': menu ?? popup,
    'aria-haspopup': popup === undefined && menu === undefined ? undefined : ('menu' as const),
    disabled,
    ...(disabled && reason ? { 'aria-description': reason, title: reason } : {}),
    onMouseDown: (e: MouseEvent) => e.preventDefault(),
    onClick,
    ...tooltip.on,
  };
  if (text)
    return (
      <>
        <SiteButton
          ref={ref}
          kind="text"
          size="xsmall"
          aria-label={label}
          className="mo-toolbar__text-button"
          style={{ ...toolbarTextSize, width: `${text.width / 16}rem` }}
          {...own}
        >
          {label}
        </SiteButton>
        {tooltip.tip}
      </>
    );
  if (count !== undefined)
    return (
      <>
        <SiteButton
          kind="text"
          size="xsmall"
          icon={Glyph && <Glyph />}
          aria-label={label}
          className="mo-toolbar__count-button"
          style={toolbarMenuSize}
          {...own}
        >
          {count}
        </SiteButton>
        {tooltip.tip}
      </>
    );
  return (
    <>
      {menu === undefined ? (
        <SiteIconButton ref={ref} icon={Glyph ? <Glyph /> : <></>} label={label} selected={selected} {...own} />
      ) : (
        <SiteButton
          kind="text"
          size="xsmall"
          icon={Glyph && <Glyph />}
          trailingIcon={<MaterialIcon name="keyboard_arrow_down" size={18} />}
          aria-label={label}
          className="mo-toolbar__menu-button"
          style={toolbarMenuSize}
          {...own}
        >
          {null}
        </SiteButton>
      )}
      {tooltip.tip}
    </>
  );
}

/** The theme's toolbar (Material 3's docked toolbar, 64 dp) with the text's tools (MarkdownEditor.tsx); `className` places it. */
export function Toolbar({
  ref,
  label,
  className,
  children,
}: {
  ref?: Ref<HTMLDivElement>;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <SiteToolbar ref={ref} label={label} kind="docked" className={className}>
      {children}
    </SiteToolbar>
  );
}

// A tool with a text or a menu in the bar keeps the width its place in the plan has (48 dp, the icon button's target, textBar.mjs); the
// buttons' own sizes, icon sizes and density are the theme's (Material 3: small icon button 40 dp, icon 24 dp, target 48 dp).
const toolbarTextSize = { minHeight: '2.5rem', justifyContent: 'center', paddingInline: '0', whiteSpace: 'nowrap' } as CSSProperties;
const toolbarMenuSize = { width: '3rem', minHeight: '2.5rem', justifyContent: 'center', paddingInline: '0', gap: '0' } as CSSProperties;

// ---------------------------------------------------------------------------------------------------
// Tooltips
// The handlers of an element that has a tooltip, which it may have itself too (they are both called).
type TooltipHandlers = Pick<
  DOMAttributes<HTMLElement>,
  'onPointerEnter' | 'onPointerLeave' | 'onPointerDown' | 'onFocus' | 'onBlur' | 'onKeyDown'
>;

/** Where a tooltip goes: under what it is about, in the middle, or over it when there is no room under it;
 * always inside the window. */
function placeTip(tip: HTMLElement, anchor: Element) {
  const at = anchor.getBoundingClientRect();
  const gap = 4;
  const below = at.bottom + gap + tip.offsetHeight <= innerHeight - 8;
  tip.style.top = `${below ? at.bottom + gap : at.top - gap - tip.offsetHeight}px`;
  tip.style.left = `${Math.max(8, Math.min(at.left + at.width / 2 - tip.offsetWidth / 2, innerWidth - tip.offsetWidth - 8))}px`;
}

/** An element's name as a tooltip (`on`: its handlers, `tip`: beside it): the theme's plain tooltip (.mo-tooltip.mo-is-plain in
 * its ui.css), shown after a moment under the mouse, and at once when the element gets the focus from the keyboard;
 * gone when the mouse leaves, on a tap, on Escape and when it loses the focus. Not on a phone, where the element's name
 * is read out instead. It is a popover (.mo-editor-tooltip in editor.css), so it stands over everything, also a sheet, and
 * is not cut off by a list's frame. `own`: the element's own handlers, called too. It is not read out, as it says the
 * element's name. */
function useTooltip(text: string, own: TooltipHandlers = {}) {
  const tip = useRef<HTMLSpanElement>(null);
  const timer = useRef<number>(undefined);
  const shownAt = useRef<HTMLElement | null>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const show = (anchor: Element) => {
    const el = tip.current;
    if (!el?.showPopover || !anchor.isConnected) return;
    try {
      if (!el.matches(':popover-open')) el.showPopover();
      // Only one tooltip is open at a time, so one anchor name does: the CSS (editor.css, .mo-editor-tooltip) places it at the element.
      if (anchoredByCss) setAnchorNames(anchor as HTMLElement, [...anchorNames(anchor as HTMLElement), '--editor-tooltip']);
      else placeTip(el, anchor);
      shownAt.current = anchor as HTMLElement;
    } catch {}
  };
  const hide = () => {
    clearTimeout(timer.current);
    const el = tip.current;
    // Only its own name goes: a menu open at the same button keeps the name it is placed by.
    if (shownAt.current)
      setAnchorNames(
        shownAt.current,
        anchorNames(shownAt.current).filter((n) => n !== '--editor-tooltip'),
      );
    shownAt.current = null;
    try {
      if (el?.matches(':popover-open')) el.hidePopover();
    } catch {}
  };
  const on: TooltipHandlers = {
    onPointerEnter: (e) => {
      own.onPointerEnter?.(e);
      if (e.pointerType === 'touch') return;
      const anchor = e.currentTarget;
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => show(anchor), 500);
    },
    onPointerLeave: (e) => {
      own.onPointerLeave?.(e);
      hide();
    },
    onPointerDown: (e) => {
      own.onPointerDown?.(e);
      hide();
    },
    onFocus: (e: FocusEvent<HTMLElement>) => {
      own.onFocus?.(e);
      if (e.currentTarget.matches(':focus-visible')) show(e.currentTarget);
    },
    onBlur: (e) => {
      own.onBlur?.(e);
      hide();
    },
    onKeyDown: (e) => {
      own.onKeyDown?.(e);
      // Escape, and the keys that open or press the button: the tip is gone before the menu it opens is drawn under the button.
      if (['Escape', 'Enter', ' '].includes(e.key)) hide();
    },
  };
  return {
    on,
    tip: (
      <span ref={tip} popover="manual" role="tooltip" aria-hidden className="mo-is-plain mo-editor-tooltip">
        {text}
      </span>
    ),
  };
}

// ---------------------------------------------------------------------------------------------------
// Fields

/** What a field says in itself, as the theme's text field does: its name on its edge (`label`; without it, it is named
 * by its form's Label or by `aria-label`), what it does under it (`hint`), what is wrong instead (`problem`, the field
 * marked; aria-invalid marks it without saying why) and how much it should have at most (`limit`: 12/60, marked past
 * it). */
export type InField = { label?: string; hint?: ReactNode; problem?: string; limit?: number };

const error = (problem: string | undefined, invalid: unknown) => problem || (invalid ? true : undefined);

/** What is wrong with a field by the editor's own rules (fieldProblem in check.ts), as the line under it: it is the browser's
 * own validity too (setCustomValidity), so the field is marked (`:user-invalid`) once it has been worked in, and only while it
 * is wrong. `problem` (InField) marks it at once, as when Save stops there (useWrongField). */
export type Invalid = { invalid?: string };

/** The theme's text field, with what it says in itself (InField) and what is wrong with it (Invalid). `invalidFallback`: the
 * words for what the browser finds wrong that the editor's rules do not name (a number field's text that is not a number,
 * validity.badInput). `className` goes on the field around the <input> (its width, its place). */
export function TextField({
  label,
  hint,
  problem,
  limit,
  invalid,
  invalidFallback,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> &
  InField &
  Invalid & { invalidFallback?: string; suffix?: string; trailing?: ReactNode; ref?: Ref<HTMLInputElement> }) {
  return (
    <SiteTextField
      label={label}
      supporting={hint}
      error={error(problem, rest['aria-invalid'])}
      invalid={!!invalid}
      invalidText={invalid ?? invalidFallback}
      limit={limit}
      {...rest}
    />
  );
}

/** The theme's text field of several lines (`rows` high), as TextField. */
export function TextArea({
  label,
  hint,
  problem,
  limit,
  invalid,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement> & InField & Invalid) {
  return (
    <SiteTextField
      multiline
      label={label}
      supporting={hint}
      error={error(problem, rest['aria-invalid'])}
      invalid={!!invalid}
      invalidText={invalid}
      limit={limit}
      {...rest}
    />
  );
}

/** The theme's date picker (Material 3's): a field to type a date in, with the calendar that picks it, with what it
 * says in itself (InField: under it the date's format when it has no hint) and its texts in the editor's language.
 * `value`: the day, as it is saved (2026-11-02), or '' for none. */
export function DatePicker({
  id,
  label = '',
  hint,
  problem,
  value,
  onChange,
}: InField & { id: string; value: string; onChange: (value: string) => void }) {
  return (
    <SiteDatePicker
      id={id}
      name={id}
      label={label}
      supporting={hint}
      error={problem}
      value={value}
      texts={{ locale, ...t.common.datePicker }}
      onChange={(day: string) => onChange(day)}
    />
  );
}

/** The theme's time picker (Material 3's): a field to type a time in, with the clock that picks it, as DatePicker.
 * `value`: the time (12:00), or '' for none. */
export function TimePicker({
  id,
  label = '',
  hint,
  problem,
  value,
  onChange,
}: InField & { id: string; value: string; onChange: (value: string) => void }) {
  const [am, pm] = dayPeriods(locale);
  const { time, ...texts } = t.common.timePicker;
  return (
    <SiteTimePicker
      id={id}
      name={id}
      label={label || time}
      supporting={hint}
      error={problem}
      value={value}
      timeFormat={hour12 ? '12h' : '24h'}
      texts={{ locale, am, pm, ...texts }}
      onChange={onChange}
    />
  );
}

// Whether the editor's language writes the time with AM and PM.
const hour12 = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hour12 ?? false;

/** A date and a time ("2026-03-01T12:00", as it is saved): the theme's DatePicker with the field's name, and its
 * TimePicker beside it. A day without a time is at midnight; without a day it is none (''). */
export function DateTimeField({
  id,
  value,
  onChange,
  ...field
}: InField & { id: string; value: string; onChange: (value: string) => void }) {
  const [day = '', time = ''] = value.split('T');
  const join = (d: string, h: string) => (d ? `${d}T${h || '00:00'}` : '');
  // One column while the field's own box is narrow, two when it has room: a container query, so a side panel in a wide window stacks too.
  return (
    <div className="mo-editor-date-time-field">
      <div className="mo-editor-date-time-field-row">
        <DatePicker id={id} {...field} value={day} onChange={(d) => onChange(join(d, time))} />
        <TimePicker id={`${id}-time`} value={time.slice(0, 5)} onChange={(h) => onChange(join(day, h))} />
      </div>
    </div>
  );
}

/** A field that is tapped to choose (Select, PagePicker, a phone number's country code): the theme's TextFieldButton,
 * a button in the text field, or with `href` a link (to a page with the choices), showing what is chosen (`children`)
 * with what it says in itself (InField) and an arrow at its end (`arrow`: CaretDown, the default, opens a sheet;
 * CaretRight leads to a page); `size="small"`: a small box without the name, for a row's choice (MenuRow). */
export function ChoiceField({
  href,
  arrow: Arrow = materialIcon('keyboard_arrow_down'),
  size,
  label,
  hint,
  problem,
  children,
  ...rest
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & InField & { href?: string; arrow?: Icon; size?: 'small' }) {
  return (
    <SiteTextFieldButton label={label} supporting={hint} error={problem} size={size} href={href} trailingIcon={<Arrow />} {...rest}>
      {children}
    </SiteTextFieldButton>
  );
}

// A colour as it is typed: with or without #, three or six hex digits; as #rrggbb, or '' when it is none.
function colorOf(typed: string): string {
  const hex = typed.trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{6}$/.test(hex)) return `#${hex}`;
  if (/^[0-9a-f]{3}$/.test(hex)) return `#${[...hex].map((c) => c + c).join('')}`;
  return '';
}

// A colour as its hue (0-360), saturation and brightness (0-1), as the colour sheet picks it.
type Hsv = { h: number; s: number; v: number };

function hsvOf(color: string): Hsv {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s: max ? d / max : 0, v: max };
}

function hexOf({ h, s, v }: Hsv): string {
  const part = (n: number) => {
    const k = (n + h / 60) % 6;
    const c = v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(c * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${part(5)}${part(3)}${part(1)}`;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));
// The edge of a swatch: grey, so a light and a dark colour both show on a light and a dark sheet.
const swatchEdge = 'mo-editor-swatch-edge';
const percent = (n: number) => `${Math.round(n * 100)} %`;

/** The colour as text, to type or paste (with or without #, also three digits). What is typed is taken
 * as soon as it is a colour; one that is not says so under the field when it is left. */
function ColorText({ id, value, label, onChange }: { id: string; value: string; label?: string; onChange: (value: string) => void }) {
  const [typed, setTyped] = useState(value);
  const [wrong, setWrong] = useState(false);
  // A new colour from outside (the sheet, "Reset to default colors") replaces what was typed.
  useEffect(() => {
    if (colorOf(typed) !== value) setTyped(value);
    setWrong(false);
  }, [value]);
  return (
    <SiteTextField
      id={id}
      aria-label={label}
      className="mo-fill mo-editor-hex-input"
      error={wrong ? t.common.notAColor : undefined}
      value={typed}
      spellCheck={false}
      autoCapitalize="off"
      onChange={(e: ChangeEvent<HTMLInputElement>) => {
        setTyped(e.target.value);
        const color = colorOf(e.target.value);
        if (color) {
          setWrong(false);
          if (color !== value) onChange(color);
        }
      }}
      onKeyDown={(e: KeyboardEvent) => e.key === 'Enter' && e.preventDefault()}
      onBlur={() => {
        const color = colorOf(typed);
        if (color) setTyped(color);
        setWrong(!color);
      }}
    />
  );
}

// Where a finger or the mouse is on an element, from 0 to 1 across and down, while it is held down.
function drag(onMove: (x: number, y: number) => void) {
  const at = (e: PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    onMove(clamp((e.clientX - box.left) / box.width), clamp((e.clientY - box.top) / box.height));
  };
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      at(e);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => e.currentTarget.hasPointerCapture(e.pointerId) && at(e),
  };
}

// A field to drag in (the colour sheet's shades and hues, the colour wheel), and the round thumb on it.
const ring = 'mo-editor-drag-field';
const thumb = 'mo-editor-drag-thumb';

/** What is in the sheet a colour is picked in (ColorField): a field with its shades (saturation across,
 * brightness up) and a bar with the hues, both to drag in or move with the arrow keys; what it was and
 * what it becomes side by side, with the colour as text; and the colours to pick from (`swatches`, the
 * site's). "Use color" takes it, "Use and lock" (with `onLock`) takes it and locks it, "Cancel" and the cross
 * leave it as it was. Made again each time the sheet opens, so it starts from the colour the field has. */
function ColorSheet({
  id,
  title,
  value,
  swatches,
  onChange,
  onLock,
  onClose,
}: {
  id: string;
  title: string;
  value: string;
  swatches?: string[];
  onChange: (value: string) => void;
  /** "Use and lock" as well: takes the colour and locks it (a base colour of the generator, ColorTiles). */
  onLock?: (value: string) => void;
  onClose: () => void;
}) {
  const s = t.common.colorSheet;
  const [hsv, setHsv] = useState(() => hsvOf(value));
  const color = hexOf(hsv);
  // A colour typed or tapped: the hue is kept when it has none (grey, white, black).
  const take = (c: string) => {
    const next = hsvOf(c);
    setHsv((old) => ({ ...next, h: next.s && next.v ? next.h : old.h }));
  };
  const keys = (e: KeyboardEvent, move: Partial<Record<string, (c: Hsv) => Hsv>>) => {
    const step = move[e.key];
    if (!step) return;
    e.preventDefault();
    setHsv(step);
  };
  return (
    <>
      <SheetTitle title={title} onClose={onClose} />
      <SheetBody>
        <div
          role="slider"
          tabIndex={0}
          aria-label={s.shade}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(hsv.s * 100)}
          aria-valuetext={s.shadeValue(percent(hsv.s), percent(hsv.v))}
          className={`mo-editor-shade-field ${ring}`}
          style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))` }}
          {...drag((x, y) => setHsv((c) => ({ ...c, s: x, v: 1 - y })))}
          onKeyDown={(e) =>
            keys(e, {
              ArrowLeft: (c) => ({ ...c, s: clamp(c.s - 0.02) }),
              ArrowRight: (c) => ({ ...c, s: clamp(c.s + 0.02) }),
              ArrowDown: (c) => ({ ...c, v: clamp(c.v - 0.02) }),
              ArrowUp: (c) => ({ ...c, v: clamp(c.v + 0.02) }),
            })
          }
        >
          <span
            className={`${thumb} mo-editor-shade-thumb`}
            style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: color }}
          />
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label={s.hue}
          aria-valuemin={0}
          aria-valuemax={360}
          aria-valuenow={Math.round(hsv.h)}
          className={`mo-editor-hue-field ${ring}`}
          style={{ background: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)' }}
          {...drag((x) => setHsv((c) => ({ ...c, h: x * 360 })))}
          onKeyDown={(e) =>
            keys(e, {
              ArrowLeft: (c) => ({ ...c, h: Math.max(0, c.h - 4) }),
              ArrowDown: (c) => ({ ...c, h: Math.max(0, c.h - 4) }),
              ArrowRight: (c) => ({ ...c, h: Math.min(360, c.h + 4) }),
              ArrowUp: (c) => ({ ...c, h: Math.min(360, c.h + 4) }),
            })
          }
        >
          <span
            className={`${thumb} mo-editor-hue-thumb`}
            style={{ left: `${(hsv.h / 360) * 100}%`, background: `hsl(${hsv.h} 100% 50%)` }}
          />
        </div>
        <div className="mo-row mo-row-start mo-editor-color-row">
          <div className={`mo-keep mo-editor-color-compare ${swatchEdge}`}>
            <span
              role="img"
              aria-label={s.before}
              title={s.before}
              className="mo-editor-color-compare-half"
              style={{ background: value }}
            />
            <span role="img" aria-label={s.after} title={s.after} className="mo-editor-color-compare-half" style={{ background: color }} />
          </div>
          <ColorText id={`${id}-sheet`} label={s.code} value={color} onChange={take} />
        </div>
        {!!swatches?.length && (
          <div>
            <h3 className="mo-editor-swatches-title">{s.swatches}</h3>
            <div role="group" aria-label={s.swatches} className="mo-grid mo-editor-swatch-grid">
              {swatches.map((c) => (
                <ChoiceTile key={c} selected={c === color} label={c} onClick={() => take(c)}>
                  <span className={`mo-editor-swatch ${swatchEdge}`} style={{ background: c }} />
                </ChoiceTile>
              ))}
            </div>
          </div>
        )}
      </SheetBody>
      <SheetActions
        onCancel={onClose}
        onDone={() => {
          if (color !== value) onChange(color);
          onClose();
        }}
        done={s.use}
        start={
          onLock && (
            <Button
              kind="outlined"
              onClick={() => {
                onLock(color);
                onClose();
              }}
            >
              {s.useAndLock}
            </Button>
          )
        }
      />
    </>
  );
}

/** A colour (#rrggbb): a round swatch that opens the colour sheet (ColorSheet), with the colours to pick
 * from in it (`swatches`), and the colour as text beside it, to type or paste. */
export function ColorField({
  id,
  value,
  label,
  swatches,
  onChange,
}: {
  id: string;
  value: string;
  /** The colour's name: the sheet's title, and the swatch's label for screen readers. */
  label: string;
  /** Colours to pick from in the sheet (the site's other colours). */
  swatches?: string[];
  onChange: (value: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Counts the times the sheet is opened, so it starts again each time.
  const [opened, setOpened] = useState(0);
  const close = () => dialog.current?.close();
  return (
    <div className="mo-row mo-row-start mo-editor-color-row">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={t.common.pickColor(label)}
        title={t.common.pickColor(label)}
        className={`mo-editor-color-button ${swatchEdge}`}
        style={{ background: value }}
        onClick={() => {
          setOpened((n) => n + 1);
          dialog.current?.showModal();
          // The sheet has the focus, not its first button (CLAUDE.md).
          dialog.current?.focus();
        }}
      />
      <ColorText id={id} value={value} onChange={onChange} />
      <BottomSheet ref={dialog} tabIndex={-1} aria-label={label} onClick={(e) => e.target === dialog.current && close()}>
        {opened > 0 && (
          <ColorSheet key={opened} id={id} title={label} value={value} swatches={swatches} onChange={onChange} onClose={close} />
        )}
      </BottomSheet>
    </div>
  );
}

/** A field's name above it, and what to write under the name (muted). Without `htmlFor` (a list, a
 * name over more than one field) the name is a text, not a label. */
export function Label({ htmlFor, children, hint }: { htmlFor?: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <>
      {htmlFor ? (
        <label htmlFor={htmlFor} className="mo-type-label-large mo-editor-field-label mo-editor-field-label-block">
          {children}
        </label>
      ) : (
        <p className="mo-type-label-large mo-editor-field-label">{children}</p>
      )}
      {hint && <SupportingText className="mo-editor-field-hint">{hint}</SupportingText>}
    </>
  );
}

/** Small muted text under a field or a part: what it does, what happens. */
export function SupportingText({
  id,
  children,
  className = '',
  medium,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  /** Body medium (14/20), the List part's supporting text, instead of body small. */
  medium?: boolean;
}) {
  return (
    <span id={id} className={`${medium ? 'mo-type-body-medium' : 'mo-type-body-small'} mo-editor-supporting-text ${className}`}>
      {children}
    </span>
  );
}

/** The close button in the top end corner of a card that can be closed (a Notice, the first-run card): the
 * card must be `relative`. */
export function CloseButton({ onClick }: { onClick: () => void }) {
  return <IconButton icon={materialIcon('close')} label={t.common.close} onClick={onClick} className="mo-editor-close-button" />;
}

/** A message at the top of a screen about what it shows (an earlier version of a page): the theme's outlined card with a
 * title, a text, and what can be done about it (a small button). With `onClose` it can be closed: the close button in
 * its top end corner (what was updated since the last visit, on the start screen). */
export function Notice({
  title,
  children,
  action,
  role = 'status',
  onClose,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
  /** `alert` for what went wrong just now (a save that failed): said at once, through the announcer (an alert that comes into the page with its text is often not read). */
  role?: 'status' | 'alert';
  onClose?: () => void;
}) {
  return (
    <SiteCard
      kind="outlined"
      role={role === 'alert' ? undefined : role}
      className={onClose ? 'mo-editor-gapped-100 mo-editor-notice mo-editor-notice-closable' : 'mo-editor-gapped-100 mo-editor-notice'}
    >
      {role === 'alert' && <Announce text={`${title} ${nodeText(children)}`} urgent />}
      <p className="mo-type-title-small mo-editor-notice-title">{title}</p>
      <div className="mo-type-body-medium mo-editor-notice-text">{children}</div>
      {action}
      {onClose && <CloseButton onClick={onClose} />}
    </SiteCard>
  );
}

/** The search over a list: the theme's search bar, searching in place (SearchBar in its Search.tsx). */
export function SearchBar({
  value,
  onChange,
  label,
  className = '',
  inputRef,
}: {
  value: string;
  onChange: (value: string) => void;
  /** What is searched, for screen readers ("Search the images"). */
  label: string;
  className?: string;
  inputRef?: Ref<HTMLInputElement>;
}) {
  return (
    <SiteSearchBar
      label={label}
      placeholder={t.common.search}
      className={`mo-editor-search-field ${className}`}
      ref={inputRef}
      value={value}
      onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
    />
  );
}

/** The search bar that opens the search view (the start screen's, in the top bar or in the page): the theme's contained bar as a button (SearchBarButton in
 * its Search.tsx). `label` is its hint and its name; `open` says whether the view it opens is open; `keys` is the shortcut for screen readers. */
export function SearchBarButton({
  label,
  open,
  keys,
  onOpen,
  className = '',
}: {
  label: string;
  open: boolean;
  keys?: string;
  onOpen: (button: HTMLButtonElement) => void;
  className?: string;
}) {
  return (
    <SiteSearchBarButton
      label={label}
      className={className}
      aria-expanded={open}
      aria-keyshortcuts={keys}
      data-search-bar-button=""
      // Pressing it keeps the focus and the selection in the text, and the active block: the view lists their actions first.
      data-keeps-block=""
      onMouseDown={(e: MouseEvent) => e.preventDefault()}
      onClick={(e: MouseEvent<HTMLButtonElement>) => onOpen(e.currentTarget)}
    />
  );
}

/** The search over a list with the icon buttons beside it, always in this order: `sort` (the arrows), `filter` (the
 * funnel), `date` (the calendar), `seo` (Google) and `view` (the menu or the list), each only when given. Every search
 * with buttons beside it is this, so the buttons stand in the same order on every screen; `className` places the row. */
export function SearchRow({
  sort,
  filter,
  date,
  seo,
  view,
  className = '',
  ...search
}: Omit<Parameters<typeof SearchBar>[0], 'className'> & {
  sort?: ReactNode;
  filter?: ReactNode;
  date?: ReactNode;
  seo?: ReactNode;
  view?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mo-editor-search-row ${className}`}>
      <SearchBar {...search} className="mo-editor-search-fill" />
      {[sort, filter, date, seo, view].map(
        (tool, i) =>
          tool && (
            <span key={i} className="mo-keep">
              {tool}
            </span>
          ),
      )}
    </div>
  );
}

/** The theme's slider, with its name over it (the zoom when cropping an image): a value between `min` and `max`. */
export function Slider(props: {
  label: string;
  /** Only screen readers say the name (the crop view's zoom, between its minus and plus buttons). */
  hideLabel?: boolean;
  min: number;
  max: number;
  step?: number;
  value: number;
  disabled?: boolean;
  className?: string;
  onChange: (value: number) => void;
}) {
  return <SiteSlider {...props} />;
}

// ---------------------------------------------------------------------------------------------------
// The fields of a form

// Every type of field in a form, a setting or a sheet with fields (fields.tsx) is drawn of these, so
// they look the same everywhere.

/** A field in a form: its name (Label) and what to write under it, the field (TextField, TextArea,
 * Select …), what is wrong with what was typed, and with `count` how many characters it has of the most
 * it should have (in the accent colour when there are more). */
export function FormField({
  label,
  htmlFor,
  hint,
  problem,
  count,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  /** What is wrong with a field that has no box of its own (an image, icons, a choice of cards): its name and this line are in the
   * error role, and the line stands in place of the hint, as in the theme's text field in its error state. */
  problem?: string;
  count?: { length: number; max: number };
  children: ReactNode;
}) {
  return (
    <div className={problem ? 'mo-editor-has-problem' : undefined}>
      <Label htmlFor={htmlFor} hint={problem ? undefined : hint}>
        {label}
      </Label>
      {children}
      {problem && <SupportingText className="mo-editor-error-text">{problem}</SupportingText>}
      {count && (
        <p className={`mo-editor-field-count ${count.length > count.max ? 'mo-editor-error-text' : 'mo-editor-muted-text'}`}>
          {count.length} / {count.max}
        </p>
      )}
    </div>
  );
}

/** Yes or no with a tick, its name after it and what it does under the name. Something that is turned
 * on and off (Show/Hide) is a SwitchRow instead. */
export function Checkbox({
  label,
  hideLabel,
  hint,
  checked,
  indeterminate,
  className,
  tabIndex,
  onChange,
}: {
  label: string;
  /** Only a screen reader says the name (a box in a bar that names it), as on the Switch. */
  hideLabel?: boolean;
  hint?: ReactNode;
  checked: boolean;
  /** Neither ticked nor not: some of the choices it stands over are ticked. */
  indeterminate?: boolean;
  className?: string;
  /** -1 for a box that only shows what another control already does (a tile's mark). */
  tabIndex?: -1;
  onChange: (checked: boolean) => void;
}) {
  return (
    <SiteCheckbox
      label={label}
      hideLabel={hideLabel}
      supporting={hint}
      checked={checked}
      indeterminate={indeterminate}
      className={className}
      tabIndex={tabIndex}
      onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.checked)}
    />
  );
}

/** Fields that belong together, on the theme's outlined card with their name over them (a group of fields). */
export function FieldGroup({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={`${siteCardClass('outlined')} mo-editor-rhythm-250 mo-editor-field-group`}>
      <h3 id={id} className="mo-type-title-medium mo-editor-field-group-title">
        {label}
      </h3>
      {hint && <SupportingText>{hint}</SupportingText>}
      {children}
    </div>
  );
}

/** What a field holds, shown but not changed here: with its icon (the kind of an entry, chosen when it
 * was made), or `muted` (what is made elsewhere, as a page's address from its title). */
export function ShownValue({ id, icon, muted, children }: { id?: string; icon?: Icon; muted?: boolean; children: ReactNode }) {
  return (
    <p id={id} className={`mo-row mo-editor-choice-row ${muted ? 'mo-editor-muted-text' : ''}`}>
      {icon && <LeadingIcon icon={icon} />}
      <span className="mo-fill">{children}</span>
    </p>
  );
}

/** The round control of an icon, an image or a link, the same in a typed-in-place row and in a form: a 40 dp button with what is picked
 * (the icon) or a plus while nothing is. A tap opens its picker. Rows use it through InlineSlot and InlineIcon (InlineItems.tsx), the
 * icon field (IconPicker) uses it itself, so every place that picks an icon has this one control. */
export function SlotButton({
  label,
  onClick,
  pressed,
  expanded,
  controls,
  iconColor,
  children,
}: {
  label: string;
  onClick: (e: MouseEvent<HTMLButtonElement>) => void;
  /** One of several kinds, and the one that is chosen. */
  pressed?: boolean;
  /** It opens something below it, shown or not. */
  expanded?: boolean;
  controls?: string;
  /** The color role of the icon it shows (src/iconColor.ts), as the site draws it. */
  iconColor?: string;
  children: ReactNode;
}) {
  return (
    <SiteIconButton
      icon={children as IconRef}
      label={label}
      selected={pressed}
      aria-expanded={expanded}
      aria-controls={controls}
      data-icon-color={iconColor}
      className="mo-editor-inline-list-slot"
      onClick={onClick}
    />
  );
}

/** One of many icons: the chosen one with its name, and a button that unfolds them in a grid to tap (ChoiceTile, the
 * chosen one marked); a tap picks one and folds them again. The choice with the value '' is no icon (a cross). `icon`
 * draws an icon by its value. The grid starts with `options`; the search field over it looks in `all` as well (the names of
 * all the icons there are: they are loaded when the field is first used, `onSearch`) and shows its hits a page at a time. */
export function IconPicker({
  id,
  label,
  value,
  options,
  all,
  onSearch,
  icon,
  startOpen = false,
  iconColor,
  onChange,
}: {
  id?: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  /** The names of all the icons, once loaded (a name as stored). */
  all?: string[];
  /** The search field is used for the first time: load `all`. */
  onSearch?: () => void;
  icon: (value: string, size: number) => ReactElement;
  /** The grid is open from the start (and stays open after a pick). */
  startOpen?: boolean;
  /** The color role the icons are drawn in (src/iconColor.ts), so the grid shows what the icon will look like. */
  iconColor?: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(startOpen);
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(PAGE);
  const more = useRef<HTMLDivElement>(null);
  const own = useId();
  const grid = `${id ?? own}-icons`;
  const chosen = options.find((o) => o.value === value);
  const [category, setCategory] = useState<keyof typeof ICON_CATEGORIES | ''>('');
  const searching = query.trim() !== '' || category !== '';
  const hits = useMemo(() => {
    if (!searching) return options;
    const words = query
      .toLowerCase()
      .split(/[\s_-]+/)
      .filter(Boolean);
    const known = options.filter(
      (o) =>
        o.value &&
        words.every((w) => `${o.label} ${o.value}`.toLowerCase().includes(w)) &&
        (!category || inIconCategory(o.value, category)),
    );
    const own = new Set(known.map((o) => o.value));
    const rest = filterIconNames(all ?? [], query, category)
      .filter((name) => !own.has(name))
      .map((name) => ({ value: name, label: iconLabel(name) }));
    return [...options.filter((o) => !o.value), ...known, ...rest];
  }, [options, all, query, category, searching]);
  useEffect(() => setShown(PAGE), [query, category]);
  // The next page, when the end of the shown ones comes into view.
  useEffect(() => {
    const end = more.current;
    if (!end || !open) return;
    const watch = new IntersectionObserver((e) => e[0]?.isIntersecting && setShown((n) => n + PAGE), { rootMargin: '200px' });
    watch.observe(end);
    return () => watch.disconnect();
  }, [open, hits, shown]);
  const loading = searching && !all;
  return (
    <div id={id}>
      <div className="mo-row mo-editor-choice-row">
        {/* The icon, or a plus while there is none: the round control of the rows (SlotButton); a tap opens the icons. */}
        <SlotButton
          label={value ? t.forms.changeIcon : t.forms.pickIcon}
          expanded={open}
          controls={open ? grid : undefined}
          onClick={() => setOpen((o) => !o)}
          iconColor={iconColor}
        >
          {value ? icon(value, 24) : <MaterialIcon name="add" size={24} />}
        </SlotButton>
        <span className="mo-fill mo-truncate">{chosen ? chosen.label : value ? iconLabel(value) : t.forms.noIconYet}</span>
      </div>
      {open && (
        <div id={grid} className="mo-editor-reveal mo-editor-icon-picker-panel">
          {onSearch && (
            <TextField
              type="search"
              label={t.forms.searchIcons}
              value={query}
              autoComplete="off"
              onFocus={onSearch}
              onChange={(e) => {
                onSearch();
                setQuery(e.target.value);
              }}
            />
          )}
          {onSearch && (
            <div className="mo-editor-icon-picker-search">
              <ChipSet label={t.forms.iconCategory} scroll>
                {[
                  ['', t.forms.iconCategories.suggested] as const,
                  ...(Object.keys(ICON_CATEGORIES) as (keyof typeof ICON_CATEGORIES)[]).map((c) => [c, t.forms.iconCategories[c]] as const),
                ].map(([c, name]) => (
                  <FilterChip
                    key={c || 'suggested'}
                    selected={category === c}
                    onClick={() => {
                      onSearch();
                      setCategory(c);
                    }}
                  >
                    {name}
                  </FilterChip>
                ))}
              </ChipSet>
            </div>
          )}
          <div role="group" aria-label={label} data-icon-color={iconColor} className="mo-editor-icon-picker-grid">
            {hits.slice(0, shown).map((o) => (
              <ChoiceTile
                key={o.value || 'none'}
                selected={o.value !== '' && o.value === value}
                label={o.label}
                iconColor={iconColor}
                onClick={() => {
                  onChange(o.value);
                  if (!startOpen) setOpen(false);
                }}
              >
                {o.value ? icon(o.value, 24) : <MaterialIcon name="close" size={20} className="mo-editor-muted-text" />}
              </ChoiceTile>
            ))}
          </div>
          {hits.length > shown && (
            <div ref={more} className="mo-editor-icon-picker-more">
              <Button kind="text" onClick={() => setShown((n) => n + PAGE)}>
                {t.forms.showMoreIcons}
              </Button>
            </div>
          )}
          {searching && !loading && hits.every((o) => !o.value) && (
            <p className="mo-editor-icon-picker-status">
              <Announce text={t.forms.noIconsFound} />
              {t.forms.noIconsFound}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
const PAGE = 100;

/** An image: a small one of it (`src`), the button that picks one, from Files or a new one, or another,
 * and with `onRemove` (when it may be left out) the button that takes it away. */
export function ImagePick({ id, src, onPick, onRemove }: { id?: string; src?: string; onPick: () => void; onRemove?: () => void }) {
  return (
    <div className="mo-row mo-editor-image-pick">
      {safeImageSrc(src) && <img src={safeImageSrc(src)} alt="" className="mo-keep mo-editor-image-pick-thumb" />}
      <Button id={id} kind="outlined" onClick={onPick}>
        {src ? t.forms.changeImage : t.forms.pickImage}
      </Button>
      {src && onRemove && (
        <Button kind="text" onClick={onRemove}>
          {t.common.remove}
        </Button>
      )}
    </div>
  );
}

/** A list of items (the theme's segmented list, segmentedListClass), each a FoldItem that folds out to its fields
 * (the questions of a block). */
export function FoldList({ ref, children }: { ref?: Ref<HTMLUListElement>; children: ReactNode }) {
  return (
    <ul ref={ref} className={segmentedListClass}>
      {children}
    </ul>
  );
}

/** An item of a FoldList: its title, which folds it out and in, the buttons at its right (`tools`: the
 * arrows, Remove), and its fields while it is open. */
export function FoldItem({
  title,
  open,
  onToggle,
  tools,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  tools?: ReactNode;
  children: ReactNode;
}) {
  return (
    <ListItem
      onClick={onToggle}
      aria-expanded={open}
      leading={
        <MaterialIcon
          name="keyboard_arrow_right"
          size={20}
          className={`mo-keep mo-editor-fold-arrow ${open ? 'mo-editor-fold-arrow-open' : ''}`}
        />
      }
      headline={title}
      truncate
      actions={tools && <span className="mo-keep mo-editor-fold-tools">{tools}</span>}
    >
      {open && <div className="mo-editor-rhythm-200 mo-editor-reveal mo-editor-fold-body">{children}</div>}
    </ListItem>
  );
}

/** The statuses of a page or post (`status`, packages/editor/lib/status.mjs), in the order of the choices over a list. */
export type PageState = 'published' | 'draft' | 'scheduled';
const PAGE_STATES: PageState[] = ['published', 'draft', 'scheduled'];

/** A choice in a sheet that can be sorted and filtered (usePickTools): a page or post may have its status, whether the
 * menu links to it and its date. */
export type Pickable = { value: string; label: string; state?: PageState; inMenu?: boolean; date?: string };

type PickSort = 'newest' | 'oldest' | 'az' | 'za';
type InMenu = '' | 'in' | 'out';

/** The order and the filters of a sheet of choices (PagePicker, MultiChoice), as over the lists: the arrows with A–Z and
 * Z–A (and newest and oldest first, when the choices have a date: the posts first newest), kept in this browser by
 * `keep` (the list they come from); and the funnel with their status and whether the menu links to them, each only when
 * the choices differ in it, a filter picked as a chip that removes it. `sort` and `filter` go beside the search (SearchRow), `chips` under it,
 * and `arrange` orders and filters choices. */
export function usePickTools(all: Pickable[], keep: string) {
  const dated = all.some((o) => o.date);
  const sorts: PickSort[] = dated ? ['newest', 'oldest', 'az', 'za'] : ['az', 'za'];
  const sortKey = `editor-sort-pick-${keep}`;
  const [savedSort, setSort] = useState<PickSort | null>(() => {
    try {
      return localStorage.getItem(sortKey) as PickSort | null;
    } catch {
      return null;
    }
  });
  const sort = savedSort && sorts.includes(savedSort) ? savedSort : sorts[0];
  const [picked, setState] = useKept<PageState | ''>(`pick-${keep}-status`, '');
  const [inMenu, setInMenu] = useKept<InMenu>(`pick-${keep}-menu`, '');
  // A filter only when the choices differ in it; the one picked is forgotten when it is no longer there to pick.
  const states = PAGE_STATES.filter((s) => all.some((o) => (o.state ?? 'published') === s));
  const state = states.length > 1 && states.includes(picked as PageState) ? picked : '';
  const menus = all.some((o) => o.inMenu) && all.some((o) => o.inMenu === false);
  const menu = menus ? inMenu : '';
  const filters = [
    states.length > 1 && {
      title: t.library.statusFilter,
      value: state,
      options: [{ value: '', label: t.library.statusShown.all }, ...states.map((s) => ({ value: s, label: t.library.statusShown[s] }))],
      onChange: (v: string) => setState(v as PageState | ''),
    },
    menus && {
      title: t.forms.menuFilter,
      value: menu,
      options: (['', 'in', 'out'] as const).map((m) => ({ value: m, label: t.forms.menuShown[m || 'all'] })),
      onChange: (v: string) => setInMenu(v as InMenu),
    },
  ].filter((f) => !!f);
  const chosen = [
    state && { key: 'state', label: t.library.statusShown[state], clear: () => setState('') },
    menu && { key: 'menu', label: t.forms.menuShown[menu], clear: () => setInMenu('') },
  ].filter((c) => !!c);

  function pickSort(next: PickSort) {
    setSort(next);
    try {
      localStorage.setItem(sortKey, next);
    } catch {}
  }

  const byDate = (a: Pickable, b: Pickable) => (b.date ?? '').localeCompare(a.date ?? '');
  const compare: Record<PickSort, (a: Pickable, b: Pickable) => number> = {
    newest: (a, b) => byDate(a, b) || byText(a.label, b.label),
    oldest: (a, b) => byDate(b, a) || byText(a.label, b.label),
    az: (a, b) => byText(a.label, b.label),
    za: (a, b) => byText(b.label, a.label),
  };

  return {
    /** Whether a filter is picked. */
    filtered: chosen.length > 0,
    sort: (
      <Choice
        title={t.library.sort}
        icon={materialIcon('swap_vert')}
        value={sort}
        options={sorts.map((s) => ({ value: s, label: t.library.sorts[s] }))}
        onChange={pickSort}
      />
    ),
    filter: filters.length > 0 && <Filters title={t.library.filter} selected={chosen.length > 0} groups={filters} />,
    chips: chosen.length > 0 && (
      <div className="mo-keep mo-editor-sheet-chips">
        {chosen.map((c) => (
          <InputChip key={c.key} removeLabel={t.library.removeFilter(c.label)} onRemove={c.clear}>
            {c.label}
          </InputChip>
        ))}
      </div>
    ),
    arrange: <T extends Pickable>(options: T[]) =>
      options
        .filter((o) => (!state || (o.state ?? 'published') === state) && (!menu || !!o.inMenu === (menu === 'in')))
        .sort(compare[sort]),
  };
}

/** Several picked from a list (a post's tags): the picked ones as chips, a tap on one takes it away, and
 * a last button (`add`, "Add tag") that opens a sheet with all the choices, where a tap picks one or
 * takes it away again; the sheet stays open, so more can be picked. With many choices a search over
 * them, their order and filters (usePickTools); `max`: at most so many; `footer`: at the bottom of the sheet (SheetLink), given what closes it.
 * A picked value that is not among the choices is still shown, so it is not lost. */
export function MultiChoice({
  label,
  options,
  value,
  add,
  max,
  keep,
  footer,
  onChange,
}: {
  label: string;
  options: Pickable[];
  value: string[];
  add?: string;
  max?: number;
  /** Where the choices come from (a relation: "pages"), for the order kept in this browser (usePickTools). */
  keep?: string;
  footer?: (close: () => void) => ReactNode;
  onChange: (value: string[]) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const many = options.length > 12;
  const tools = usePickTools(many ? options : [], keep ?? label);
  const labelOf = (v: string) => options.find((o) => o.value === v)?.label ?? t.forms.missing(v);
  const full = max != null && value.length >= max;
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  const found = options.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()));
  const shown = many ? tools.arrange(found) : found;
  return (
    <>
      <div className="mo-editor-chip-row">
        {value.map((v) => (
          <InputChip key={v} removeLabel={t.forms.removeOne(labelOf(v))} onRemove={() => toggle(v)}>
            {labelOf(v)}
          </InputChip>
        ))}
        {!full && (
          <Button
            kind="text"
            icon={materialIcon('add')}
            aria-haspopup="dialog"
            onClick={() => {
              setQuery('');
              dialog.current?.showModal();
            }}
          >
            {add ?? t.forms.add}
          </Button>
        )}
      </div>
      <BottomSheet ref={dialog} aria-label={label} onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
        <SheetTitle title={label} onClose={() => dialog.current?.close()} />
        {/* With many choices: the search, the order and the filters (usePickTools). */}
        {many && (
          <>
            <SearchRow
              value={query}
              onChange={setQuery}
              label={t.common.searchIn(label)}
              sort={tools.sort}
              filter={tools.filter}
              className="mo-keep mo-editor-sheet-search"
            />
            {tools.chips}
          </>
        )}
        <SheetList>
          {shown.map((o) => {
            const picked = value.includes(o.value);
            return (
              <Option key={o.value} selected={picked} disabled={!picked && full} onClick={() => toggle(o.value)}>
                {o.label}
              </Option>
            );
          })}
          {!shown.length && <EmptyNote item>{t.forms.noneFound}</EmptyNote>}
        </SheetList>
        {footer?.(() => dialog.current?.close())}
      </BottomSheet>
    </>
  );
}

/** A link to another screen (under a field's name: where it is edited): the theme's link, in the text's own type role. */
export function ArrowLink({ className = '', children, ...rest }: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { href: string }) {
  return (
    <a className={`mo-link ${className}`.trim()} {...rest}>
      {children}
    </a>
  );
}

// ---------------------------------------------------------------------------------------------------
// Switches

/** The theme's switch (Material 3's) on its own, at the end of a row that names it (a block's row on its app's page,
 * AppList.tsx): its name (`label`) only for screen readers; its state shows in the track and the icon in its handle
 * (a check when it is on, a cross when it is off), with no On/Off text beside it (Material 3). */
export function Switch({
  selected,
  label,
  disabled,
  onChange,
}: {
  selected: boolean;
  label: string;
  /** It cannot be changed now (a block in use under "Block settings"). */
  disabled?: boolean;
  onChange: (selected: boolean) => void;
}) {
  return (
    <SiteSwitch
      label={label}
      hideLabel
      icons="both"
      checked={selected}
      disabled={disabled}
      onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.checked)}
    />
  );
}

/** The theme's switch with its name before it, on one line: the only way the editor shows one, with what it does under
 * the name (`hint`); the switch shows its state with the icon in its handle, no On/Off text. Never in a frame or a card: no border,
 * background or ring around the name and the switch (CLAUDE.md). The only switch without it: at the end of a block's
 * row on its app's page (Switch, AppList.tsx). */
export function SwitchRow({ label, hint, selected, disabled, onChange }: Parameters<typeof Switch>[0] & { hint?: ReactNode }) {
  return (
    <SiteSwitch
      label={label}
      supporting={hint}
      icons="both"
      checked={selected}
      disabled={disabled}
      onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.checked)}
    />
  );
}

// ---------------------------------------------------------------------------------------------------
// Chips

/** The theme's input chip: what is chosen (a tag, a filter), removed with its cross. */
export function InputChip({ children, onRemove, removeLabel }: { children: ReactNode; onRemove: () => void; removeLabel: string }) {
  return <SiteChip kind="input" label={children} removeLabel={removeLabel} onRemove={onRemove} />;
}

/** Words typed as chips (the keywords of a page): a word becomes a chip with Enter, a comma or when the field is left,
 * and the chip's cross removes it. The word being typed is in `onChange` already, last, so it is saved too. With `one`,
 * only one word, and the field is gone while it has it (its chip is removed to type another). */
export function ChipField({
  id,
  value,
  one,
  onChange,
}: {
  id?: string;
  value: string[];
  one?: boolean;
  onChange: (value: string[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState('');
  // The word being typed is the last of `value` while it is there; changed from outside (a version restored), it is not.
  const typing = draft.trim() !== '' && value.at(-1) === draft.trim();
  const chips = typing ? value.slice(0, -1) : value;
  const known = (word: string, among: string[]) => among.some((w) => w.toLowerCase() === word.toLowerCase());
  // Typed text: the words before a comma become chips, what is after it is still being typed.
  const type = (typed: string) => {
    const parts = typed.split(',');
    const rest = parts.pop()!;
    const words = [...chips];
    for (const w of parts.map((p) => p.trim()).filter(Boolean)) if (!known(w, words) && !(one && words.length)) words.push(w);
    const last = rest.trim() && !(one && words.length) ? [rest.trim()] : [];
    setDraft(last.length ? rest : '');
    onChange([...words, ...last]);
  };
  // Enter, or the field is left: the word typed becomes a chip, unless it is one already.
  const done = () => {
    setDraft('');
    if (typing && known(draft.trim(), chips)) onChange(chips);
  };
  const remove = (word: string) => {
    onChange([...chips.filter((w) => w !== word), ...(typing ? [draft.trim()] : [])]);
    if (one) requestAnimationFrame(() => input.current?.focus());
  };
  const field = !(one && chips.length) && (
    <TextField
      ref={input}
      id={id}
      value={typing ? draft : ''}
      enterKeyHint="done"
      onChange={(e) => type(e.target.value)}
      onKeyDown={(e) => {
        if (isActionEnter(e)) {
          e.preventDefault();
          done();
        }
      }}
      onBlur={done}
    />
  );
  return (
    <div className="mo-editor-gapped-100">
      {chips.length > 0 && (
        <div className="mo-editor-chip-row">
          {chips.map((w) => (
            <InputChip key={w} removeLabel={t.forms.removeOne(w)} onRemove={() => remove(w)}>
              {w}
            </InputChip>
          ))}
        </div>
      )}
      {field}
    </div>
  );
}

/** The theme's chip set: chips side by side in a group with its name (`label`), on as many lines as they need, or with
 * `scroll` on one line that scrolls sideways (the harmonies under "Colors" › "Generator"). */
export function ChipSet({ label, scroll = false, children }: { label: string; scroll?: boolean; children: ReactNode }) {
  return (
    <SiteChipSet layout={scroll ? 'scroll' : 'wrap'} label={label}>
      {children}
    </SiteChipSet>
  );
}

/** The theme's filter chip: one of a few choices side by side (an image's format), the chosen one marked. Many choices
 * go in a sheet instead (Choice). */
export function FilterChip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return <SiteChip kind="filter" label={children} selected={selected} onClick={onClick} />;
}

/** One of many icons to tap, in a grid (an icon field): the theme's outlined, square icon button as wide as its column,
 * the chosen one on (a toggle). `label` names it for screen readers and as its tooltip. */
export function ChoiceTile({
  selected,
  label,
  onClick,
  iconColor,
  children,
}: {
  selected: boolean;
  label: string;
  onClick: () => void;
  /** The color role a picked icon is drawn in (src/iconColor.ts): the selected tile takes it (and its on-role) through the part's tokens, and the rest draw their icons in it. */
  iconColor?: string;
  children: ReactElement<{ size?: number; className?: string }>;
}) {
  // Set through the icon button's own tokens: selected, inverse surface (M3: outlined toggle), or the picked role and its on-role.
  const role = iconColor === 'primary' || iconColor === 'secondary' || iconColor === 'tertiary' ? iconColor : undefined;
  const style = {
    '--mo-comp-icon-button-outlined-selected-container-color': role ? `var(--mo-sys-color-${role})` : 'var(--mo-sys-color-inverse-surface)',
    '--mo-comp-icon-button-outlined-selected-icon-color': role
      ? `var(--mo-sys-color-on-${role})`
      : 'var(--mo-sys-color-inverse-on-surface)',
    ...(iconColor ? { '--mo-comp-icon-button-outlined-icon-color': 'var(--mo-comp-icon-color)' } : {}),
  } as CSSProperties;
  return (
    <SiteIconButton
      icon={children}
      label={label}
      title={label}
      kind="outlined"
      shape="square"
      selected={selected}
      className="mo-editor-choice-tile-image"
      style={style}
      onClick={onClick}
    />
  );
}

/** The theme's connected button group (Material 3's Button groups): two or three choices of a setting side by
 * side (Account › Appearance), each a toggle button with its name and an icon, the chosen one fully round and in the selected colour.
 * One is always chosen (the group's `required` selection mode: Tab lands on the chosen one, the arrow keys move between them). */
export function ConnectedButtons<T extends string>({
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  /** What is chosen, for screen readers. */
  label: string;
  value: T;
  options: { value: T; label: string; icon?: Icon }[];
  /** It cannot be changed now (the place of R2 caching's bucket while it is on): grey, and it stays. */
  disabled?: boolean;
  onChange: (v: T) => void;
}) {
  return (
    <SiteButtonGroup kind="connected" label={label} selection="required" value={[value]} onChange={([v]) => v && onChange(v as T)}>
      {options.map(({ value: v, label: name, icon: Glyph }) => (
        <SiteButton key={v} kind="filled" value={v} icon={Glyph && <Glyph />} disabled={disabled}>
          {name}
        </SiteButton>
      ))}
    </SiteButtonGroup>
  );
}

/** The theme's choice group: one choice of a few, side by side as joined buttons when every name fits, else a list of
 * radio buttons, one per row, with a small `sample` of each look on its right (theme/ui/ChoiceGroup.tsx). `labelHidden`:
 * the name is already over it (a field's label), so the list's own name is for screen readers only. */
export function ChoiceGroup<T extends string>({
  label,
  value,
  options,
  disabled,
  dots,
  labelHidden,
  onChange,
}: {
  /** What is chosen: the group's name. */
  label: string;
  value: T;
  options: { value: T; label: string; icon?: Icon; swatch?: string; sample?: ReactNode; disabled?: boolean }[];
  /** It cannot be changed now: grey, and it stays. */
  disabled?: boolean;
  /** Only the `swatch` dots are shown in the buttons; each name is its accessible label. */
  dots?: boolean;
  labelHidden?: boolean;
  onChange: (v: T) => void;
}) {
  return (
    <SiteChoiceGroup
      label={label}
      value={value}
      disabled={disabled}
      dots={dots}
      labelHidden={labelHidden}
      onChange={(v: string) => onChange(v as T)}
      choices={options.map(({ value: v, label: name, icon: Glyph, swatch, sample, disabled: off }) => ({
        value: v,
        label: name,
        icon: Glyph && <Glyph />,
        swatch,
        sample,
        disabled: off,
      }))}
    />
  );
}

/** Up to four choices as the theme's outlined cards, four to a row on every screen, each with its icon over its name (a
 * page's template): radio buttons under their name (`label`, the legend) and `hint`, so the arrow keys move between them.
 * The chosen one is on the secondary container with an edge in the accent colour and a tick in its corner; a `disabled`
 * one is greyed and skipped by the arrow keys. */
export function ChoiceCards<T extends string>({
  label,
  hint,
  value,
  options,
  onChange,
}: {
  label: string;
  hint?: ReactNode;
  value: T;
  options: { value: T; label: string; icon?: Icon; disabled?: boolean }[];
  onChange: (v: T) => void;
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mo-type-label-large mo-editor-field-label">{label}</legend>
      {hint && <SupportingText className="mo-editor-choice-hint">{hint}</SupportingText>}
      <div className="mo-grid mo-editor-choice-cards">
        {options.map(({ value: v, label: text, icon: Glyph, disabled }) => {
          const chosen = v === value;
          return (
            <div key={v} className={`${siteCardClass('outlined')} mo-editor-choice-card`} onClick={() => !disabled && onChange(v)}>
              {Glyph && <Glyph size={24} aria-hidden="true" />}
              <SiteRadioButton label={text} name={name} value={v} checked={chosen} disabled={disabled} onChange={() => onChange(v)} />
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

// ---------------------------------------------------------------------------------------------------
// Rows

/** The classes of the rows under a row in a list (a submenu): the theme's list, with the List part's own inset. */
export const subListClass = siteListClass;

/** A row in a list (Group, listClass): the theme's list item (Material 3's ListItem), with the editor's icons. A link
 * (`href`), a button (`onClick`) or only shown; its icon before it (`icon`, a Phosphor icon or one drawn; `iconSelected`:
 * in the selected colour, the open one) or anything there (`leading`: LeadingImage, LeadingToken), its name
 * (`headline`) and what is under it (`supporting`; `truncate`: each on one line, cut off), how many at the right
 * (`count`), the arrow of a row that opens something (`arrow`, or another icon: what a tap does) or anything there
 * (`trailing`), the buttons beside it (`actions`: the arrows, Remove, a switch) and what is in its <li> after it
 * (`children`: a sheet it opens, a text it folds out); `selectable`: on a phone a long press selects it
 * (`onSelectedChange`), and while its list is `selecting` a tap does; its selection checkbox is the theme's ListItem's. The rest (aria-…, ref, style, onClick on a link) on the row. */
export function ListItem({
  icon: shownIcon,
  iconSelected: shownSelected,
  arrow,
  count,
  ...item
}: {
  icon?: Icon | ReactElement<{ size?: number; className?: string }>;
  iconSelected?: boolean;
  leading?: ReactNode;
  headline: ReactNode;
  supporting?: ReactNode;
  truncate?: boolean;
  count?: ReactNode;
  arrow?: boolean | Icon;
  trailing?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  selected?: boolean;
  selectable?: boolean;
  selecting?: boolean;
  onSelectedChange?: (selected: boolean) => void;
} & Record<string, unknown>) {
  let icon = shownIcon;
  let iconSelected = shownSelected;
  const Arrow = arrow === true ? materialIcon('keyboard_arrow_right') : arrow || null;
  // A LeadingIcon made beforehand (an app's icon in a list) is the item's leading icon.
  const made =
    isValidElement(item.leading) && item.leading.type === LeadingIcon
      ? (item.leading.props as { icon?: Icon; selected?: boolean; children?: ReactNode })
      : null;
  if (made) {
    icon = made.icon ?? (made.children as ReactElement<{ size?: number }> | undefined);
    iconSelected = made.selected;
    item.leading = undefined;
  }
  // A LeadingImage or a LeadingToken is the part's own leading image (56 dp) or media slot.
  if (isValidElement(item.leading) && item.leading.type === LeadingImage) {
    item.leadingImage = {
      src: safeImageSrc((item.leading.props as { src: string }).src),
      alt: (item.leading.props as { alt?: string }).alt,
    };
    item.leading = undefined;
  } else if (isValidElement(item.leading) && item.leading.type === LeadingToken) {
    item.leadingMedia = item.leading;
    item.leading = undefined;
  }
  const Lead = icon && !isValidElement(icon) ? (icon as Icon) : null;
  // Nothing (false, '', null) is no part: `count={n > 0 && n}`.
  const some = (v: ReactNode) => (v === false || v === '' || v == null ? undefined : v);
  return (
    <SiteListItem
      {...item}
      leading={some(item.leading)}
      supporting={some(item.supporting)}
      trailing={some(item.trailing)}
      actions={some(item.actions)}
      leadingIcon={Lead ? <Lead /> : (icon as ReactElement | undefined)}
      leadingIconSelected={iconSelected}
      trailingSupporting={some(count)}
      trailingIcon={Arrow ? <Arrow /> : undefined}
    />
  );
}

/** At the right of a row: the theme's text button with how many rows are under it and the arrow that shows or hides
 * them (the pages under a page). `label` names it for screen readers (with the row's name), `title` is its tooltip. */
export function UnfoldButton({
  open,
  count,
  label,
  title,
  className = '',
  onClick,
}: {
  open: boolean;
  count: number;
  label: string;
  title: string;
  className?: string;
  onClick: () => void;
}) {
  return (
    <SiteButton
      kind="text"
      trailingIcon={open ? <MaterialIcon name="keyboard_arrow_up" /> : <MaterialIcon name="keyboard_arrow_down" />}
      aria-expanded={open}
      aria-label={t.library.unfoldName(count, label)}
      title={title}
      className={`mo-keep ${className}`}
      onClick={onClick}
    >
      {count}
    </SiteButton>
  );
}

/** A choice in a sheet's list: the theme's list item (an <li>, so put it in a list), the chosen one marked, with a tick.
 * A sheet's rows are always list items (src/sheetRows.test.mjs): `icon` and `supporting` for one with more in it. */
export function Option({
  selected = false,
  disabled,
  onClick,
  children,
  role,
  icon,
  supporting,
  lang,
}: {
  selected?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
  role?: string;
  icon?: Icon;
  supporting?: ReactNode;
  lang?: string;
}) {
  return (
    <ListItem
      role={role}
      lang={lang}
      aria-pressed={role ? undefined : selected}
      aria-selected={role === 'option' ? selected : undefined}
      icon={icon}
      headline={children}
      supporting={supporting}
      selected={selected}
      disabled={disabled}
      trailing={selected && <MaterialIcon name="check" size={20} aria-hidden />}
      onClick={onClick}
    />
  );
}

// ---------------------------------------------------------------------------------------------------
// The menu

// Whether the browser places the editor's menus by CSS anchor positioning (the theme's own test: ui.css, Dropdown menu).
const anchoredByCss = typeof CSS !== 'undefined' && CSS.supports('position-area', 'block-end') && CSS.supports('anchor-name', '--a');

/** A menu under the button that opened it (`anchor`; null while it is closed): the theme's menu with its choices
 * (MenuItem) over the screen, placed as the theme places one (sitePlaceMenu: under the button, over it when there is no
 * room under it), and again when the page scrolls or the window changes; on a phone in a sheet from the bottom with
 * `label` as its title (useAtLeast('medium')), so a long one is not too long for the screen. A choice closes it, and so do a tap
 * outside it, Esc, and the button going out of sight (the sheet: its cross and a swipe down). The button says it opens
 * one (aria-haspopup="menu", aria-expanded). It has the keyboard of the theme's menu (WAI-ARIA's menu button, lib/menuTypeAhead.mjs, in
 * every mode): the focus goes into it when it opens (on the first choice when it was opened with a key, else on the menu itself, so no
 * choice looks picked; a bar's menu opened by mouse leaves the focus in the text), the choices are one stop for Tab (the arrow keys, Home, End
 * and a letter move between them), Enter and Space choose, and a choice, Esc and Tab close it with the focus back on the button (on a phone the
 * sheet gives it back too). `attached`: the dropdown of a field (ChoiceMenu: Material 3's exposed dropdown menu), the `anchor` being the
 * field's box: the menu is at least as wide as it and the focus goes in on the chosen one. */
export function Menu({
  anchor,
  label,
  attached,
  keyboard,
  popup,
  onBack,
  onClose,
  children,
}: {
  anchor: HTMLElement | null;
  /** What the choices are, for screen readers, and the sheet's title on a phone. */
  label: string;
  /** The bar's menus (MarkdownEditor.tsx): a pop-up under the button on a phone too, never a sheet (the text keeps its cursor and the keyboard), as high as the
   * visible screen allows (it scrolls when it does not fit) and inside it: `start` has its leading edge on the button's, `end` its trailing edge. */
  popup?: 'start' | 'end';
  attached?: boolean;
  /** It was opened with the keyboard, so a choice has the focus (and its ring); else the menu has it. Left out, it is read from the last input. */
  keyboard?: boolean;
  /** The menu is at a next level (a submenu): Escape goes back one level with this, and only the level above closes the menu. */
  onBack?: () => void;
  onClose: () => void;
  children: ReactNode;
}) {
  const menu = useRef<HTMLUListElement>(null);
  // The latest `onBack`, as the effect below keeps its listener while the menu is open.
  const back = useRef(onBack);
  back.current = onBack;
  const sheet = useRef<HTMLDialogElement>(null);
  const wide = useAtLeast('medium') || !!popup;
  // Drawn while it is open and while it leaves, with what it showed last (Material 3 gives a menu an exit: Transition patterns, Enter and exit).
  const [drawn, setDrawn] = useState(false);
  if (anchor && wide && !drawn) setDrawn(true);
  const last = useRef({ label, children });
  if (anchor) last.current = { label, children };
  const current = useRef(anchor);
  current.current = anchor;
  const shown = anchor ? { label, children } : last.current;
  // Whether it was opened with a key, read when it opens.
  const byKey = useRef(false);
  useLayoutEffect(() => {
    if (anchor) byKey.current = keyboard ?? lastByKey;
  }, [anchor]); // eslint-disable-line react-hooks/exhaustive-deps
  // The name the menu's CSS anchor has (only letters, digits, - and _), put on the button while the menu is open.
  const anchorName = `--editor-menu-${useId().replace(/[^\w-]/g, '')}`;
  useEffect(() => {
    if (wide) return;
    const el = sheet.current;
    // No choice has the focus to begin with (the sheet has it, as in ask.tsx), so none looks picked.
    if (anchor && !el?.open) {
      el?.showModal();
      // The sheet has the focus; with a key, the first choice.
      if (byKey.current) el?.querySelector<HTMLElement>('[role^="menuitem"]:not(:disabled)')?.focus();
      else el?.focus();
    }
    if (!anchor && el?.open) el.close();
  }, [anchor, wide]);
  // Before it is painted, so it is never seen anywhere else than at its button.
  useLayoutEffect(() => {
    if (!anchor || !wide) return;
    const el = menu.current;
    // A popover (always over everything, also a dialog), placed by CSS anchor positioning at the button (editor.css, .mo-editor-menu);
    // where the browser lacks it, by the theme's script (sitePlaceMenu) as before.
    try {
      if (el) {
        el.inert = false;
        el.setAttribute('role', 'menu');
        el.setAttribute('aria-label', label);
        el.removeAttribute('aria-hidden');
      }
      if (el && !el.matches(':popover-open')) el.showPopover();
    } catch {}
    if (anchoredByCss) anchor.style.setProperty('anchor-name', [...new Set([...anchorNames(anchor), anchorName])].join(', '));
    const close = (e: Event) => {
      if (e.type === 'keydown' && (e as globalThis.KeyboardEvent).key !== 'Escape') return;
      // A tap on the button itself is its own: it closes the menu.
      if (e.type === 'pointerdown' && (menu.current?.contains(e.target as Node) || anchor.contains(e.target as Node))) return;
      // Escape at a next level goes back to the menu's own rows; the menu stays open.
      if (e.type === 'keydown' && back.current) {
        e.preventDefault();
        e.stopPropagation();
        return back.current();
      }
      if (e.type === 'keydown' && (attached || menu.current?.contains(document.activeElement))) {
        // Esc closes only the menu (not the sheet or dialog it is in), and its button has the focus again.
        e.preventDefault();
        e.stopPropagation();
        openerOf(anchor)?.focus();
      }
      onClose();
    };
    // Where the button is now; closed when it is no longer shown (the row over a selection, gone with the selection).
    const place = () => {
      if (!anchor.isConnected || !anchor.getClientRects().length) return onClose();
      if (!menu.current) return;
      // The bar's menus have the height the visible screen allows (not under the keyboard), by the visual viewport.
      if (popup) {
        const screen = visualViewport ?? { offsetTop: 0, height: innerHeight };
        const top = anchor.getBoundingClientRect().bottom + 4;
        menu.current.style.maxHeight = `${Math.max(88, screen.offsetTop + screen.height - top - 8)}px`;
      }
      if (anchoredByCss) return;
      if (attached) {
        const { width } = anchor.getBoundingClientRect();
        Object.assign(menu.current.style, {
          width: 'max-content',
          minWidth: `${width}px`,
          maxWidth: `max(${width}px, var(--mo-comp-menu-width, 18rem))`,
        });
      }
      sitePlaceMenu(menu.current, anchor);
      if (popup) placePopup(menu.current, anchor, popup);
      if (attached) {
        // Wider than the field: it grows from the field's end edge, inside the screen.
        const box = anchor.getBoundingClientRect();
        const { offsetWidth } = menu.current;
        if (offsetWidth > box.width) menu.current.style.left = `${Math.max(8, box.right - offsetWidth)}px`;
      }
    };
    place();
    // A disabled row cannot take the focus (Bold with no text under the cursor is the first row of the bar's menu), so the first is the first enabled one.
    const items = [...(menu.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not(:disabled)') ?? [])];
    const first = items.find((i) => i.getAttribute('aria-checked') === 'true') ?? items[0];
    // With a key the first choice has the focus; with the mouse the menu itself (arrow keys work, no ring on a choice), except a bar's menu,
    // whose text keeps the cursor.
    if (byKey.current) first?.focus({ preventScroll: true });
    else if (!popup) menu.current?.focus({ preventScroll: true });
    for (const type of ['pointerdown', 'keydown']) document.addEventListener(type, close, true);
    addEventListener('scroll', place, { capture: true, passive: true });
    addEventListener('resize', place, { passive: true });
    visualViewport?.addEventListener('resize', place);
    return () => {
      for (const type of ['pointerdown', 'keydown']) document.removeEventListener(type, close, true);
      removeEventListener('scroll', place, { capture: true });
      removeEventListener('resize', place);
      visualViewport?.removeEventListener('resize', place);
    };
  }, [anchor, wide, attached, keyboard, popup, anchorName]);
  // Its exit: hidePopover() takes effect at once (the focus is back on its button, input is not held) and the menu leaves where it stands, still
  // at its button (the anchor name stays until it has left), then is gone.
  useLayoutEffect(() => {
    if (!anchor || !wide) return;
    const el = menu.current;
    return () => {
      try {
        el?.hidePopover();
      } catch {}
      if (el) {
        el.inert = true;
        // A menu that is leaving is only a picture: it is no menu any more, for the page and for the screen reader (the open show effect sets these again).
        el.removeAttribute('role');
        el.removeAttribute('aria-label');
        el.setAttribute('aria-hidden', 'true');
      }
      // Opened again at the same button before it has left: the name stays (another menu at it keeps its own).
      void (el ? siteSheetLeft(el) : Promise.resolve()).then(() => {
        if (!anchoredByCss || current.current === anchor) return;
        const rest = anchorNames(anchor).filter((n) => n !== anchorName);
        if (rest.length) anchor.style.setProperty('anchor-name', rest.join(', '));
        else anchor.style.removeProperty('anchor-name');
      });
    };
  }, [anchor, wide, anchorName]);
  useEffect(() => {
    if (anchor || !drawn) return;
    const el = menu.current;
    if (!el) return setDrawn(false);
    let waiting = true;
    void siteSheetLeft(el).then(() => waiting && setDrawn(false));
    return () => {
      waiting = false;
    };
  }, [anchor, drawn]);
  // A next level (Change type) or the way back replaces the rows the focus was on: it goes to the first row of the new ones.
  const level = useRef(label);
  useEffect(() => {
    if (level.current === label) return;
    level.current = label;
    const el = menu.current;
    if (el && byKey.current && !el.contains(document.activeElement))
      el.querySelector<HTMLElement>('[role^="menuitem"]:not(:disabled)')?.focus();
  }, [label]);
  if (!wide)
    return (
      <BottomSheet
        ref={sheet}
        tabIndex={-1}
        aria-label={label}
        onClick={(e) =>
          (e.target === sheet.current ||
            ((e.target as Element).closest('[role^="menuitem"]') && !(e.target as Element).closest('[data-menu-stays]'))) &&
          sheet.current?.close()
        }
        onKeyDown={moveInMenu}
        onClose={(e) => {
          if (e.target !== e.currentTarget) return;
          onClose();
          // The button has the focus again (the dialog does it too where the browser does, but not for a touch).
          if (anchor?.isConnected) openerOf(anchor)?.focus();
        }}
      >
        <SheetTitle title={label} onClose={() => sheet.current?.close()} />
        <SheetList div>
          <SiteMenu role="menu" aria-label={label}>
            {children}
          </SiteMenu>
        </SheetList>
      </BottomSheet>
    );
  if (!anchor && !drawn) return null;
  return (
    <SiteMenu
      ref={menu}
      role="menu"
      aria-label={shown.label}
      className="mo-editor-menu mo-dropdown-menu__menu"
      popover="manual"
      data-menu-attached={attached ? '' : undefined}
      data-menu-popup={popup}
      style={anchoredByCss ? ({ positionAnchor: anchorName } as CSSProperties) : undefined}
      tabIndex={-1}
      onClick={(e: MouseEvent) => {
        // A row that opens the next level, or goes back from it, keeps the menu open.
        if (!(e.target as Element).closest('[role^="menuitem"]') || (e.target as Element).closest('[data-menu-stays]')) return;
        if (anchor && (attached || e.currentTarget.contains(document.activeElement))) openerOf(anchor)?.focus();
        onClose();
      }}
      onKeyDown={(e: KeyboardEvent<HTMLElement>) => {
        // Tab leaves the menu: its button has the focus, so Tab goes on from there.
        if (e.key === 'Tab') {
          if (anchor) openerOf(anchor)?.focus();
          return onClose();
        }
        moveInMenu(e);
      }}
    >
      {shown.children}
    </SiteMenu>
  );
}

// The anchor names on a button (a menu hands over to the next at the same button while the first is still leaving: each keeps its own name until it has left).
const setAnchorNames = (anchor: HTMLElement, names: string[]) => {
  if (names.length) anchor.style.setProperty('anchor-name', [...new Set(names)].join(', '));
  else anchor.style.removeProperty('anchor-name');
};
const anchorNames = (anchor: HTMLElement) =>
  anchor.style
    .getPropertyValue('anchor-name')
    .split(',')
    .map((n) => n.trim())
    .filter(Boolean);

// A bar menu (`popup` of Menu): under the button, opening downwards (M3: "If opened at the top of the screen, it expands downwards to avoid being
// cropped"), inside the visible screen (the visual viewport: not under the keyboard), with a height that leaves 8 dp to the edge, so a list
// that is too long scrolls.
function placePopup(menu: HTMLElement, anchor: HTMLElement, side: 'start' | 'end') {
  const box = anchor.getBoundingClientRect();
  const screen = visualViewport ?? { offsetLeft: 0, offsetTop: 0, width: innerWidth, height: innerHeight };
  const top = box.bottom + 4;
  menu.style.maxHeight = `${Math.max(88, screen.offsetTop + screen.height - top - 8)}px`;
  const { offsetWidth } = menu;
  const at = side === 'end' ? box.right - offsetWidth : box.left;
  menu.style.top = `${top}px`;
  menu.style.bottom = 'auto';
  menu.style.left = `${Math.max(screen.offsetLeft + 8, Math.min(at, screen.offsetLeft + screen.width - offsetWidth - 8))}px`;
}

// The keys of a menu: the arrow keys (round), Home, End and a letter go between its choices (the theme's keys, lib/menuTypeAhead.mjs).
function moveInMenu(e: KeyboardEvent<HTMLElement>) {
  const items = [...e.currentTarget.querySelectorAll<HTMLElement>('[role^="menuitem"]:not(:disabled)')];
  const at = items.indexOf(document.activeElement as HTMLElement);
  const to = nextInMenu(
    e,
    items.map((i) => i.querySelector('.mo-menu__item-label')?.textContent ?? i.textContent ?? ''),
    at,
  );
  if (to === undefined) return;
  e.preventDefault();
  items[(to + items.length) % items.length]?.focus();
}

// Whether the last thing the person did was press a key, so a menu opens on its first choice (with a ring) for the keyboard and on itself for the mouse
// and a touch. One listener for the page, put on when the first menu is made.
let lastByKey = false;
let tracking = false;
function trackInput() {
  if (tracking || typeof document === 'undefined') return;
  tracking = true;
  // Only the keys that open a button count: typing in a text must not make a menu opened later by a script or a tap take the focus from the text.
  document.addEventListener('keydown', (e) => (lastByKey = ['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)), true);
  document.addEventListener('pointerdown', () => (lastByKey = false), true);
}

trackInput();

// The button a menu opens from: the anchor itself, or the button in the field's box (`attached`).
const openerOf = (anchor: HTMLElement) => anchor.closest<HTMLElement>('button') ?? anchor.querySelector<HTMLElement>('button');

/** A line between the groups of a Menu (the theme's Divider). */
export const MenuDivider = SiteMenuDivider;

/** A choice in a Menu: the theme's menu item, with its icon before it; `selected`: the one that is chosen now, marked
 * (the kind of text where the cursor is). A tap on it keeps the cursor where it is in a text. */
export function MenuItem({
  icon: Glyph,
  selected,
  disabled,
  opens,
  back,
  label,
  onKeyDown,
  onClick,
  children,
}: {
  icon?: Icon;
  /** Undefined for a choice that does something, not one of some to choose between. */
  selected?: boolean;
  /** It cannot be chosen now (Move up on the first card). */
  disabled?: boolean;
  /** It opens the menu's next level (a submenu, Change type): an arrow at its end, and the menu stays open; Right arrow opens it too. */
  opens?: boolean;
  /** The row back from the next level: the menu stays open; Left arrow anywhere in that level goes back too (`onKeyDown` of its rows). */
  back?: boolean;
  /** Its name for screen readers when it says more than the text (the back row: the level's name and where it goes). */
  label?: string;
  onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <SiteMenuItem
      icon={Glyph && <Glyph />}
      selected={selected}
      disabled={disabled}
      trailingIcon={opens ? 'keyboard_arrow_right' : undefined}
      aria-haspopup={opens ? 'menu' : undefined}
      aria-expanded={opens ? false : undefined}
      aria-label={label}
      tabIndex={-1}
      data-menu-stays={opens || back || undefined}
      onMouseDown={(e: MouseEvent) => e.preventDefault()}
      onKeyDown={(e: KeyboardEvent<HTMLElement>) => {
        if (opens && e.key === 'ArrowRight') {
          e.preventDefault();
          onClick();
        }
        onKeyDown?.(e);
      }}
      onClick={onClick}
    >
      {children}
    </SiteMenuItem>
  );
}

/** A setting on one line with its choice at the right: the name (`label`) and what it does under it (`hint`) at the left,
 * and at the right the chosen one (`value`, shown with its label from `options`) in a small outlined box (Select's
 * field, small), which opens the choices under it (on a phone in a sheet titled with the name), the chosen one checked.
 * The same row as SwitchRow (the theme's SettingRow, no frame around it), but for a setting with a few choices, not
 * on/off. `disabled`: it cannot be changed now (the box is grey). */
export function MenuRow<T extends string>({
  label,
  hint,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string;
  hint?: ReactNode;
  value: T;
  options: { value: T; label: string }[];
  disabled?: boolean;
  onChange: (value: T) => void;
}) {
  return (
    <SiteSettingRow label={label} supporting={hint}>
      <ChoiceMenu size="small" aria-label={label} title={label} value={value} options={options} disabled={disabled} onChange={onChange} />
    </SiteSettingRow>
  );
}

/** The fields of a sheet, between SheetTitle and SheetActions, scrolled when there are many. */
export function SheetBody({ onSubmit, children }: { onSubmit?: (e: FormEvent<HTMLFormElement>) => void; children: ReactNode }) {
  const className = 'mo-editor-rhythm-250 mo-editor-sheet-body';
  return onSubmit ? (
    <form className={className} onSubmit={onSubmit}>
      {children}
    </form>
  ) : (
    <div className={className}>{children}</div>
  );
}

/** The choices of a sheet (Option), scrolled when there are many: a list, or with `div` groups of them
 * (SheetGroupTitle). */
export function SheetList({ div, children }: { div?: boolean; children: ReactNode }) {
  const className = 'mo-editor-sheet-list';
  return div ? <div className={className}>{children}</div> : <ul className={className}>{children}</ul>;
}

/** The small heading over some of the choices in a sheet (Fixed pages, Pages). */
export function SheetGroupTitle({ children }: { children: ReactNode }) {
  return <h3 className="mo-editor-sheet-group-title">{children}</h3>;
}

/** A link at the bottom of a sheet, under its choices and the theme's divider, to make something new elsewhere (Create
 * a tag): the theme's text button with a +. */
export function SheetLink({
  href,
  onClick,
  children,
}: {
  href: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  children: ReactNode;
}) {
  return (
    <div className="mo-keep">
      <SiteDivider />
      <div className="mo-editor-sheet-link">
        <SiteButton kind="text" href={href} icon={<MaterialIcon name="add" />} onClick={onClick}>
          {children}
        </SiteButton>
      </div>
    </div>
  );
}

/** The bottom of a sheet with fields, under the theme's divider: "Cancel" and the main button on the right,
 * something else (Delete) on the left. */
export function SheetActions({
  onCancel,
  onDone,
  done,
  cancel,
  disabled,
  start,
}: {
  onCancel: () => void;
  onDone: () => void;
  /** The main button's text (Save, Insert). */
  done: string;
  /** The other button's text, when it is not Cancel (Skip). */
  cancel?: string;
  disabled?: boolean;
  start?: ReactNode;
}) {
  return (
    <div className="mo-keep">
      <SiteDivider />
      <div className="mo-row mo-editor-sheet-actions">
        {start}
        <Button kind="outlined" className="mo-editor-push-end" onClick={onCancel}>
          {cancel ?? t.common.cancel}
        </Button>
        <Button disabled={disabled} onClick={onDone}>
          {done}
        </Button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------
// The preview of a block

/** How a block looks on the site, with what is in it now, in an outlined card: it can be used as on
 * the site (a text unfolds, a slider slides), but a link in it goes nowhere, so the editor stays open.
 * (The card of a block in the text is not this: a tap there opens its menu.) */
export function Preview({ children }: { children: ReactNode }) {
  return (
    <div
      role="region"
      aria-label={t.common.preview}
      className={`${siteCardClass('outlined')} mo-site-block-preview mo-is-not-prose mo-editor-block-preview`}
      onClickCapture={(e) => {
        if ((e.target as HTMLElement).closest('a[href]')) e.preventDefault();
      }}
    >
      <InEditor>{children}</InEditor>
    </div>
  );
}

/** A little page in a set of the site's colours (by their names, as "Colors" has them), whatever mode the editor is in:
 * a heading, text, a link, a surface with text, a tinted box, a box in each of the secondary and tertiary colours and a button, so it shows how readable they are together.
 * The colours are CSS variables on it, which the classes take, and the theme's filled button (ui.css) in them. "Colors"
 * (Colors.tsx) and the variants of a colour app. */
export function ColorsPreview({ colors, title }: { colors: Record<string, string>; title: string }) {
  const p = t.colors.preview;
  const vars = {
    ...Object.fromEntries(Object.entries(colors).map(([name, value]) => [`--mo-sys-color-${name}`, value])),
    '--mo-comp-button-filled-container-color': 'var(--mo-sys-color-primary)',
    '--mo-comp-button-filled-hover':
      'color-mix(in srgb, var(--mo-sys-color-on-primary) calc(var(--mo-sys-state-hover-state-layer-opacity) * 100%), var(--mo-sys-color-primary))',
    '--mo-comp-button-filled-label-text-color': 'var(--mo-sys-color-on-primary)',
  } as CSSProperties;
  return (
    <div style={vars} aria-label={title} role="img" className="mo-editor-rhythm-150 mo-editor-colors-preview">
      <p className="mo-type-body-large mo-editor-colors-preview-heading">{p.heading}</p>
      <SupportingText medium>{p.text}</SupportingText>
      <p>
        <span className="mo-link">{p.link}</span>
      </p>
      <div className="mo-editor-gapped-100 mo-editor-colors-preview-card">
        <p className="mo-editor-colors-preview-text">{p.card}</p>
        <p className="mo-editor-colors-preview-box">{p.box}</p>
      </div>
      {/* The secondary and tertiary colours, which a harmony on the colour wheel places. */}
      <div className="mo-grid mo-editor-colors-preview-pair">
        <p className="mo-editor-colors-preview-secondary">{p.secondary}</p>
        <p className="mo-editor-colors-preview-tertiary">{p.tertiary}</p>
      </div>
      <span className="mo-button mo-is-filled">{p.button}</span>
    </div>
  );
}

/** A few colours side by side in small circles, read out together as `label` (a variant's colours, ChoiceRow). */
export function ColorSwatches({ colors, label }: { colors: string[]; label: string }) {
  return (
    <span role="img" aria-label={label} className="mo-keep mo-editor-color-dots">
      {colors.map((color, i) => (
        <span key={i} className="mo-editor-color-dot" style={{ background: color }} />
      ))}
    </span>
  );
}

/** A base colour in ColorTiles: the colour, its name, what its pen does (`onChange`, with `lock` when "Use and lock"
 * took it; `disabled`: the pen is grey and cannot be used), and, for the one that can be locked, whether it is
 * (`locked`) and what its lock does (`onLock`). */
export type ColorTile = {
  color: string;
  name: string;
  disabled?: boolean;
  locked?: boolean;
  onChange?: (color: string, lock: boolean) => void;
  onLock?: (locked: boolean) => void;
};

/** A few colours side by side, each a tile filled with it, with its name and its colour as text in black or white,
 * whichever is easier to read on it (the generator's three base colours under "Colors"), and the theme's icon buttons
 * in the same colour: a pen that opens the colour sheet (ColorSheet, without colours to pick from), and on one that
 * can be locked a lock, on while it is locked, and "Use and lock" in its sheet. `label` names them together. */
export function ColorTiles({ colors, label }: { colors: ColorTile[]; label: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // The tile whose sheet is open, and the times it was opened, so it starts again each time.
  const [editing, setEditing] = useState<{ tile: number; opened: number }>({ tile: 0, opened: 0 });
  const close = () => dialog.current?.close();
  const tile = colors[editing.tile];
  return (
    <>
      <ul
        aria-label={label}
        className={`mo-editor-color-tiles ${swatchEdge}`}
        style={{ gridTemplateColumns: `repeat(${colors.length}, minmax(0, 1fr))` }}
      >
        {colors.map(({ color, name, disabled, locked, onChange, onLock }, i) => {
          const text = contrast(color, '#000000') >= contrast(color, '#ffffff') ? '#000000' : '#ffffff';
          // The icon buttons in the tile's text colour, on and off.
          const vars = {
            background: color,
            color: text,
            '--mo-comp-icon-button-standard-icon-color': text,
            '--mo-comp-icon-button-standard-selected-text': text,
          } as CSSProperties;
          return (
            <li key={name} className="mo-stack mo-editor-color-tile" style={vars}>
              <span className="mo-editor-color-tile-name">{name}</span>
              <span className="mo-truncate mo-editor-color-tile-value">{color}</span>
              <span className="mo-editor-color-tile-actions">
                {onChange && (
                  <IconButton
                    icon={materialIcon('edit')}
                    label={t.common.pickColor(name)}
                    aria-haspopup="dialog"
                    disabled={disabled}
                    onClick={() => {
                      setEditing((e) => ({ tile: i, opened: e.opened + 1 }));
                      dialog.current?.showModal();
                      // The sheet has the focus, not its first button (CLAUDE.md).
                      dialog.current?.focus();
                    }}
                  />
                )}
                {onLock && (
                  <IconButton
                    icon={locked ? materialIcon('lock') : materialIcon('lock_open')}
                    label={t.common.lockColor(name)}
                    selected={!!locked}
                    onClick={() => onLock(!locked)}
                  />
                )}
              </span>
            </li>
          );
        })}
      </ul>
      <BottomSheet ref={dialog} tabIndex={-1} aria-label={tile?.name} onClick={(e) => e.target === dialog.current && close()}>
        {editing.opened > 0 && tile?.onChange && (
          <ColorSheet
            key={editing.opened}
            id={`color-tile-${editing.tile}`}
            title={tile.name}
            value={tile.color}
            onChange={(c) => tile.onChange?.(c, false)}
            onLock={tile.onLock && ((c) => tile.onChange?.(c, true))}
            onClose={close}
          />
        )}
      </BottomSheet>
    </>
  );
}

/** A colour wheel (the generator under "Colors"): every hue round the edge at its most colourful (`edge`, from the top
 * clockwise), grey in the middle (`middle`), and dots on it (`dots`, x and y from -1 to 1 from the middle, y down), a
 * locked one with a lock in it. The first is the one chosen, to drag, tap or move with the arrow keys (round the wheel,
 * and out and in); the others follow it. `disabled`: it cannot be moved (the source colour is locked). `label` names it
 * for screen readers, `valueText` says what is chosen.
 * With `onMoveDot` every dot is its own (Custom): each is a slider named by its `label`, and a drag or the arrow keys
 * move only that dot (a drag takes the dot nearest where it starts); `onMoveEnd` says when a drag is over. */
export function ColorWheel({
  edge,
  middle,
  dots,
  label,
  valueText,
  disabled = false,
  onMove,
  onMoveDot,
  onMoveStart,
  onMoveEnd,
}: {
  edge: string[];
  middle: string;
  dots: { x: number; y: number; color: string; locked?: boolean; label?: string }[];
  label: string;
  valueText: string;
  disabled?: boolean;
  onMove: (x: number, y: number) => void;
  onMoveDot?: (dot: number, x: number, y: number) => void;
  /** A drag (or a key) is about to move this dot. */
  onMoveStart?: (dot: number) => void;
  onMoveEnd?: () => void;
}) {
  const free = !!onMoveDot;
  // The dot a drag moves, from where it started (free dots).
  const held = useRef(0);
  const [first] = dots;
  const stepOf = (dot: { x: number; y: number }, e: KeyboardEvent): [number, number] | undefined => {
    const step = ({ ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, 0.05], ArrowDown: [0, -0.05] } as Record<string, number[]>)[e.key];
    if (!step || disabled) return;
    e.preventDefault();
    const a = Math.atan2(dot.x, -dot.y) + (step[0] * Math.PI) / 180;
    const r = clamp(Math.hypot(dot.x, dot.y) + step[1]);
    return [r * Math.sin(a), -r * Math.cos(a)];
  };
  const keys = (e: KeyboardEvent) => {
    const to = stepOf(first, e);
    if (to) onMove(...to);
  };
  const dotKeys = (i: number) => (e: KeyboardEvent) => {
    const to = stepOf(dots[i], e);
    if (to) {
      onMoveStart?.(i);
      onMoveDot?.(i, ...to);
      onMoveEnd?.();
    }
  };
  const handlers = disabled
    ? {}
    : free
      ? (() => {
          const at = drag((x, y) => onMoveDot?.(held.current, x * 2 - 1, y * 2 - 1));
          return {
            onPointerDown: (e: PointerEvent<HTMLElement>) => {
              const box = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - box.left) / box.width) * 2 - 1;
              const y = ((e.clientY - box.top) / box.height) * 2 - 1;
              held.current = dots.reduce(
                (best, d, i) => (Math.hypot(d.x - x, d.y - y) < Math.hypot(dots[best].x - x, dots[best].y - y) ? i : best),
                0,
              );
              onMoveStart?.(held.current);
              at.onPointerDown(e);
            },
            onPointerMove: at.onPointerMove,
            onPointerUp: () => onMoveEnd?.(),
            onPointerCancel: () => onMoveEnd?.(),
          };
        })()
      : drag((x, y) => onMove(x * 2 - 1, y * 2 - 1));
  const angle = Math.atan2(first.x, -first.y);
  return (
    <div
      {...(free
        ? { role: 'group' }
        : {
            role: 'slider',
            tabIndex: 0,
            'aria-valuemin': 0,
            'aria-valuemax': 360,
            'aria-valuenow': Math.round(((angle * 180) / Math.PI + 360) % 360),
            'aria-valuetext': valueText,
          })}
      aria-label={label}
      aria-disabled={disabled || undefined}
      className={`mo-editor-wheel ${swatchEdge} ${free ? 'mo-editor-drag-free' : ring}`}
      style={{ background: `radial-gradient(closest-side, ${middle}, transparent), conic-gradient(${[...edge, edge[0]].join(', ')})` }}
      {...handlers}
      onKeyDown={free ? undefined : keys}
    >
      {/* In order for the keys and screen readers, the chosen dot on top (z-index). */}
      {dots.map((dot, i) => (
        <span
          key={i}
          {...(free && {
            role: 'slider',
            tabIndex: 0,
            'aria-label': dot.label,
            'aria-valuemin': 0,
            'aria-valuemax': 360,
            'aria-valuenow': Math.round(((Math.atan2(dot.x, -dot.y) * 180) / Math.PI + 360) % 360),
            'aria-valuetext': dot.color,
            onKeyDown: dotKeys(i),
          })}
          className={`${thumb} mo-editor-wheel-dot ${i ? 'mo-editor-wheel-dot-small' : 'mo-editor-wheel-dot-large'} ${free ? 'mo-editor-wheel-dot-focus' : ''}`}
          style={{
            left: `${(dot.x + 1) * 50}%`,
            top: `${(dot.y + 1) * 50}%`,
            zIndex: dots.length - i,
            background: dot.color,
            color: contrast(dot.color, '#000000') >= contrast(dot.color, '#ffffff') ? '#000000' : '#ffffff',
          }}
        >
          {dot.locked && <MaterialIcon name="lock" size={i ? 12 : 16} aria-hidden="true" />}
        </span>
      ))}
    </div>
  );
}

/** A few icons side by side, each an SVG file as it is, read out together as `label` (an icon pack's, ChoiceRow on
 * "Icon packs"): in the row's colour, as its own icons. */
export function IconSwatches({ icons, label }: { icons: string[]; label: string }) {
  return (
    <span role="img" aria-label={label} className="mo-keep mo-editor-icon-dots">
      {icons.map((file, i) => (
        <SvgFile key={i} file={file} />
      ))}
    </span>
  );
}

/** A row in a Group that is one of several choices on a screen of their own ("Icon packs"): the theme's list item
 * (ListItem) as a button, its name (`headline`) and what is under it (`supporting`), what it gives at the right (`trailing`: IconSwatches,
 * ColorSwatches), and the chosen one marked as a choice in a sheet is (Option): aria-pressed, in the accent colour, with
 * a tick. */
export function ChoiceRow({
  selected,
  headline,
  supporting,
  trailing,
  lines,
  onClick,
}: {
  selected: boolean;
  headline: ReactNode;
  supporting?: ReactNode;
  trailing?: ReactNode;
  /** Three, when the supporting text has two lines. */
  lines?: 3;
  onClick: () => void;
}) {
  return (
    <ListItem
      onClick={onClick}
      aria-pressed={selected}
      headline={headline}
      supporting={supporting}
      lines={lines}
      trailing={
        <span className="mo-row mo-editor-choice-row">
          {trailing}
          <MaterialIcon name="check" size={20} className={`mo-keep ${selected ? 'mo-editor-accent-text' : 'mo-editor-invisible'}`} />
        </span>
      }
    />
  );
}

// ---------------------------------------------------------------------------------------------------
// Lists of rows

/** The classes of a standard list without surfaces (the theme's standard list, Material 3 baseline): items stand on what the list stands on. */
export const standardListClass = siteListClasses('standard');

/** The classes of a segmented list (Material 3 Expressive): each row on its own surface container. */
export const segmentedListClass = siteListClasses('segmented');

/** The editor's default list class: the segmented list (Material 3 Expressive), as on main. For a list without surfaces use standardListClass. */
export const listClass = segmentedListClass;

/** The former name for standardListClass, kept for backwards compatibility. */
export const plainListClass = standardListClass;

/** The small heading over a Group, and over what stands as one (the themes on Account): in Material 3's title small, as
 * written (not in capitals, Material 2's subheader), muted as a group's heading in a sheet (SheetGroupTitle). */
export function GroupTitle({ children }: { children: ReactNode }) {
  return <h2 className="mo-type-title-small mo-editor-group-title">{children}</h2>;
}

/** The theme's ripple on every part the editor draws that is pressed (its buttons, rows, chips …), as on the site:
 * started once, when the editor opens. */
export const startRipples = siteRipples;

/** Something on its way that takes a moment (Saving, Loading the versions): the theme's loading indicator (Material 3's),
 * at the size the part has, before what it is. */
export function LoadingIndicator({ children }: { children: ReactNode }) {
  return (
    <span className="mo-editor-loading">
      <SiteLoadingIndicator label="" aria-hidden />
      {children}
    </span>
  );
}

/** A skeleton loader, the theme's (Material 3's *Skeleton loaders* pattern): one placeholder of a `shape` (`text`, `rectangle` or `circle`), hidden from screen readers. */
export const SkeletonLoader = SiteSkeletonLoader;
/** The place where content loads: it shows `skeleton` while `loading`, and the children fade in over it when it ends. */
export const SkeletonRegion = SiteSkeletonRegion;

// The plain text of a node, for what a screen reader is told (a loading line is text).
const nodeText = (node: ReactNode): string =>
  typeof node === 'string' || typeof node === 'number'
    ? String(node)
    : Array.isArray(node)
      ? node.map(nodeText).join(' ')
      : isValidElement(node)
        ? nodeText((node.props as { children?: ReactNode }).children)
        : '';

/** What a list or a screen says when it has nothing to show (No …), or while it is fetched (`busy`,
 * with the LoadingIndicator: Loading…): grey, in the middle. `item`: as an item of a list. */
export function EmptyNote({ item, busy, children }: { item?: boolean; busy?: boolean; children: ReactNode }) {
  const className = 'mo-editor-list-empty';
  const text = busy ? (
    <>
      <LoadingIndicator>{children}</LoadingIndicator>
      <LoadAnnounce text={nodeText(children)} />
    </>
  ) : (
    children
  );
  return item ? (
    <li className={className} aria-busy={busy || undefined}>
      {text}
    </li>
  ) : (
    <p className={className} aria-busy={busy || undefined}>
      {text}
    </p>
  );
}

/** What is wrong, in the accent colour: why a sheet cannot be saved (under its fields), or what could
 * not be read. `alert`: read by screen readers as soon as it is shown. */
export function ProblemNote({ alert, children }: { alert?: boolean; children: ReactNode }) {
  return (
    <div className="mo-type-body-medium mo-editor-problem-note">
      {alert && <Announce text={nodeText(children)} urgent />}
      {children}
    </div>
  );
}

/** A heading over fields in a form (Other fields, SEO); `first` at the top of a column, without the space
 * above it on a wide screen. */
export function FormHeading({ first, children }: { first?: boolean; children: ReactNode }) {
  return <h2 className={`mo-type-title-large mo-editor-form-heading ${first ? 'mo-editor-form-heading-first' : ''}`}>{children}</h2>;
}

/** A section of a long form that folds in and out (the sections of a page; Material 3 has no accordion, so it has its
 * own name): its heading, as large as a FormHeading, is a button with the arrow at its right, which turns while the
 * section is open, and a line under each section. The title's box is trimmed to the capitals and the baseline, so the space above and below the letters is equal; sections that follow each other touch (no gap from a parent's `space-y`), so the line above a title is as far from it as the line below. Folded, only the heading is shown; what is in it stays (hidden), so
 * the text and the fields keep what was written, and it shows softly when opened (.mo-editor-reveal; a fixed section is never opened, so its body has none and
 * does not rise a second time under the screen's own motion or a page transition). It stops under the
 * top bar when the page scrolls to it. `ref`: the section, for what scrolls to it and marks it. `fixed`: always open,
 * its heading plain text in the same row, with no arrow and nothing to press (a page's and a post's Content). */
export function FoldSection({
  ref,
  title,
  open,
  onToggle,
  fixed,
  children,
}: {
  ref?: Ref<HTMLElement>;
  title: string;
  open: boolean;
  onToggle: () => void;
  fixed?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  if (fixed) open = true;
  return (
    <section ref={ref} aria-labelledby={`${id}-title`} data-fold-section="" className="mo-editor-fold-section">
      {fixed ? (
        <h2 id={`${id}-title`} className="mo-type-title-large mo-editor-fold-title">
          {title}
        </h2>
      ) : (
        // The List part's expanding item (Material 3's List - Expand): its header is the item, its caret the button.
        <SiteList expand kind="standard" aria-label={title}>
          <SiteListItem
            expand
            expandOpen={open}
            expandToggle={{ label: title, onToggle }}
            expandProps={{
              onClick: (e: MouseEvent<HTMLElement>) => {
                const target = e.target instanceof Element ? e.target : null;
                if (target?.closest('.mo-list__item-expand-summary') && !target.closest('.mo-list__item-expand-button')) onToggle();
              },
            }}
            headline={<span id={`${id}-title`}>{title}</span>}
          >
            <div id={`${id}-body`} className="mo-editor-rhythm-300 mo-editor-reveal mo-editor-section-body">
              {children}
            </div>
          </SiteListItem>
        </SiteList>
      )}
      {fixed && (
        <div id={`${id}-body`} className="mo-editor-rhythm-300 mo-editor-section-body">
          {children}
        </div>
      )}
      <SiteDivider />
    </section>
  );
}

/** Rows in the theme's segmented list, under a small heading: the start screen, the lists. Never with a note under it. */
export function Group({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="mo-editor-section">
      {title && <GroupTitle>{title}</GroupTitle>}
      <ul className={segmentedListClass}>{children}</ul>
    </section>
  );
}

/** A list of checks, each fine or not (the SEO rating of a page), as PageSpeed shows them: a score from 0 to 100 (the
 * share that is fine) in a ring, green from 90, orange from 50, else red, with the title under it; then those that can be
 * done better (a red triangle before each) and those that are fine (a green dot), each under its name and number
 * (editor.css: --editor-status-*). A row with a `fix` folds out to it (how to do it better). Material 3 has none, so it
 * has its own name. Never with a note under it. The ring fills up to the score when it comes into view. */
export type Check = { ok: boolean; text: string; fix?: string };

// The ring's colours for each status, as whole class names.
const statusTones = {
  good: { ring: 'mo-editor-score-good', mark: 'mo-editor-check-good-mark', icon: 'check_circle' },
  average: { ring: 'mo-editor-score-average', mark: 'mo-editor-check-average-mark', icon: 'warning' },
  bad: { ring: 'mo-editor-score-bad', mark: 'mo-editor-check-bad-mark', icon: 'error' },
};

/** The score of checks from 0 to 100: the share that is fine (100 with none). The function is `lib/score.mjs`, which `morpheme accessibility` imports too. */
export { scoreOf };
const toneOf = (score: number) => statusTones[score >= 90 ? 'good' : score >= 50 ? 'average' : 'bad'];

/** A score from 0 to 100 in a small ring, in the colours of CheckList's (green from 90, orange from 50, else red), at
 * the start of a row (the SEO rating of each page). Material 3 has none, so it has its own name. In a row that is a
 * link, `onClick` is what a tap on the ring does besides (the page opens at its rating, the rest of the row at its top). */
export function ScoreRing({ score, label, onClick }: { score: number; label: string; onClick?: () => void }) {
  const tone = toneOf(score);
  return (
    <span onClick={onClick} className={`mo-keep mo-editor-score-ring ${tone.ring}`}>
      <SiteCircularProgressIndicator value={score / 100} label={label} />
      <span aria-hidden="true" className="mo-type-label-large mo-editor-score-ring-value">
        {score}
      </span>
    </span>
  );
}

export function CheckList({ title, items }: { title?: string; items: Check[] }) {
  const [open, setOpen] = useState<string | null>(null);
  // The ring fills up to the score when it comes into view (and stays so); at once for those who want less motion.
  const ring = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ring.current;
    if (!el || seen) return;
    if (!('IntersectionObserver' in window)) return setSeen(true);
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setSeen(true), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  const bad = items.filter((i) => !i.ok);
  const good = items.filter((i) => i.ok);
  const score = scoreOf(items);
  const tone = toneOf(score);
  const mark = (ok: boolean) => {
    const own = statusTones[ok ? 'good' : 'bad'];
    return <MaterialIcon name={own.icon} size={20} className={`mo-keep ${own.mark}`} />;
  };
  const row = (item: Check) => {
    const shown = open === item.text;
    const text = (
      <span className="mo-fill">
        <span className="mo-visually-hidden">{`${item.ok ? t.common.check.ok : t.common.check.notOk}: `}</span>
        {item.text}
      </span>
    );
    return item.fix ? (
      <ListItem
        key={item.text}
        onClick={() => setOpen(shown ? null : item.text)}
        aria-expanded={shown}
        leading={mark(item.ok)}
        headline={text}
        trailing={
          <MaterialIcon
            name="keyboard_arrow_down"
            size={20}
            className={`mo-keep mo-editor-fold-arrow ${shown ? 'mo-editor-arrow-flipped' : ''}`}
          />
        }
      >
        {shown && <p className="mo-editor-reveal mo-editor-check-fix">{item.fix}</p>}
      </ListItem>
    ) : (
      <ListItem key={item.text} leading={mark(item.ok)} headline={text} />
    );
  };
  // The ring fills (the part's own motion) when it comes into view; the number shows the score at once.
  return (
    <div>
      <div className="mo-stack mo-editor-score">
        <div ref={ring} className={`mo-editor-score-ring-large ${tone.ring}`}>
          <SiteCircularProgressIndicator value={seen ? score / 100 : 0} label={t.common.check.score(good.length, items.length)} />
          <span aria-hidden="true" className="mo-type-display-small mo-editor-score-ring-value-large">
            {score}
          </span>
        </div>
        {title && <h3 className="mo-type-title-large">{title}</h3>}
      </div>
      {bad.length > 0 && <Group title={`${t.common.check.notOk} (${bad.length})`}>{bad.map(row)}</Group>}
      {good.length > 0 && <Group title={`${t.common.check.ok} (${good.length})`}>{good.map(row)}</Group>}
    </div>
  );
}

/** How a link to a page looks when it is shared on social media (Facebook, LinkedIn, a message), as a card: its image
 * cut to 1.91:1 (one on its side or square keeps its upper part, as the site cuts it), the site's domain in small
 * capitals, the title and the description, each cut off after two lines. It is never wider than 500 px, the width of a link
 * card in the Facebook feed, and sits at the start of its column. Material 3 has none, so it has its own name. */
export function SharePreview({ image, domain, title, description }: { image: string; domain: string; title: string; description: string }) {
  const [tall, setTall] = useState(false);
  return (
    <figure aria-label={t.forms.sharePreview} className={`${siteCardClass('outlined')} mo-editor-share-preview`}>
      <img
        src={safeImageSrc(image)}
        alt=""
        className={`mo-editor-share-preview-image ${tall ? 'mo-editor-share-preview-image-tall' : ''}`}
        onLoad={(e) => setTall(e.currentTarget.naturalHeight >= e.currentTarget.naturalWidth)}
      />
      <figcaption className="mo-editor-gapped-25 mo-editor-share-preview-text">
        <span className="mo-truncate mo-type-label-small mo-editor-share-preview-domain">{domain}</span>
        <span className="mo-clamp-2 mo-type-title-small mo-editor-share-preview-title">{title}</span>
        <span className="mo-clamp-2 mo-type-body-medium mo-editor-share-preview-description">{description}</span>
      </figcaption>
    </figure>
  );
}

/** Images in the theme's carousel (a theme's or an app's screenshots), each opening a sheet with it whole, under its
 * name. */
export function ImageCarousel({ label, images }: { label: string; images: { src: string; label: string }[] }) {
  const sheet = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState<{ src: string; label: string } | null>(null);
  return (
    <>
      <SiteCarousel
        label={label}
        roleDescription={t.common.carousel.name}
        itemRoleDescription={t.common.carousel.item}
        indicatorLabels={images.map((_, i) => t.common.carousel.of(i + 1, images.length))}
        items={images.map((x) => ({
          key: x.src,
          label: x.label,
          content: (
            <button
              type="button"
              aria-haspopup="dialog"
              className="mo-editor-carousel-tile"
              onClick={() => {
                setShown(x);
                sheet.current?.showModal();
              }}
            >
              <img src={x.src} alt={x.label} loading="lazy" className="mo-editor-carousel-image" />
            </button>
          ),
        }))}
      />
      <BottomSheet
        ref={sheet}
        aria-label={shown?.label}
        onClose={(e) => e.target === e.currentTarget && setShown(null)}
        onClick={(e) => e.target === sheet.current && sheet.current?.close()}
      >
        <SheetTitle title={shown?.label ?? ''} onClose={() => sheet.current?.close()} />
        {shown && (
          <SheetBody>
            <img src={shown.src} alt={shown.label} className="mo-editor-lightbox-image" />
          </SheetBody>
        )}
      </BottomSheet>
    </>
  );
}

/** Whether the window is at least as wide as one of Material 3's breakpoints, kept up to date when the window changes.
 * Use the breakpoint the CSS it goes with changes at (a menu's sheet turns into a dialog from medium, a file's side
 * panel is beside the grid from expanded). */
export function useAtLeast(name: Exclude<Breakpoint, 'compact'>) {
  return useMedia(atLeast(name));
}

/** Whether the window is at least as wide as the breakpoint right now (not kept up to date: for a tap's handler). */
export const atLeastNow = (name: Exclude<Breakpoint, 'compact'>) => matchMedia(atLeast(name)).matches;

/** How the main menu is laid out in this window (lib/menu-layout.mjs): whether the navigation rail stands, which way it
 * expands, and whether the top bar has the menu button. */
export function useMenuLayout() {
  const medium = useAtLeast('medium');
  const expanded = useAtLeast('expanded');
  return menuLayout(expanded ? 'expanded' : medium ? 'medium' : 'compact');
}

// Whether the screen is as a media query says, kept up to date when the window changes.
function useMedia(query: string) {
  const [is, setIs] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const list = matchMedia(query);
    const change = () => setIs(list.matches);
    list.addEventListener('change', change);
    return () => list.removeEventListener('change', change);
  }, [query]);
  return is;
}

/** Whether `box` is in view (or within `margin` of it), kept up to date while the screen scrolls: so a part of a long
 * form does its work only when it is seen (the SEO rating, the history in EntryForm.tsx). */
export function useInView(box: RefObject<Element | null>, margin = '0px') {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) return setSeen(true);
    const io = new IntersectionObserver((entries) => setSeen(entries.some((e) => e.isIntersecting)), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [box, margin]);
  return seen;
}

// What is searched for and picked over each list, while the editor is open (useKept).
const kept = new Map<string, unknown>();

/** Sets a screen's kept search or filter from elsewhere, before the screen opens (the start screen's "Show all"). */
export function keep(key: string, value: unknown) {
  kept.set(key, value);
}

/** A screen's search or filter (the search over the pages, a status picked), kept while the editor is
 * open, so it is the same again on coming back to the screen (from a page opened in the list). Under
 * its own key for each screen and each of its searches and filters; without a key, not kept. */
export function useKept<T>(key: string | null, first: T): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => (key && kept.has(key) ? (kept.get(key) as T) : first));
  function set(next: T) {
    if (key) kept.set(key, next);
    setValue(next);
  }
  return [value, set];
}

/** On a computer: what is picked in a screen's list or grid (a file in Files), in the theme's side sheet at the right
 * of it, with its title and a cross that closes it; it stays in view while the screen scrolls. On a
 * phone the same is in a sheet (useAtLeast). It is always rendered and `open` says whether it is shown: it slides in when it opens and out when it
 * closes (the theme's side-sheet.css; the focus goes back at once, nothing waits), drawn with what it showed last until its exit has ended. */
export function SideSheet({
  open = true,
  title,
  onClose,
  onBack,
  backLabel,
  children,
}: {
  open?: boolean;
  title: string;
  onClose: () => void;
  /** A back icon button before the title, for a sheet that shows another region of itself; `backLabel` names it. */
  onBack?: () => void;
  backLabel?: string;
  children: ReactNode;
}) {
  const id = useId();
  const closing = useRef(onClose);
  closing.current = onClose;
  // Drawn while it is open and while it slides out, with what it showed last.
  const [drawn, setDrawn] = useState(open);
  if (open && !drawn) setDrawn(true);
  const last = useRef({ title, onBack, backLabel, children });
  if (open) last.current = { title, onBack, backLabel, children };
  const shown = open ? { title, onBack, backLabel, children } : last.current;
  const sheetOf = () => document.getElementById(id)?.closest<HTMLElement>('[data-side-sheet-container]');
  // On arrival the focus goes to the heading (a reader says the sheet's name, and the keyboard goes on from there); on close it goes back to what had it, as
  // long as it has not moved on by then (WCAG 2.4.3, 4.1.2; plan 0.19.4, *Focus and what is said on open and close*).
  useEffect(() => {
    if (!open) return;
    const heading = document.getElementById(id);
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (heading) {
      heading.tabIndex = -1;
      heading.style.outline = 'none';
      heading.focus({ preventScroll: true });
    }
    // Escape inside the sheet closes it (not one meant for a dialog or a menu in it); the cleanup below gives the focus back.
    const sheet = heading?.closest('[data-side-sheet-container]');
    const escape = (e: Event) => {
      if ((e as globalThis.KeyboardEvent).key !== 'Escape' || e.defaultPrevented) return;
      const dialog = (e.target as Element).closest('dialog');
      if (dialog && sheet?.contains(dialog)) return;
      e.preventDefault();
      closing.current();
    };
    sheet?.addEventListener('keydown', escape);
    return () => {
      sheet?.removeEventListener('keydown', escape);
      const at = document.activeElement;
      const lost = !at || at === document.body || !!sheetOf()?.contains(at);
      if (lost && before?.isConnected) before.focus({ preventScroll: true });
    };
  }, [id, open]);
  // Its exit: it takes no input while it slides out, and is gone when that has ended.
  useEffect(() => {
    if (open || !drawn) return;
    const sheet = sheetOf();
    if (!sheet) return setDrawn(false);
    sheet.inert = true;
    let current = true;
    void siteSheetLeft(sheet).then(() => current && setDrawn(false));
    return () => {
      current = false;
      sheet.inert = false;
    };
  }, [open, drawn]);
  if (!drawn) return null;
  return (
    <SiteSideSheet
      headline={shown.title}
      headlineId={id}
      closeLabel={t.common.close}
      onClose={onClose}
      onBack={shown.onBack}
      backLabel={shown.backLabel}
      hidden={!open}
      className="mo-editor-selection-pane"
    >
      {shown.children}
    </SiteSideSheet>
  );
}

/** One entry of a SectionList: its id, its name and optionally the theme's Badge (how many are new there; or a dot). */
export type NavigationItem = { id: string; label: string; badge?: number | boolean };

/** The sections of a long form (a page's, a post's: Content, Page settings, History …) as an "on this page" list: the theme's list
 * rows, one line each, no icons. The one in view (`value`, `aria-current="location"`) is marked as Material 3's navigation drawer marks its
 * active item (the list item's selected look). A tap calls `onChange` with its id (EntryForm scrolls to it). Optionally the theme's
 * Badge after the name. `title` names the navigation. In a SectionPane. */
export function SectionList({
  title,
  items,
  value,
  onChange,
}: {
  title: string;
  items: NavigationItem[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <nav aria-label={title}>
      <SheetList>
        {items.map(({ id, label, badge }) => (
          <ListItem
            key={id}
            headline={label}
            truncate
            selected={id === value}
            aria-current={id === value ? 'location' : undefined}
            count={badge ? <SiteBadge count={badge === true ? undefined : badge} /> : undefined}
            onClick={() => onChange(id)}
          />
        ))}
      </SheetList>
    </nav>
  );
}

/** The "on this page" area at the end of a long form on large and wider screens: the theme's standard side sheet, with the
 * form's `title` as its headline and the form's SectionList (`children`). It stays in view while the form scrolls, and
 * scrolls inside only when it is taller than the window. Its place is FormColumns' `pane`, against the window's end edge; below
 * large it is not drawn. */
export function SectionPane({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SiteSideSheet headline={title} className="mo-editor-section-pane-sheet">
      {children}
    </SiteSideSheet>
  );
}

/** What a drawer's header is: a node (the back row), or a function of the close button that puts it in its list item. */
export type DrawerHeader = ReactNode | ((close: ReactNode) => ReactNode);

/** The editor's main navigation (Material 3's navigation drawer, the theme's, in its design): the site's parts in sections
 * (`MainDrawerSection`, `MainDrawerItem`), at the full height of the window, with a header row at the top: `header` (the
 * signed-in user, AccountRow) at the start and the menu button at the end. From medium
 * and wider a navigation rail (`rail`: its destinations, `MainRailItem` and `MainRailSectionItem`) stands in its place while
 * the drawer is closed; its menu button, or a section in it, opens the drawer (`onOpenChange`). The drawer is standard at
 * expanded and wider, beside the content (`open` shows and hides it, and the rail the other way round); modal below, over a
 * scrim, closing on a choice, the scrim, Escape or a swipe toward its edge, with focus on the first item when it opens
 * (lib/menu-layout.mjs). `variant` forces one of them, without the rail (the parts page does).
 * It has two levels when its children do (`MainDrawerSectionItem`, `MainDrawerBack`): `onEscape` is called for Escape and
 * answers true when it used the key (went back to the first level), so the modal drawer stays open; false lets it close.
 * `footer` (a `MainDrawerItem`) is pinned at the bottom of the drawer, under the levels, after a divider, inside the <nav>
 * and the drawer's panel, so it is in the arrow keys' list; the slot draws what it is given, so the caller passes it only
 * while the level it belongs to is shown (the first level). `railFooter` (a `MainRailItem`) is the same in the collapsed
 * rail, pinned at the bottom of it; it is drawn only where `rail` is. */
export function MainDrawer({
  label,
  open,
  onOpenChange,
  onEscape,
  variant,
  rail,
  header,
  footer,
  railFooter,
  children,
}: {
  label: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEscape?: () => boolean;
  variant?: 'modal' | 'standard';
  rail?: ReactNode;
  header?: DrawerHeader;
  footer?: ReactNode;
  railFooter?: ReactNode;
  children: ReactNode;
}) {
  const layout = useMenuLayout();
  const shown = variant ?? layout.expanded;
  const railShown = rail !== undefined && variant === undefined && layout.rail && !(shown === 'standard' && open);
  return (
    <>
      {railShown && (
        <MainRail label={label} onOpen={() => onOpenChange(true)} footer={railFooter}>
          {rail}
        </MainRail>
      )}
      {shown === 'standard' ? (
        <StandardMainDrawer label={label} open={open} onOpenChange={onOpenChange} onEscape={onEscape} header={header} footer={footer}>
          {children}
        </StandardMainDrawer>
      ) : (
        <ModalMainDrawer label={label} open={open} onOpenChange={onOpenChange} onEscape={onEscape} header={header} footer={footer}>
          {children}
        </ModalMainDrawer>
      )}
    </>
  );
}

// The collapsed navigation rail (the theme's): sticky, the full height of the window with room for a phone's notch, with its
// menu button at the top, which opens the drawer. Never expanded itself: the drawer is what expands (MainDrawer).
// `footer` is the bottom slot: the destinations' box grows to fill the rail, and the slot (the last child in it) is pushed to its end.
function MainRail({ label, onOpen, footer, children }: { label: string; onOpen: () => void; footer?: ReactNode; children: ReactNode }) {
  return (
    <aside className="mo-editor-main-rail-frame mo-editor-main-rail-frame">
      <SiteNavigationRail
        label={label}
        menuLabel={t.library.openMenu}
        menuIcon="left_panel_open"
        expanded={false}
        onExpandedChange={onOpen}
        className="mo-editor-main-rail mo-editor-main-rail"
      >
        {children}
        {footer && <div className="mo-editor-main-footer">{footer}</div>}
      </SiteNavigationRail>
    </aside>
  );
}

// The header at the top of either drawer, and the divider under it (the theme's, full width: Material 3's navigation drawer,
// Guidelines, Divider). `header` is what stands there; the menu button that closes the drawer (`close`) is the header's
// trailing action. A function gets `close` and puts it in its list item (AccountRow: the item's `actions`, Material 3's
// multi-action item with the icon button in the trailing position); a plain node is the second level's back row, which
// shares a row with `close`.
function MainDrawerMenuButton({ onClick, header }: { onClick: () => void; header?: DrawerHeader }) {
  const close = <MenuButton label={t.library.closeMenu} open onClick={onClick} />;
  return (
    <>
      {typeof header === 'function' ? (
        header(close)
      ) : (
        <div className="mo-editor-main-drawer-back-row">
          {header}
          {close}
        </div>
      )}
      <SiteDivider kind="middle-inset" />
    </>
  );
}

// What is inside either drawer: the sections in a <nav>, a column the height of the panel, so `footer` (after the levels, under
// the theme's divider) is pushed to the bottom.
function MainDrawerBody({ label, footer, children }: { label: string; footer?: ReactNode; children: ReactNode }) {
  return (
    <nav aria-label={label} className="mo-editor-main-drawer-nav">
      <div>{children}</div>
      {footer && (
        <div className="mo-editor-main-footer">
          <SiteDivider kind="middle-inset" />
          {footer}
        </div>
      )}
    </nav>
  );
}

// The standard drawer: beside the content, sticky, the full height of the window (room at the top for a phone's notch), with
// the menu button at the top; there only while it is open (the theme's drawer handles the arrow keys).
function StandardMainDrawer({
  label,
  open,
  onOpenChange,
  onEscape,
  header,
  footer,
  children,
}: {
  label: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEscape?: () => boolean;
  header?: DrawerHeader;
  footer?: ReactNode;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <aside className="mo-editor-main-drawer-frame">
      <SiteNavigationDrawer
        variant="standard"
        className="mo-editor-main-drawer-panel mo-editor-main-drawer-panel mo-editor-main-drawer-panel-full"
        onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
          if (e.key === 'Escape' && onEscape?.()) e.preventDefault();
        }}
      >
        <MainDrawerMenuButton onClick={() => onOpenChange(false)} header={header} />
        <MainDrawerBody label={label} footer={footer}>
          {children}
        </MainDrawerBody>
      </SiteNavigationDrawer>
    </aside>
  );
}

// The modal drawer: a <dialog> from the start edge over its scrim. Always in the page (closed it is not drawn), so the
// links are there for check:screens. Escape closes the dialog itself; the scrim is a click on the dialog, not on its content.
function ModalMainDrawer({
  label,
  open,
  onOpenChange,
  onEscape,
  header,
  footer,
  children,
}: {
  label: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEscape?: () => boolean;
  header?: DrawerHeader;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Escape that went back a level: the dialog must not close on it (keydown comes before the dialog's cancel).
  const escaped = useRef(false);
  const down = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      siteFocusNavigationDrawerItem(el);
    } else if (!open && el.open) el.close();
  }, [open]);
  return (
    <dialog
      ref={dialog}
      aria-label={label}
      className={`${siteNavigationDrawerDialogClass} ${siteNavigationDrawerBleedClass} mo-editor-main-drawer`}
      onClose={() => onOpenChange(false)}
      onCancel={(e) => {
        if (escaped.current) e.preventDefault();
        escaped.current = false;
      }}
      onClick={(e) => {
        if (e.target === dialog.current || (e.target as Element).closest('a[href]')) onOpenChange(false);
      }}
      onPointerDown={(e) => (down.current = { x: e.clientX, y: e.clientY })}
      onPointerUp={(e) => {
        const from = down.current;
        down.current = null;
        if (from && swipeCloses(e.clientX - from.x, e.clientY - from.y, getComputedStyle(e.currentTarget).direction === 'rtl'))
          onOpenChange(false);
      }}
    >
      <SiteNavigationDrawer
        variant="modal"
        className="mo-editor-main-drawer-panel mo-editor-main-drawer-panel"
        onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
          escaped.current = false;
          if (e.key === 'Escape' && onEscape?.()) {
            escaped.current = true;
            e.preventDefault();
          }
        }}
      >
        <MainDrawerMenuButton onClick={() => onOpenChange(false)} header={header} />
        <MainDrawerBody label={label} footer={footer}>
          {children}
        </MainDrawerBody>
      </SiteNavigationDrawer>
    </dialog>
  );
}

/** A destination in the main navigation rail: Home, a link (also what goes in `railFooter`, the rail's bottom slot); its icon (filled while `selected`) over its name. */
export function MainRailItem({ href, icon: Glyph, label, selected }: { href: string; icon: Icon; label: string; selected?: boolean }) {
  return <SiteNavigationRailItem href={href} icon={<Glyph weight={selected ? 'fill' : 'regular'} />} label={label} selected={selected} />;
}

/** A section in the main navigation rail: a button that opens the drawer at that section's list (`onClick`); `selected`
 * when the open screen is in it. */
export function MainRailSectionItem({
  icon: Glyph,
  label,
  selected,
  onClick,
}: {
  icon: Icon;
  label: string;
  selected?: boolean;
  onClick: () => void;
}) {
  return (
    <SiteNavigationRailItem icon={<Glyph weight={selected ? 'fill' : 'regular'} />} label={label} selected={selected} onClick={onClick} />
  );
}

/** A section of the main drawer: its title over its items, a divider between sections (the theme's). */
export const MainDrawerSection = SiteNavigationDrawerSection;

/** A part in the main drawer: its icon (filled while open), its name, how many there are (`count`, at the end) and
 * `selected` when it is the open one. */
export function MainDrawerItem({
  href,
  icon: Glyph,
  label,
  count,
  selected,
}: {
  href: string;
  icon: Icon;
  label: string;
  count?: number | null;
  selected?: boolean;
}) {
  return (
    <SiteNavigationDrawerItem
      href={href}
      active={selected}
      aria-current={selected ? 'page' : undefined}
      icon={<Glyph weight={selected ? 'fill' : 'regular'} />}
      badge={count ?? undefined}
    >
      {label}
    </SiteNavigationDrawerItem>
  );
}

/** A section on the first level of the main drawer: its icon, its name and an arrow to its list. A button (it shows the
 * list in the same drawer, so the modal drawer stays open); `selected` when the open screen is in it. */
export function MainDrawerSectionItem({
  icon: Glyph,
  label,
  selected,
  section,
  onClick,
}: {
  icon: Icon;
  label: string;
  selected?: boolean;
  /** The section's id: the way back from its list puts the focus on this button. */
  section?: string;
  onClick: () => void;
}) {
  return (
    <SiteNavigationDrawerItem
      data-section={section}
      active={selected}
      aria-current={selected ? 'true' : undefined}
      icon={<Glyph weight={selected ? 'fill' : 'regular'} />}
      trailing="keyboard_arrow_right"
      onClick={onClick}
    >
      {label}
    </SiteNavigationDrawerItem>
  );
}

/** The back row in the main drawer's header row (the `header` of MainDrawer) on a section's list: an arrow and `label`, with
 * `name` as its accessible name (where it goes); `onClick` shows the first level. It is a drawer item (the pill, the inline
 * padding), so its arrow stands over the items' icons; it is as high as the account row (56px, a drawer item's height). */
export function MainDrawerBack({ label, name, onClick }: { label: string; name?: string; onClick: () => void }) {
  return (
    <SiteNavigationDrawerBack
      label={label}
      aria-label={name}
      onClick={onClick}
      className="mo-navigation-drawer__item mo-navigation-drawer__back"
    />
  );
}

/** A part with sub-screens in a section's list: the part as an item with the button that folds its sub-screens out
 * (`MainDrawerSubitem`) after it. `selected` when the part itself is the open screen; `open` folds it out (it holds the
 * open screen), and later changes of it fold it out too. The sub-screens stay in the page, `hidden` while it is folded in. */
export function MainDrawerFold({
  href,
  icon: Glyph,
  label,
  count,
  selected,
  open,
  children,
}: {
  href: string;
  icon: Icon;
  label: string;
  count?: number | null;
  selected?: boolean;
  open?: boolean;
  children: ReactNode;
}) {
  const [unfolded, setUnfolded] = useState(Boolean(open));
  useEffect(() => {
    if (open) setUnfolded(true);
  }, [open]);
  return (
    <>
      <SiteNavigationDrawerRow>
        <SiteNavigationDrawerItem
          href={href}
          active={selected}
          aria-current={selected ? 'page' : undefined}
          icon={<Glyph weight={selected || open ? 'fill' : 'regular'} />}
          badge={count ?? undefined}
        >
          {label}
        </SiteNavigationDrawerItem>
        <SiteNavigationDrawerToggle
          label={unfolded ? t.library.hideSubpagesOf(label) : t.library.showSubpagesOf(label)}
          expanded={unfolded}
          onClick={() => setUnfolded(!unfolded)}
        />
      </SiteNavigationDrawerRow>
      <div hidden={!unfolded}>{children}</div>
    </>
  );
}

/** A sub-screen of a `MainDrawerFold`, `selected` when it is the open one. */
export function MainDrawerSubitem({ href, label, selected }: { href: string; label: string; selected?: boolean }) {
  return (
    <SiteNavigationDrawerSubitem href={href} active={selected} aria-current={selected ? 'page' : undefined}>
      {label}
    </SiteNavigationDrawerSubitem>
  );
}

/** One level of the main drawer (the first, or a section's list). Every level stays in the page; the ones not `shown` are
 * `hidden`, so out of the accessibility tree and the focus order. A level takes the focus when it is shown after a change of
 * level (`focus`: `list`, the first item under the back row, or `top`, the section it came from). */
export function MainDrawerLevel({
  shown = true,
  focus,
  from,
  children,
}: {
  shown?: boolean;
  focus?: 'list' | 'top';
  /** With `top`: the id of the section whose list was left; its button takes the focus. */
  from?: string;
  children: ReactNode;
}) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = el.current;
    if (!shown || !focus || !root) return;
    const target =
      focus === 'list'
        ? root.querySelector<HTMLElement>('.mo-navigation-drawer__item:not(.mo-navigation-drawer__back), .mo-navigation-drawer__subitem')
        : ((from ? root.querySelector<HTMLElement>(`[data-section="${CSS.escape(from)}"]`) : null) ??
          root.querySelector<HTMLElement>('[data-active]') ??
          root.querySelector<HTMLElement>('.mo-navigation-drawer__item'));
    target?.focus();
  }, [shown, focus, from]);
  return (
    <div ref={el} hidden={!shown} className={shown ? 'mo-contents' : undefined}>
      {children}
    </div>
  );
}

/** The panel icon at the start of the top bar on every screen (Screen.tsx): it opens and closes the main drawer. `open`: the drawer
 * is shown, so the icon is `left_panel_close` (`sidebar`), else `left_panel_open` (`left_panel_open`). `label` says what the next
 * press does. */
export function MenuButton({
  label,
  open,
  onClick,
  className = '',
}: {
  label: string;
  open?: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <IconButton
      icon={open ? materialIcon('left_panel_close') : materialIcon('left_panel_open')}
      label={label}
      aria-expanded={open}
      className={className}
      onClick={onClick}
    />
  );
}

/** Tabs (Material 3): what they are called (`label`), the one open (`value`), each one's name and icon, and the
 * opening of another. Every tab has its icon over its name, so all tabs in the editor look the same. */
export type TabChoice<T extends string> = {
  label: string;
  value: T;
  /** `primary` (the default: icon over name) or `secondary` (the name only, with the divider under the row). */
  kind?: 'primary' | 'secondary';
  options: { value: T; label: string; icon?: Icon }[];
  onChange: (v: T) => void;
};

/** The row of the theme's tabs: its primary tabs, sharing the width, each with its icon over its name, the open one
 * with the theme's indicator under it. The arrow keys go to the one before and after and open it. `id` ties it to its
 * TabPanel. In a screen's top app bar (`tabs` on Screen), the bar's line is the divider under them (ui.css). */
export function TabRow<T extends string>({ id, label, value, kind = 'primary', options, onChange }: TabChoice<T> & { id: string }) {
  const keys = (e: KeyboardEvent<HTMLElement>) => {
    const at = options.findIndex((o) => o.value === value);
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: options.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = options[(to + options.length) % options.length];
    onChange(next.value);
    e.currentTarget.querySelector<HTMLElement>(`[data-tab="${next.value}"]`)?.focus();
  };
  return (
    <SiteTabs kind={kind} scrollable={false} label={label} onKeyDown={keys}>
      {options.map(({ value: v, label: name, icon: Glyph }) => (
        <SiteTab
          key={v}
          id={`${id}-tab-${v}`}
          data-tab={v}
          controls={`${id}-panel`}
          selected={v === value}
          icon={Glyph && kind === 'primary' ? <Glyph /> : undefined}
          onClick={() => onChange(v)}
        >
          <span className="mo-truncate">{name}</span>
        </SiteTab>
      ))}
    </SiteTabs>
  );
}

/** What the open tab of a TabRow (the same `id`) shows. It is a Tab stop only when it holds nothing to focus (the tabs pattern of the
 * ARIA Authoring Practices), and then it shows the focus ring (WCAG 2.4.7). */
export function TabPanel({ id, value, className = '', children }: { id: string; value: string; className?: string; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const [stop, setStop] = useState(false);
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const FOCUSABLE = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';
    const check = () =>
      setStop(![...el.querySelectorAll<HTMLElement>(FOCUSABLE)].some((c) => !c.hasAttribute('disabled') && !c.closest('[inert]')));
    check();
    const watch = new MutationObserver(check);
    watch.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'tabindex', 'href', 'inert'] });
    return () => watch.disconnect();
  }, [value]);
  return (
    <div
      ref={panel}
      role="tabpanel"
      id={`${id}-panel`}
      aria-labelledby={`${id}-tab-${value}`}
      tabIndex={stop ? 0 : undefined}
      className={className || undefined}
    >
      {children}
    </div>
  );
}

/** A form in two columns on a wide computer screen (large): `main` in the wide one, and at the right
 * first (the status, or the fields beside a preview) and side (the other fields), each on a card,
 * or without one (`cards` false: a preview that is its own card). `sticky`: the right column stays in
 * view while the form scrolls (alone, it spans both rows, so it has the whole height to stay in). Narrower, one column as on a phone: first, `main`, then side. */
export function FormColumns({
  first,
  main,
  side,
  cards = true,
  sticky = false,
  pane,
}: {
  first?: ReactNode;
  main: ReactNode;
  side?: ReactNode;
  cards?: boolean;
  sticky?: boolean;
  /** A SectionPane, on large and wider screens against the window's end edge under the top bar (the side sheet's width and a margin
   * wide, in an absolute strip along the content that its card sticks in while the form scrolls; editor.css lets the content column keep clear of it); below large nothing.
   * Instead of first and side. */
  pane?: ReactNode;
}) {
  // On a wide computer screen (large) each of the right column's parts on the theme's outlined card.
  const carded = useAtLeast('large') && cards;
  const right = `mo-editor-rhythm-300 mo-editor-screen-column ${carded ? siteCardClass('outlined') : ''} ${sticky ? 'mo-editor-screen-column-sticky' : ''}`;
  return (
    <div className={`mo-stack mo-editor-screen-layout ${pane ? '' : 'mo-editor-screen-grid'}`}>
      {first && <div className={`${right} ${side ? 'mo-editor-screen-row-first' : 'mo-editor-screen-row-span'}`}>{first}</div>}
      <div className="mo-editor-rhythm-300 mo-editor-screen-primary">{main}</div>
      {side && <div className={`${right} ${first ? 'mo-editor-screen-row-second' : 'mo-editor-screen-row-span'}`}>{side}</div>}
      {pane && (
        <div className="mo-editor-section-pane mo-editor-section-pane">
          <div className="mo-editor-section-pane-inner">{pane}</div>
        </div>
      )}
    </div>
  );
}

/** The icon before a name in a row or a list of choices, the same everywhere: the theme's leading icon (Material's),
 * grey; `selected`: in the selected colour, the open part in the sidebar (App.tsx). Or what is in it (`children`): the
 * chosen icon of an icon field. Beside its row's first two lines, as the theme places it. */
export function LeadingIcon({ icon: Glyph, selected = false, children }: { icon?: Icon; selected?: boolean; children?: ReactNode }) {
  return (
    <SiteListItemLeadingIcon icon={Glyph && <Glyph />} selected={selected}>
      {children}
    </SiteListItemLeadingIcon>
  );
}

/** An image before a name in a row, as a ListItem's `leading` (the List part's leading image, 56 dp, set by the part): the image a
 * page's colours came from ("Colors" › "Pages"). `alt` empty when the row's text says what it is. */
export function LeadingImage(_: { src: string; alt?: string }) {
  return null;
}

/** What a design token is, for the sample of it before its row ("Parts" › "Values", Tokens.tsx). */
export type TokenKind = 'shape' | 'elevation' | 'font' | 'color';

/** A sample of one of the theme's design tokens before its name in a row, as a ListItem's `leading`, beside its first
 * two lines as an icon,
 * drawn with the token itself (`value`, its CSS variable as CSS: `var(--mo-sys-shape-corner-medium)`), so it shows what the theme sets: a corner with its radius
 * (shape), a surface with its shadow (elevation), "Aa" in its font (font; in `weight`, for a type role) and a round of its
 * colour (color). Material 3 has none; the editor's own. */
export function LeadingToken({ kind, value, weight }: { kind: TokenKind; value: string; weight?: string }) {
  return (
    <span className="mo-list__item-image mo-editor-token-sample" aria-hidden="true">
      {kind === 'shape' && <span className="mo-editor-token-shape" style={{ borderTopLeftRadius: value }} />}
      {kind === 'elevation' && <span className="mo-editor-token-elevation" style={{ boxShadow: value }} />}
      {kind === 'font' && (
        <span className="mo-editor-token-font" style={{ fontFamily: value, fontWeight: weight }}>
          Aa
        </span>
      )}
      {kind === 'color' && <span className="mo-editor-token-color" style={{ background: value }} />}
    </span>
  );
}

// ---------------------------------------------------------------------------------------------------
// The sheet from the bottom

/** A screen's top bar (Screen.tsx): the theme's top app bar (Material 3's), at the top of the screen (it scrolls away with the page),
 * below a phone's clock, and marked as the theme marks it once the screen has scrolled under it (data-stuck). */
export function TopAppBar({ children }: { children: ReactNode }) {
  const [stuck, setStuck] = useState(false);
  useScrollClearance('top', '.mo-editor-app-bar-inset');
  useEffect(() => {
    const check = () => setStuck(scrollY > 0);
    check();
    addEventListener('scroll', check, { passive: true });
    return () => removeEventListener('scroll', check);
  }, []);
  return (
    <SiteAppBar className="mo-editor-app-bar-inset" data-stuck={stuck || undefined}>
      {children}
    </SiteAppBar>
  );
}

/** Keeps what has focus out from behind a bar that stays on the screen while the page scrolls (WCAG 2.4.11 Focus Not Obscured):
 * the height of the tallest bar found by `selector` goes to `--mo-editor-clearance-<edge>` on the root, which
 * `scroll-padding-block-start` and `-end` there (editor.css) read, so the browser scrolls a focused field clear of the bar.
 * Measured from the bars themselves, so no screen has a number of its own. */
export function useScrollClearance(edge: 'top' | 'bottom', selector: string, active = true) {
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const name = `--mo-editor-clearance-${edge}`;
    const bars = () => [...document.querySelectorAll<HTMLElement>(selector)];
    const update = () => {
      const tallest = Math.max(0, ...bars().map((bar) => bar.offsetHeight));
      if (tallest) root.style.setProperty(name, `${tallest + 8}px`);
      else root.style.removeProperty(name);
    };
    const watch = new ResizeObserver(update);
    bars().forEach((bar) => watch.observe(bar));
    update();
    return () => {
      watch.disconnect();
      root.style.removeProperty(name);
    };
  }, [edge, selector, active]);
}

/** The theme's dialog (Material 3's), in the middle of the screen over its scrim, on a <dialog> (`ref`; opened with
 * showModal): a question (ask.tsx). */
export function Dialog({ ref, className, children, ...rest }: DialogHTMLAttributes<HTMLDialogElement> & { ref?: Ref<HTMLDialogElement> }) {
  // Material 3: when the dialog opens, focus moves into it, to its first interactive control (an `autofocus` one first).
  const own = useCallback(
    (el: HTMLDialogElement | null) => {
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
      let watch: MutationObserver | undefined;
      if (el) {
        // The content of a dialog such as ask() is drawn just after showModal, so the first control is looked for again on each change until one has the focus.
        const focusFirst = () => {
          if (!el.open) return;
          // A control inside already has the focus: leave it (the person may be typing); on the dialog itself or on the page, move it in.
          const at = document.activeElement;
          if (at && at !== el && el.contains(at)) return;
          const first =
            el.querySelector<HTMLElement>('[autofocus]:not(:disabled)') ??
            el.querySelector<HTMLElement>(
              'input:not([type=hidden]):not(:disabled), textarea:not(:disabled), select:not(:disabled), button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])',
            );
          if (!first) return;
          first.focus();
        };
        watch = new MutationObserver(focusFirst);
        watch.observe(el, { attributes: true, attributeFilter: ['open'], childList: true, subtree: true });
        focusFirst();
      }
      return () => {
        watch?.disconnect();
        if (typeof ref === 'function') ref(null);
        else if (ref) ref.current = null;
      };
    },
    [ref],
  );
  return (
    <dialog ref={own} className={[siteDialogModalClass, className].filter(Boolean).join(' ')} {...rest}>
      <SiteDialog className="mo-editor-dialog-padding">{children}</SiteDialog>
    </dialog>
  );
}

/** The sheet from the bottom (a dialog in the middle on a computer): the theme's bottom sheet, as high as what is in
 * it, on a <dialog> (`ref`; opened with showModal), with a SheetTitle and SheetBody, SheetList or SheetActions in it.
 * `full`: as high as the screen, and wider on a computer, with a whole page in it (the preview, PageFrame).
 * `panel`: the theme's modal side sheet (data-wide="side-sheet") at the window's end edge under the top bar, half the space
 * beside the start panel (.mo-editor-side-panel in editor.css); the rest of the page stays in view, inert as under a dialog. */
export function BottomSheet({
  ref,
  full,
  panel,
  className,
  children,
  ...rest
}: DialogHTMLAttributes<HTMLDialogElement> & { ref?: Ref<HTMLDialogElement>; full?: boolean; panel?: boolean }) {
  const sheet = full ? siteBottomSheetFullClass : siteBottomSheetFitClass;
  // Lifted above the on-screen keyboard, for every sheet of the editor (followKeyboard, in the theme). On a phone it has no
  // vertical margin (the medium width is 37.5rem): a space-y-* parent would give it one and lift it off the bottom.
  const own = useCallback(
    (el: HTMLDialogElement | null) => {
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
      const stop = el ? siteFollowKeyboard(el) : undefined;
      // React runs this instead of `ref(null)` when the sheet goes away.
      return () => {
        stop?.();
        if (typeof ref === 'function') ref(null);
        else if (ref) ref.current = null;
      };
    },
    [ref],
  );
  return (
    <dialog
      ref={own}
      className={[sheet, 'mo-editor-sheet', 'mo-editor-sheet-phone', panel && 'mo-editor-side-panel', className].filter(Boolean).join(' ')}
      {...rest}
    >
      <div className={siteBottomSheetContainerClass()} data-wide={panel ? 'side-sheet' : undefined}>
        {children}
      </div>
    </dialog>
  );
}

/** What is fixed to the bottom of the screen in the editor (a form's Save and Publish buttons): the theme's standard bottom
 * sheet (Material 3's, no scrim, the page usable behind it), fixed in its one state, without a drag handle or header, named by
 * `label`, with the buttons in it. It stays above the on-screen keyboard; from the medium width it stays a bottom sheet
 * (wide="sheet"), as wide as the theme allows, between the navigation rail and the panels (editor.css). */
export function ActionSheet({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  useScrollClearance('bottom', '.mo-editor-action-sheet');
  // A bar that comes with a screen's move (a new page has its Publish bar from the start) does not rise under it: the transition is the whole motion (editor.css). It stays so for as long as the bar does.
  const [moved] = useState(inTransition);
  return (
    <SiteBottomSheet
      kind="standard"
      wide="sheet"
      states={['expanded']}
      dragHandle={false}
      label={label}
      liftAboveKeyboard
      className={['mo-editor-action-sheet', moved && 'mo-editor-moved', className].filter(Boolean).join(' ')}
    >
      {children}
    </SiteBottomSheet>
  );
}

/** A web page in a frame, in a full BottomSheet (the preview of a page): `html` is the whole page, drawn as
 * wide as `width` (one of Material 3's window sizes) and made smaller to fit, scrolled in the frame. Nothing
 * in it runs (no scripts), and its links lead nowhere. With `part` (a selector: the header) only that part of the page is
 * shown, as high as it is (measured when the page is in the frame), in the frame's own place: Globals › Header. */
export function PageFrame({ html, width, title, part }: { html: string; width: number; title: string; part?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  // Where the part is in the page (px of the page), once it is in the frame.
  const [cut, setCut] = useState<{ top: number; height: number } | null>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const watch = new ResizeObserver(([e]) => setSize({ width: e.contentRect.width, height: e.contentRect.height }));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const scale = size.width ? Math.min(1, size.width / width) : 1;
  const measure = (frame: HTMLIFrameElement) => {
    const doc = frame.contentDocument;
    // An image of the site, not a place to work: nothing in it takes focus (WCAG 2.4.3, 2.4.7).
    if (doc) doc.documentElement.inert = true;
    const el = part && doc?.querySelector(part);
    if (!doc || !el) return;
    // Only the part is shown: the page does not scroll in its frame.
    doc.documentElement.style.overflow = 'hidden';
    const r = el.getBoundingClientRect();
    setCut({ top: r.top, height: r.height });
  };
  const height = part ? (cut ? cut.top + cut.height : width) : size.height / scale;
  return (
    <div ref={box} className="mo-editor-block-preview-frame" style={part ? { height: (cut?.height ?? 0) * scale } : undefined}>
      {size.width > 0 && (
        <iframe
          title={title}
          srcDoc={html}
          sandbox="allow-same-origin"
          tabIndex={-1}
          className="mo-editor-block-preview-iframe"
          style={{ width, height, top: -(cut?.top ?? 0) * scale, transform: `translateX(-50%) scale(${scale})` }}
          onLoad={(e) => measure(e.currentTarget)}
        />
      )}
    </div>
  );
}

/** The top of a sheet: its title and the cross that closes it. On a phone a handle above it, as in
 * Google's sheets: the top is dragged up to make the sheet as tall as the screen (as far as there is
 * more in it) and down to make it small again or close it, fast or far; a tap on the handle makes it
 * taller or smaller. Its height is the sheet's CSS (`data-tall` in editor.css); while it is dragged,
 * its height and place follow the finger. */
export function SheetTitle({ title, onClose }: { title: string; onClose: () => void }) {
  const top = useRef<HTMLDivElement>(null);
  const [tall, setTall] = useState(false);
  // Where the finger went down and last was, how fast it went (px/ms, down), and the heights.
  const drag = useRef<{
    id: number;
    y: number;
    last: number;
    at: number;
    v: number;
    from: number;
    small: number;
    big: number;
    moved: boolean;
  } | null>(null);
  // A drag on the handle is not a tap.
  const dragged = useRef(false);
  const sheetOf = () => top.current?.closest('dialog') ?? null;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The sheet as its CSS makes it, small or tall, without what the drag put on it.
  const settle = (sheet: HTMLDialogElement, big: boolean) => {
    sheet.toggleAttribute('data-tall', big);
    sheet.style.removeProperty('height');
    sheet.style.removeProperty('max-height');
    sheet.style.removeProperty('transform');
    sheet.style.removeProperty('transition');
    setTall(big);
  };
  // Small again when it closes (the cross, Undo, Esc), so it opens small next time.
  useEffect(() => {
    const sheet = sheetOf();
    if (!sheet) return;
    const reset = () => settle(sheet, false);
    sheet.addEventListener('close', reset);
    return () => sheet.removeEventListener('close', reset);
  }, []);
  // How high the sheet is small and tall (each as high as what is in it, if that is less).
  const heights = (sheet: HTMLDialogElement) => {
    const was = sheet.hasAttribute('data-tall');
    sheet.toggleAttribute('data-tall', false);
    const small = sheet.offsetHeight;
    sheet.toggleAttribute('data-tall', true);
    const big = sheet.offsetHeight;
    sheet.toggleAttribute('data-tall', was);
    return { small, big, now: was ? big : small };
  };
  // Glides from where the finger left it to a height (0: down and closed), then is that.
  const glide = (sheet: HTMLDialogElement, to: number, small: number, big: number) => {
    const done = () => (to ? settle(sheet, to === big && big > small) : (onClose(), settle(sheet, false)));
    if (reduced()) return done();
    // The site's spatial spring (motionTiming, "Motion").
    const { duration, easing } = motionTiming('spatial');
    sheet.style.transition = `height ${duration}ms ${easing}, transform ${duration}ms ${easing}`;
    sheet.style.height = `${to || small}px`;
    sheet.style.transform = to ? 'none' : `translateY(${small}px)`;
    setTimeout(done, duration);
  };
  const toggle = () => {
    const sheet = sheetOf();
    if (!sheet) return;
    const { small, big, now } = heights(sheet);
    if (big <= small) return;
    sheet.style.maxHeight = 'none';
    sheet.style.height = `${now}px`;
    void sheet.offsetHeight;
    glide(sheet, tall ? small : big, small, big);
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    // Not the cross, and not on a computer, where the sheet is a dialog in the middle.
    if ((e.target as Element).closest('button:not([data-bottom-sheet-handle])') || matchMedia(atLeast('medium')).matches) return;
    drag.current = { id: e.pointerId, y: e.clientY, last: e.clientY, at: e.timeStamp, v: 0, from: 0, small: 0, big: 0, moved: false };
    dragged.current = false;
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const sheet = sheetOf();
    if (!d || d.id !== e.pointerId || !sheet) return;
    const dy = e.clientY - d.y;
    if (!d.moved) {
      if (Math.abs(dy) < 6) return;
      const { small, big, now } = heights(sheet);
      Object.assign(d, { moved: true, from: now, small, big });
      dragged.current = true;
      top.current?.setPointerCapture(e.pointerId);
      sheet.style.transition = 'none';
      sheet.style.maxHeight = 'none';
    }
    d.v = (e.clientY - d.last) / Math.max(1, e.timeStamp - d.at);
    d.last = e.clientY;
    d.at = e.timeStamp;
    const high = d.from - dy;
    // Taller as far as it goes (a little more, slowly, as if on a rubber band), lower by sliding down.
    const height = high > d.big ? d.big + (high - d.big) / 4 : Math.max(high, d.small);
    sheet.style.height = `${height}px`;
    sheet.style.transform = high < d.small ? `translateY(${d.small - high}px)` : 'none';
  };
  const up = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    const sheet = sheetOf();
    if (!d?.moved || d.id !== e.pointerId || !sheet) return;
    const high = d.from - (e.clientY - d.y);
    const { small, big } = d;
    const fast = Math.abs(d.v) > 0.5 && e.timeStamp - d.at < 100;
    let to: number;
    if (fast && d.v > 0) to = high > small + 1 ? small : 0;
    else if (fast) to = big > small ? big : small;
    else if (high < small) to = high < small * 0.7 ? 0 : small;
    else to = big > small && high - small > (big - small) / 2 ? big : small;
    glide(sheet, to, small, big);
  };

  return (
    <div
      ref={top}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      className="mo-keep mo-editor-sheet-handle"
    >
      <SiteBottomSheetHeader
        headline={title}
        closeLabel={t.common.close}
        handleLabel={tall ? t.common.sheetSmaller : t.common.sheetTaller}
        onHandle={() => !dragged.current && toggle()}
        onClose={onClose}
      />
    </div>
  );
}

/** A choice: what it says, and other words it is found by in a search (`words`: another name, a code);
 * `detail`: shown muted at its right (a country code). */
type ChoiceOption<T> = { value: T; label: string; group?: string; lang?: string; words?: string; detail?: string };

/** The sheet with the choices of a Choice or a ChoiceListItem, the chosen one marked; choices may be in
 * groups with a heading (the years). A choice closes it. With `search` (what is searched, for screen
 * readers), a search field over the choices finds them by what they say and their words; it is empty
 * again when the sheet opens. */
function ChoiceSheet<T extends string>({
  dialog,
  title,
  value,
  options,
  search,
  onChange,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
  title: string;
  value: T;
  options: ChoiceOption<T>[];
  search?: string;
  onChange: (v: T) => void;
}) {
  const [query, setQuery] = useState('');
  const close = () => dialog.current?.close();
  const q = query.trim().toLocaleLowerCase();
  const shown = q ? options.filter((o) => `${o.label} ${o.words ?? ''}`.toLocaleLowerCase().includes(q)) : options;
  return (
    <BottomSheet
      ref={dialog}
      aria-label={title}
      onClick={(e) => e.target === dialog.current && close()}
      onClose={() => dialog.current && void siteSheetLeft(dialog.current).then(() => setQuery(''))}
    >
      <SheetTitle title={title} onClose={close} />
      {search && <SearchBar value={query} onChange={setQuery} label={search} className="mo-keep mo-editor-sheet-search" />}
      <SheetList>
        {!shown.length && <EmptyNote item>{t.common.noMatch}</EmptyNote>}
        {shown.map((o, i) => (
          <Fragment key={o.value}>
            {o.group && o.group !== shown[i - 1]?.group && (
              <li>
                <SheetGroupTitle>{o.group}</SheetGroupTitle>
              </li>
            )}
            <Option
              lang={o.lang}
              selected={o.value === value}
              onClick={() => {
                onChange(o.value);
                close();
              }}
            >
              {o.detail ? (
                <span className="mo-editor-choice-detail">
                  <span className="mo-fill">{o.label}</span>
                  <span className="mo-keep mo-editor-choice-detail-value">{o.detail}</span>
                </span>
              ) : (
                o.label
              )}
            </Option>
          </Fragment>
        ))}
      </SheetList>
    </BottomSheet>
  );
}

/** An icon that opens a sheet with choices (ChoiceSheet). It is marked itself while it filters (selected), and greyed
 * out while it cannot be used (`disabled`: the sorting while the pages are shown as the menu). */
export function Choice<T extends string>({
  title,
  icon,
  value,
  selected,
  disabled,
  options,
  search,
  onChange,
}: {
  title: string;
  icon: Icon;
  value: T;
  selected?: boolean;
  disabled?: boolean;
  options: ChoiceOption<T>[];
  search?: string;
  onChange: (v: T) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <IconButton
        icon={icon}
        label={title}
        selected={selected}
        disabled={disabled}
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      />
      <ChoiceSheet dialog={dialog} title={title} value={value} options={options} search={search} onChange={onChange} />
    </>
  );
}

/** One filter in Filters: its heading, what is chosen and the choices (the first: all), which may be in
 * groups with a heading (the pages and the tags). */
export type FilterGroup = { title: string; value: string; options: ChoiceOption<string>[]; onChange: (v: string) => void };

/** The funnel, which opens a sheet with all the filters of a list, each a group that folds out from its
 * heading (with what is chosen in it beside it) to its choices, the chosen one marked. One group is open
 * at a time, the first when the sheet opens, and the sheet does not get lower when another opens; a lone
 * group stands open under its heading. A choice is taken at once and the sheet stays open, so another filter can be
 * chosen too; with `onClearAll` a text button at the bottom clears them all; the cross or a tap outside closes it. The funnel is marked while a filter is chosen (selected). */
export function Filters({
  title,
  selected,
  groups,
  clearAll,
  onClearAll,
}: {
  title: string;
  selected?: boolean;
  groups: FilterGroup[];
  /** The text button's name at the bottom of the sheet ("Clear all"), with `onClearAll`; it is off while nothing is filtered (`selected`). */
  clearAll?: string;
  onClearAll?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const first = groups[0]?.title ?? '';
  const [open, setOpen] = useState<string | null>(first);
  const lone = groups.length === 1;
  const close = () => dialog.current?.close();
  function toggle(group: string) {
    // As high as it has been, so it does not get lower under the finger.
    const el = dialog.current;
    if (el) el.style.minHeight = `${Math.max(el.offsetHeight, parseFloat(el.style.minHeight) || 0)}px`;
    setOpen(open === group ? null : group);
  }
  return (
    <>
      <IconButton
        icon={materialIcon('filter_alt')}
        label={title}
        selected={selected}
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          // No control has the focus to begin with (the sheet has it), as in every dialog (ask.tsx).
          dialog.current?.focus();
        }}
      />
      <BottomSheet
        ref={dialog}
        tabIndex={-1}
        aria-label={title}
        onClick={(e) => e.target === dialog.current && close()}
        onClose={(e) => {
          if (e.target !== e.currentTarget) return;
          e.currentTarget.style.minHeight = '';
          setOpen(first);
        }}
      >
        <SheetTitle title={title} onClose={close} />
        <SheetList div>
          {groups.map((g) => {
            const unfolded = lone || open === g.title;
            return (
              <section key={g.title}>
                {lone ? (
                  <SheetGroupTitle>{g.title}</SheetGroupTitle>
                ) : (
                  <ul>
                    <ListItem
                      aria-expanded={unfolded}
                      headline={g.title}
                      trailingSupporting={g.options.find((o) => o.value === g.value)?.label}
                      arrow={unfolded ? materialIcon('keyboard_arrow_up') : materialIcon('keyboard_arrow_down')}
                      onClick={() => toggle(g.title)}
                    />
                  </ul>
                )}
                {unfolded && (
                  <ul className={lone ? '' : 'mo-editor-choice-sublist'}>
                    {g.options.map((o, i) => (
                      <Fragment key={o.value}>
                        {o.group && o.group !== g.options[i - 1]?.group && (
                          <li>
                            <SheetGroupTitle>{o.group}</SheetGroupTitle>
                          </li>
                        )}
                        <Option lang={o.lang} selected={o.value === g.value} onClick={() => g.onChange(o.value)}>
                          {o.label}
                        </Option>
                      </Fragment>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </SheetList>
        {clearAll && onClearAll && (
          <div className="mo-keep">
            <SiteDivider />
            <div className="mo-row mo-row-end mo-editor-sheet-footer">
              <Button kind="text" disabled={!selected} onClick={onClearAll}>
                {clearAll}
              </Button>
            </div>
          </div>
        )}
      </BottomSheet>
    </>
  );
}

/** A phone number with its country code before it: the code, with the country's flag, opens a sheet
 * with the countries (ChoiceSheet) and a search over them; the number is typed in the field after it
 * (`children`). The chosen country is marked and scrolled to. */
export function PhoneField({ code, onCode, children }: { code: string; onCode: (code: string) => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // The country picked, of those with the code (+1 is both the USA and Canada); the first with it until one is.
  const [picked, setPicked] = useState<string>();
  const region = picked && dialCodes[picked] === code ? picked : regionOf(code);
  const options = useMemo(
    () => countries().map((c) => ({ value: c.region, label: `${flagOf(c.region)} ${c.name}`, detail: c.code, words: c.words })),
    [],
  );
  const name = region ? countryName(region) : code;
  return (
    <div className="mo-editor-phone-row">
      <div className="mo-keep">
        <ChoiceField
          aria-haspopup="dialog"
          aria-label={t.common.phoneCode.label(name, code)}
          title={name}
          onClick={() => {
            dialog.current?.showModal();
            dialog.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'center' });
          }}
        >
          {region && <span aria-hidden="true">{flagOf(region)}</span>}
          <span className="mo-editor-phone-code">{code}</span>
        </ChoiceField>
      </div>
      <div className="mo-fill">{children}</div>
      <ChoiceSheet
        dialog={dialog}
        title={t.common.phoneCode.title}
        value={region ?? ''}
        options={options}
        search={t.common.phoneCode.search}
        onChange={(r) => {
          setPicked(r);
          onCode(dialCodes[r]);
        }}
      />
    </div>
  );
}

/** A choice's field with its menu (Material 3's exposed dropdown menu) for a few choices: the field (ChoiceField) shows
 * what is chosen (`empty`, muted, while nothing is) with its arrow, which points up while the menu is open, and a tap,
 * Enter, Space or the down arrow opens the Menu (`attached`) right under it, as wide as the field, the chosen one
 * checked. Select's field and MenuRow's small box (`size`) are this one. `title`: the menu's name on a phone. */
function ChoiceMenu<T extends string>({
  title,
  value,
  options,
  empty,
  onChange,
  ...field
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'onChange' | 'title' | 'value'> &
  InField & {
    title: string;
    value: T;
    options: ChoiceOption<T>[];
    empty?: string;
    size?: 'small';
    onChange: (v: T) => void;
  }) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const chosen = options.find((o) => o.value === value);
  // The field's box (the button's parent) is what the menu sits under, so it is as wide as the whole field.
  const [keyboard, setKeyboard] = useState(false);
  const toggle = (button: HTMLElement, byKeyboard: boolean) => {
    setKeyboard(byKeyboard);
    setAnchor(anchor ? null : button.parentElement);
  };
  return (
    <>
      <ChoiceField
        {...field}
        aria-haspopup="menu"
        aria-expanded={!!anchor}
        // A click with no pointer (Enter, Space) has detail 0.
        onClick={(e: MouseEvent<HTMLElement>) => toggle(e.currentTarget, e.detail === 0)}
        onKeyDown={(e: KeyboardEvent<HTMLElement>) => {
          if (e.key !== 'ArrowDown' || anchor) return;
          e.preventDefault();
          toggle(e.currentTarget, true);
        }}
      >
        <span lang={chosen?.lang} className={`mo-fill mo-truncate ${chosen ? '' : 'mo-editor-placeholder-value'}`}>
          {chosen ? chosen.label : empty}
        </span>
      </ChoiceField>
      <Menu attached keyboard={keyboard} anchor={anchor} label={title} onClose={() => setAnchor(null)}>
        {options.map((o) => (
          <MenuItem key={o.value} selected={o.value === value} onClick={() => onChange(o.value)}>
            {o.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}

/** A field with a choice: it shows what is chosen, and opens the choices: on a computer a menu right under the field
 * (ChoiceMenu), on a phone the sheet with the choices (ChoiceSheet), not the phone's own list. `title` is the sheet's (the
 * field's name); `empty` is shown, muted, while nothing is chosen; with `search` a search field over the choices, when
 * there may be many, they are always in the sheet, as are choices in groups or with a detail. With `href`, the choices
 * are on a page of their own (a field's page, Field.page), which it links to, the arrow pointing there, and no sheet. */
export function Select<T extends string>({
  id,
  title,
  value,
  options,
  empty,
  search,
  href,
  onChange,
  ...field
}: InField & {
  id?: string;
  title: string;
  value: T;
  options: ChoiceOption<T>[];
  empty?: string;
  search?: string;
  href?: string;
  onChange: (v: T) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const wide = useAtLeast('medium');
  const chosen = options.find((o) => o.value === value);
  if (wide && !href && !search && !options.some((o) => o.group || o.detail))
    return <ChoiceMenu id={id} title={title} value={value} options={options} empty={empty} onChange={onChange} {...field} />;
  if (href)
    return (
      <ChoiceField id={id} href={href} arrow={materialIcon('keyboard_arrow_right')} {...field}>
        <span lang={chosen?.lang} className={`mo-fill mo-truncate ${chosen ? '' : 'mo-editor-placeholder-value'}`}>
          {chosen ? chosen.label : empty}
        </span>
      </ChoiceField>
    );
  return (
    <>
      <ChoiceField
        id={id}
        {...field}
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          dialog.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'center' });
        }}
      >
        <span lang={chosen?.lang} className={`mo-fill mo-truncate ${chosen ? '' : 'mo-editor-placeholder-value'}`}>
          {chosen ? chosen.label : empty}
        </span>
      </ChoiceField>
      <ChoiceSheet dialog={dialog} title={title} value={value} options={options} search={search} onChange={onChange} />
    </>
  );
}

/** A row in a Group with its name and, at the right, what is chosen (muted, `empty` while nothing is), that opens a
 * sheet to choose in (`onClick`, with `children`: the sheet): ChoiceListItem, the pages of "Default pages"
 * (PageListItem in PagePicker.tsx). `ref`: the row, for marking it (WrongField). */
export function PickListItem({
  title,
  chosen,
  lang,
  ref,
  onClick,
  children,
}: {
  title: string;
  chosen?: string;
  lang?: string;
  ref?: Ref<HTMLButtonElement>;
  onClick: () => void;
  children?: ReactNode;
}) {
  return (
    <ListItem
      ref={ref}
      onClick={onClick}
      aria-haspopup="dialog"
      headline={title}
      trailing={
        <span lang={lang} className="mo-truncate mo-editor-trailing-text">
          {chosen}
        </span>
      }
      arrow
    >
      {children}
    </ListItem>
  );
}

/** A row in a Group with its name and what is chosen (PickListItem), that opens a sheet with the choices
 * (ChoiceSheet), with a search over them when there may be many (`search`): the language. */
export function ChoiceListItem<T extends string>({
  title,
  value,
  options,
  search,
  onChange,
}: {
  title: string;
  value: T;
  options: ChoiceOption<T>[];
  search?: string;
  onChange: (v: T) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const chosen = options.find((o) => o.value === value);
  return (
    <PickListItem title={title} chosen={chosen?.label} lang={chosen?.lang} onClick={() => dialog.current?.showModal()}>
      <ChoiceSheet dialog={dialog} title={title} value={value} options={options} search={search} onChange={onChange} />
    </PickListItem>
  );
}

/** A new entry of more than one kind (a pop-up: Standard or Mailchimp): the "+" of a list's top bar,
 * which opens a sheet with the kinds, each with its icon, its name and what it is, as under "Insert";
 * a choice closes it and goes on with that kind. */
export function NewChoice<T extends string>({
  title,
  options,
  onChange,
}: {
  title: string;
  options: { value: T; label: string; hint?: string; icon?: Icon }[];
  onChange: (v: T) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  return (
    <>
      <IconButton icon={materialIcon('add')} label={title} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} />
      <BottomSheet ref={dialog} aria-label={title} onClick={(e) => e.target === dialog.current && close()}>
        <SheetTitle title={title} onClose={close} />
        <SheetList>
          {options.map((o) => (
            <ListItem
              key={o.value}
              icon={o.icon}
              headline={o.label}
              supporting={o.hint}
              onClick={() => {
                close();
                onChange(o.value);
              }}
            />
          ))}
        </SheetList>
      </BottomSheet>
    </>
  );
}

/** One action of a FAB menu: its icon, its name and what it does: a link (`href`) or a button (`onClick`). While `busy` its
 * action runs: the icon is Material 3's loading indicator and a press does nothing. A FAB is never disabled (Material 3, FAB
 * Accessibility: "Don't disable the FAB. If the action represented in the FAB is unavailable, the FAB shouldn't appear."): a screen
 * whose action is unavailable leaves the action out. */
export type FabAction = { icon: Icon; label: string; href?: string; onClick?: () => void; busy?: boolean };

// An action's icon, drawn; while its action runs, the loading indicator in the icon's place (24 dp, in the FAB's icon colour).
const iconOf = ({ icon: Item, busy }: FabAction) =>
  busy ? <SiteLoadingIndicator label="" aria-hidden className="mo-editor-fab__busy" /> : <Item />;

// What an action's element gets besides its icon and name: while busy a press does nothing, and a button says aria-busy (a link has neither).
const fabProps = ({ href, onClick, busy }: FabAction) => ({
  href,
  onClick: busy ? undefined : onClick,
  ...(href === undefined ? { 'aria-busy': busy || undefined } : {}),
});

/** The screen's main actions at the bottom right (.mo-editor-fab, editor.css): the theme's FAB menu, opened and closed as
 * on the site (setUpFabMenu), or with one action that action as a FAB (its icon, its name as its tooltip and read by screen readers; a link, or a button); nothing without any. Drawn in a portal
 * on <body>, since the screen's entrance animation (a transform) would make its <main> the containing block of a fixed FAB. */
export function FabMenu({ icon: Glyph, label, items }: { icon: Icon; label: string; items: FabAction[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const menu = items.length > 1;
  useRegisterFab(items.length > 0);
  useEffect(() => {
    const root = ref.current?.querySelector<HTMLElement>('[data-fab-menu]');
    return root ? setUpFabMenu(root) : undefined;
  }, [menu]);
  if (items.length === 0) return null;
  return createPortal(
    <div ref={ref} className="mo-editor-fab">
      {menu ? (
        <SiteFabMenu
          icon={<Glyph />}
          label={label}
          closeLabel={t.common.close}
          items={items.map((item) => ({ label: item.label, icon: iconOf(item), ...fabProps(item) }))}
        />
      ) : (
        <SiteFab icon={iconOf(items[0])} label={items[0].label} title={items[0].label} {...fabProps(items[0])} />
      )}
    </div>,
    document.body,
  );
}
