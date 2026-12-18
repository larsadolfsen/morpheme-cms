import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useCallback,
  useRef,
  useState,
  useSyncExternalStore,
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
import type { TopAppBarProgress } from '@theme/ui/TopAppBar';
import { locale, t } from './i18n';
import { Announce, LoadAnnounce } from './useAnnounce';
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
import { useFocus } from './focus';

export type { ButtonKind };
export type ButtonSize = 'small';

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & {
  kind?: ButtonKind;
  size?: ButtonSize;
  tone?: 'error';
  icon?: Icon;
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

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'> & {
  icon: Icon | string;
  label: string;
  shortcut?: string;
  kind?: IconButtonKind;
  selected?: boolean;
  badge?: number | boolean;
  busy?: boolean;
  type?: 'button' | 'submit';
};

export function IconButton({ icon: Glyph, label, shortcut, ...rest }: IconButtonProps) {
  const tooltip = useTooltip(shortcut ? `${label}  ${shortcut}` : label, rest);
  return (
    <>
      <SiteIconButton icon={typeof Glyph === 'string' ? Glyph : <Glyph />} label={label} {...rest} {...tooltip.on} />
      {tooltip.tip}
    </>
  );
}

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
  shortcutKey?: string;
  text?: { width: number };
  count?: number;
  selected?: boolean;
  menu?: boolean;
  popup?: boolean;
  disabled?: boolean;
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

const toolbarTextSize = { minHeight: '2.5rem', justifyContent: 'center', paddingInline: '0', whiteSpace: 'nowrap' } as CSSProperties;
const toolbarMenuSize = { width: '3rem', minHeight: '2.5rem', justifyContent: 'center', paddingInline: '0', gap: '0' } as CSSProperties;

type TooltipHandlers = Pick<
  DOMAttributes<HTMLElement>,
  'onPointerEnter' | 'onPointerLeave' | 'onPointerDown' | 'onFocus' | 'onBlur' | 'onKeyDown'
>;

function placeTip(tip: HTMLElement, anchor: Element) {
  const at = anchor.getBoundingClientRect();
  const gap = 4;
  const below = at.bottom + gap + tip.offsetHeight <= innerHeight - 8;
  tip.style.top = `${below ? at.bottom + gap : at.top - gap - tip.offsetHeight}px`;
  tip.style.left = `${Math.max(8, Math.min(at.left + at.width / 2 - tip.offsetWidth / 2, innerWidth - tip.offsetWidth - 8))}px`;
}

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
      if (anchoredByCss) setAnchorNames(anchor as HTMLElement, [...anchorNames(anchor as HTMLElement), '--editor-tooltip']);
      else placeTip(el, anchor);
      shownAt.current = anchor as HTMLElement;
    } catch {}
  };
  const hide = () => {
    clearTimeout(timer.current);
    const el = tip.current;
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

export type InField = { label?: string; hint?: ReactNode; problem?: string; limit?: number };

const error = (problem: string | undefined, invalid: unknown) => problem || (invalid ? true : undefined);

export type Invalid = { invalid?: string };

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

const hour12 = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hour12 ?? false;

export function DateTimeField({
  id,
  value,
  onChange,
  ...field
}: InField & { id: string; value: string; onChange: (value: string) => void }) {
  const [day = '', time = ''] = value.split('T');
  const join = (d: string, h: string) => (d ? `${d}T${h || '00:00'}` : '');
  return (
    <div className="mo-editor-date-time-field">
      <div className="mo-editor-date-time-field-row">
        <DatePicker id={id} {...field} value={day} onChange={(d) => onChange(join(d, time))} />
        <TimePicker id={`${id}-time`} value={time.slice(0, 5)} onChange={(h) => onChange(join(day, h))} />
      </div>
    </div>
  );
}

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

function colorOf(typed: string): string {
  const hex = typed.trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{6}$/.test(hex)) return `#${hex}`;
  if (/^[0-9a-f]{3}$/.test(hex)) return `#${[...hex].map((c) => c + c).join('')}`;
  return '';
}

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
const swatchEdge = 'mo-editor-swatch-edge';
const percent = (n: number) => `${Math.round(n * 100)} %`;

function ColorText({ id, value, label, onChange }: { id: string; value: string; label?: string; onChange: (value: string) => void }) {
  const [typed, setTyped] = useState(value);
  const [wrong, setWrong] = useState(false);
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

const ring = 'mo-editor-drag-field';
const thumb = 'mo-editor-drag-thumb';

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
  onLock?: (value: string) => void;
  onClose: () => void;
}) {
  const s = t.common.colorSheet;
  const [hsv, setHsv] = useState(() => hsvOf(value));
  const color = hexOf(hsv);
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

export function ColorField({
  id,
  value,
  label,
  swatches,
  onChange,
}: {
  id: string;
  value: string;
  label: string;
  swatches?: string[];
  onChange: (value: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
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

export function SupportingText({
  id,
  children,
  className = '',
  medium,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  medium?: boolean;
}) {
  return (
    <span id={id} className={`${medium ? 'mo-type-body-medium' : 'mo-type-body-small'} mo-editor-supporting-text ${className}`}>
      {children}
    </span>
  );
}

export function CloseButton({ onClick }: { onClick: () => void }) {
  return <IconButton icon={materialIcon('close')} label={t.common.close} onClick={onClick} className="mo-editor-close-button" />;
}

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

export function SearchBar({
  value,
  onChange,
  label,
  className = '',
  inputRef,
  leading,
  trailing,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  className?: string;
  inputRef?: Ref<HTMLInputElement>;
  leading?: ReactNode;
  trailing?: ReactNode;
}) {
  const own = useRef<HTMLInputElement | null>(null);
  const clear = value ? (
    <SiteIconButton
      icon="close"
      label={t.common.clearSearch}
      onMouseDown={(e: MouseEvent) => e.preventDefault()}
      onClick={() => {
        onChange('');
        own.current?.focus();
      }}
    />
  ) : undefined;
  const tools = [clear, trailing].filter(Boolean);
  return (
    <SiteSearchBar
      label={label}
      leading={leading}
      trailing={tools.length ? tools : undefined}
      placeholder={t.common.search}
      className={`mo-editor-search-field ${className}`}
      ref={(node: HTMLInputElement | null) => {
        own.current = node;
        if (typeof inputRef === 'function') inputRef(node);
        else if (inputRef) inputRef.current = node;
      }}
      value={value}
      onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
    />
  );
}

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
      data-keeps-block=""
      onMouseDown={(e: MouseEvent) => e.preventDefault()}
      onClick={(e: MouseEvent<HTMLButtonElement>) => onOpen(e.currentTarget)}
    />
  );
}

export function SearchRow({
  sort,
  filter,
  date,
  seo,
  view,
  collapse = true,
  className = '',
  ...search
}: Omit<Parameters<typeof SearchBar>[0], 'className' | 'leading'> & {
  sort?: ReactNode;
  filter?: ReactNode;
  date?: ReactNode;
  seo?: ReactNode;
  view?: ReactNode;
  collapse?: boolean;
  className?: string;
}) {
  const compact = !useAtLeast('medium');
  const [open, setOpen] = useState(false);
  const field = useRef<HTMLInputElement | null>(null);
  const icon = collapse && compact && !open && !search.value;
  useEffect(() => {
    if (open) field.current?.focus();
  }, [open]);
  const inBar = [filter, sort].filter(Boolean);
  const beside = [date, seo, view];
  const tools = (list: ReactNode[]) =>
    list.map(
      (tool, i) =>
        tool && (
          <span key={i} className="mo-keep">
            {tool}
          </span>
        ),
    );
  if (icon)
    return (
      <div className={`mo-editor-search-row ${className}`}>
        <IconButton
          icon="search"
          label={search.label}
          aria-haspopup="true"
          aria-expanded={false}
          data-keeps-block=""
          onClick={() => setOpen(true)}
        />
        {tools([filter, sort, ...beside])}
      </div>
    );
  return (
    <div className={`mo-editor-search-row ${className}`}>
      <SearchBar
        {...search}
        inputRef={(node) => {
          field.current = node;
          if (typeof search.inputRef === 'function') search.inputRef(node);
          else if (search.inputRef) search.inputRef.current = node;
        }}
        leading={
          collapse && compact ? (
            <SiteIconButton
              icon="arrow_back"
              label={t.common.closeSearch}
              onClick={() => {
                search.onChange('');
                setOpen(false);
              }}
            />
          ) : undefined
        }
        className="mo-editor-search-fill"
        trailing={inBar.length ? inBar.map((tool, i) => <span key={i}>{tool}</span>) : undefined}
      />
      {[date, seo, view].map(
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

export function Slider(props: {
  label: string;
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
  hideLabel?: boolean;
  hint?: ReactNode;
  checked: boolean;
  indeterminate?: boolean;
  className?: string;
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

export function ShownValue({ id, icon, muted, children }: { id?: string; icon?: Icon; muted?: boolean; children: ReactNode }) {
  return (
    <p id={id} className={`mo-row mo-editor-choice-row ${muted ? 'mo-editor-muted-text' : ''}`}>
      {icon && <LeadingIcon icon={icon} />}
      <span className="mo-fill">{children}</span>
    </p>
  );
}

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
  pressed?: boolean;
  expanded?: boolean;
  controls?: string;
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
  all?: string[];
  onSearch?: () => void;
  icon: (value: string, size: number) => ReactElement;
  startOpen?: boolean;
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

export function FoldList({ ref, children }: { ref?: Ref<HTMLUListElement>; children: ReactNode }) {
  return (
    <ul ref={ref} className={segmentedListClass}>
      {children}
    </ul>
  );
}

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

export type PageState = 'published' | 'draft' | 'scheduled';
const PAGE_STATES: PageState[] = ['published', 'draft', 'scheduled'];

export type Pickable = { value: string; label: string; state?: PageState; inMenu?: boolean; date?: string };

type PickSort = 'newest' | 'oldest' | 'az' | 'za';
type InMenu = '' | 'in' | 'out';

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

export function ArrowLink({ className = '', children, ...rest }: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { href: string }) {
  return (
    <a className={`mo-link ${className}`.trim()} {...rest}>
      {children}
    </a>
  );
}

export function Switch({
  selected,
  label,
  disabled,
  onChange,
}: {
  selected: boolean;
  label: string;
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

export function InputChip({ children, onRemove, removeLabel }: { children: ReactNode; onRemove: () => void; removeLabel: string }) {
  return <SiteChip kind="input" label={children} removeLabel={removeLabel} onRemove={onRemove} />;
}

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
  const typing = draft.trim() !== '' && value.at(-1) === draft.trim();
  const chips = typing ? value.slice(0, -1) : value;
  const known = (word: string, among: string[]) => among.some((w) => w.toLowerCase() === word.toLowerCase());
  const type = (typed: string) => {
    const parts = typed.split(',');
    const rest = parts.pop()!;
    const words = [...chips];
    for (const w of parts.map((p) => p.trim()).filter(Boolean)) if (!known(w, words) && !(one && words.length)) words.push(w);
    const last = rest.trim() && !(one && words.length) ? [rest.trim()] : [];
    setDraft(last.length ? rest : '');
    onChange([...words, ...last]);
  };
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

export function ChipSet({ label, scroll = false, children }: { label: string; scroll?: boolean; children: ReactNode }) {
  return (
    <SiteChipSet layout={scroll ? 'scroll' : 'wrap'} label={label}>
      {children}
    </SiteChipSet>
  );
}

export function FilterChip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return <SiteChip kind="filter" label={children} selected={selected} onClick={onClick} />;
}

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
  iconColor?: string;
  children: ReactElement<{ size?: number; className?: string }>;
}) {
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

export function ConnectedButtons<T extends string>({
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; icon?: Icon }[];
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

export function ChoiceGroup<T extends string>({
  label,
  value,
  options,
  disabled,
  dots,
  labelHidden,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; icon?: Icon; swatch?: string; sample?: ReactNode; disabled?: boolean }[];
  disabled?: boolean;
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

export const subListClass = siteListClass;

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
  const made =
    isValidElement(item.leading) && item.leading.type === LeadingIcon
      ? (item.leading.props as { icon?: Icon; selected?: boolean; children?: ReactNode })
      : null;
  if (made) {
    icon = made.icon ?? (made.children as ReactElement<{ size?: number }> | undefined);
    iconSelected = made.selected;
    item.leading = undefined;
  }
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

const anchoredByCss = typeof CSS !== 'undefined' && CSS.supports('position-area', 'block-end') && CSS.supports('anchor-name', '--a');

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
  label: string;
  popup?: 'start' | 'end';
  attached?: boolean;
  keyboard?: boolean;
  onBack?: () => void;
  onClose: () => void;
  children: ReactNode;
}) {
  const menu = useRef<HTMLUListElement>(null);
  const back = useRef(onBack);
  back.current = onBack;
  const sheet = useRef<HTMLDialogElement>(null);
  const wide = useAtLeast('medium') || !!popup;
  const [drawn, setDrawn] = useState(false);
  if (anchor && wide && !drawn) setDrawn(true);
  const last = useRef({ label, children });
  if (anchor) last.current = { label, children };
  const current = useRef(anchor);
  current.current = anchor;
  const shown = anchor ? { label, children } : last.current;
  const byKey = useRef(false);
  useLayoutEffect(() => {
    if (anchor) byKey.current = keyboard ?? lastByKey;
  }, [anchor]); // eslint-disable-line react-hooks/exhaustive-deps
  const anchorName = `--editor-menu-${useId().replace(/[^\w-]/g, '')}`;
  useEffect(() => {
    if (wide) return;
    const el = sheet.current;
    if (anchor && !el?.open) {
      el?.showModal();
      if (byKey.current) el?.querySelector<HTMLElement>('[role^="menuitem"]:not(:disabled)')?.focus();
      else el?.focus();
    }
    if (!anchor && el?.open) el.close();
  }, [anchor, wide]);
  useLayoutEffect(() => {
    if (!anchor || !wide) return;
    const el = menu.current;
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
      if (e.type === 'pointerdown' && (menu.current?.contains(e.target as Node) || anchor.contains(e.target as Node))) return;
      if (e.type === 'keydown' && back.current) {
        e.preventDefault();
        e.stopPropagation();
        return back.current();
      }
      if (e.type === 'keydown' && (attached || menu.current?.contains(document.activeElement))) {
        e.preventDefault();
        e.stopPropagation();
        openerOf(anchor)?.focus();
      }
      onClose();
    };
    const place = () => {
      if (!anchor.isConnected || !anchor.getClientRects().length) return onClose();
      if (!menu.current) return;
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
        const box = anchor.getBoundingClientRect();
        const { offsetWidth } = menu.current;
        if (offsetWidth > box.width) menu.current.style.left = `${Math.max(8, box.right - offsetWidth)}px`;
      }
    };
    place();
    const items = [...(menu.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not(:disabled)') ?? [])];
    const first = items.find((i) => i.getAttribute('aria-checked') === 'true') ?? items[0];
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
  useLayoutEffect(() => {
    if (!anchor || !wide) return;
    const el = menu.current;
    return () => {
      try {
        el?.hidePopover();
      } catch {}
      if (el) {
        el.inert = true;
        el.removeAttribute('role');
        el.removeAttribute('aria-label');
        el.setAttribute('aria-hidden', 'true');
      }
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
        if (!(e.target as Element).closest('[role^="menuitem"]') || (e.target as Element).closest('[data-menu-stays]')) return;
        if (anchor && (attached || e.currentTarget.contains(document.activeElement))) openerOf(anchor)?.focus();
        onClose();
      }}
      onKeyDown={(e: KeyboardEvent<HTMLElement>) => {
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

let lastByKey = false;
let tracking = false;
function trackInput() {
  if (tracking || typeof document === 'undefined') return;
  tracking = true;
  document.addEventListener('keydown', (e) => (lastByKey = ['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)), true);
  document.addEventListener('pointerdown', () => (lastByKey = false), true);
}

trackInput();

const openerOf = (anchor: HTMLElement) => anchor.closest<HTMLElement>('button') ?? anchor.querySelector<HTMLElement>('button');

export const MenuDivider = SiteMenuDivider;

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
  selected?: boolean;
  disabled?: boolean;
  opens?: boolean;
  back?: boolean;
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

export function SheetList({ div, children }: { div?: boolean; children: ReactNode }) {
  const className = 'mo-editor-sheet-list';
  return div ? <div className={className}>{children}</div> : <ul className={className}>{children}</ul>;
}

export function SheetGroupTitle({ children }: { children: ReactNode }) {
  return <h3 className="mo-editor-sheet-group-title">{children}</h3>;
}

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
  done: string;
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
      <div className="mo-grid mo-editor-colors-preview-pair">
        <p className="mo-editor-colors-preview-secondary">{p.secondary}</p>
        <p className="mo-editor-colors-preview-tertiary">{p.tertiary}</p>
      </div>
      <span className="mo-button mo-is-filled">{p.button}</span>
    </div>
  );
}

export function ColorSwatches({ colors, label }: { colors: string[]; label: string }) {
  return (
    <span role="img" aria-label={label} className="mo-keep mo-editor-color-dots">
      {colors.map((color, i) => (
        <span key={i} className="mo-editor-color-dot" style={{ background: color }} />
      ))}
    </span>
  );
}

export type ColorTile = {
  color: string;
  name: string;
  disabled?: boolean;
  locked?: boolean;
  onChange?: (color: string, lock: boolean) => void;
  onLock?: (locked: boolean) => void;
};

export function ColorTiles({ colors, label }: { colors: ColorTile[]; label: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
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
  onMoveStart?: (dot: number) => void;
  onMoveEnd?: () => void;
}) {
  const free = !!onMoveDot;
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

export function IconSwatches({ icons, label }: { icons: string[]; label: string }) {
  return (
    <span role="img" aria-label={label} className="mo-keep mo-editor-icon-dots">
      {icons.map((file, i) => (
        <SvgFile key={i} file={file} />
      ))}
    </span>
  );
}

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

export const standardListClass = siteListClasses('standard');

export const segmentedListClass = siteListClasses('segmented');

export const listClass = segmentedListClass;

export const plainListClass = standardListClass;

export function GroupTitle({ children }: { children: ReactNode }) {
  return <h2 className="mo-type-title-small mo-editor-group-title">{children}</h2>;
}

export const startRipples = siteRipples;

export function LoadingIndicator({ children }: { children: ReactNode }) {
  return (
    <span className="mo-editor-loading">
      <SiteLoadingIndicator label="" aria-hidden />
      {children}
    </span>
  );
}

export const SkeletonLoader = SiteSkeletonLoader;
export const SkeletonRegion = SiteSkeletonRegion;

const nodeText = (node: ReactNode): string =>
  typeof node === 'string' || typeof node === 'number'
    ? String(node)
    : Array.isArray(node)
      ? node.map(nodeText).join(' ')
      : isValidElement(node)
        ? nodeText((node.props as { children?: ReactNode }).children)
        : '';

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

export function ProblemNote({ alert, children }: { alert?: boolean; children: ReactNode }) {
  return (
    <div className="mo-type-body-medium mo-editor-problem-note">
      {alert && <Announce text={nodeText(children)} urgent />}
      {children}
    </div>
  );
}

export function FormHeading({ first, children }: { first?: boolean; children: ReactNode }) {
  return <h2 className={`mo-type-title-large mo-editor-form-heading ${first ? 'mo-editor-form-heading-first' : ''}`}>{children}</h2>;
}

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

export function Group({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="mo-editor-section">
      {title && <GroupTitle>{title}</GroupTitle>}
      <ul className={segmentedListClass}>{children}</ul>
    </section>
  );
}

export type Check = { ok: boolean; text: string; fix?: string };

const statusTones = {
  good: { ring: 'mo-editor-score-good', mark: 'mo-editor-check-good-mark', icon: 'check_circle' },
  average: { ring: 'mo-editor-score-average', mark: 'mo-editor-check-average-mark', icon: 'warning' },
  bad: { ring: 'mo-editor-score-bad', mark: 'mo-editor-check-bad-mark', icon: 'error' },
};

export { scoreOf };
const toneOf = (score: number) => statusTones[score >= 90 ? 'good' : score >= 50 ? 'average' : 'bad'];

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

export function useAtLeast(name: Exclude<Breakpoint, 'compact'>) {
  return useMedia(atLeast(name));
}

export const atLeastNow = (name: Exclude<Breakpoint, 'compact'>) => matchMedia(atLeast(name)).matches;

export function useMenuLayout() {
  const medium = useAtLeast('medium');
  const expanded = useAtLeast('expanded');
  return menuLayout(expanded ? 'expanded' : medium ? 'medium' : 'compact');
}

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

const kept = new Map<string, unknown>();

export function keep(key: string, value: unknown) {
  kept.set(key, value);
}

export function useKept<T>(key: string | null, first: T): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => (key && kept.has(key) ? (kept.get(key) as T) : first));
  function set(next: T) {
    if (key) kept.set(key, next);
    setValue(next);
  }
  return [value, set];
}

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
  onBack?: () => void;
  backLabel?: string;
  children: ReactNode;
}) {
  const id = useId();
  const closing = useRef(onClose);
  closing.current = onClose;
  const [drawn, setDrawn] = useState(open);
  if (open && !drawn) setDrawn(true);
  const last = useRef({ title, onBack, backLabel, children });
  if (open) last.current = { title, onBack, backLabel, children };
  const shown = open ? { title, onBack, backLabel, children } : last.current;
  const sheetOf = () => document.getElementById(id)?.closest<HTMLElement>('[data-side-sheet-container]');
  useEffect(() => {
    if (!open) return;
    const heading = document.getElementById(id);
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (heading) {
      heading.tabIndex = -1;
      heading.style.outline = 'none';
      heading.focus({ preventScroll: true });
    }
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

export type NavigationItem = { id: string; label: string; badge?: number | boolean };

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

export function SectionPane({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SiteSideSheet headline={title} className="mo-editor-section-pane-sheet">
      {children}
    </SiteSideSheet>
  );
}

export type DrawerHeader = ReactNode | ((close: ReactNode) => ReactNode);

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
  const focus = useFocus();
  const shown = variant ?? layout.expanded;
  const railShown = rail !== undefined && variant === undefined && layout.rail && !(shown === 'standard' && open);
  if (focus) return null;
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

function MainRail({ label, onOpen, footer, children }: { label: string; onOpen: () => void; footer?: ReactNode; children: ReactNode }) {
  return (
    <aside className="mo-editor-main-rail-frame mo-editor-main-rail-frame">
      <SiteNavigationRail
        label={label}
        menuLabel={t.library.openMenu}
        menuIcon="left_panel_open"
        expanded={false}
        onExpandedChange={onOpen}
        fabSlot={fabSlotRef}
        className="mo-editor-main-rail mo-editor-main-rail"
      >
        {children}
        {footer && <div className="mo-editor-main-footer">{footer}</div>}
      </SiteNavigationRail>
    </aside>
  );
}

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
        <div data-fab-slot="" ref={fabSlotRef} />
        <MainDrawerBody label={label} footer={footer}>
          {children}
        </MainDrawerBody>
      </SiteNavigationDrawer>
    </aside>
  );
}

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

export function MainRailItem({ href, icon: Glyph, label, selected }: { href: string; icon: Icon; label: string; selected?: boolean }) {
  return <SiteNavigationRailItem href={href} icon={<Glyph weight={selected ? 'fill' : 'regular'} />} label={label} selected={selected} />;
}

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

export const MainDrawerSection = SiteNavigationDrawerSection;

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

export function MainDrawerSubitem({ href, label, selected }: { href: string; label: string; selected?: boolean }) {
  return (
    <SiteNavigationDrawerSubitem href={href} active={selected} aria-current={selected ? 'page' : undefined}>
      {label}
    </SiteNavigationDrawerSubitem>
  );
}

export function MainDrawerLevel({
  shown = true,
  focus,
  from,
  children,
}: {
  shown?: boolean;
  focus?: 'list' | 'top';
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

export type TabChoice<T extends string> = {
  label: string;
  value: T;
  kind?: 'primary' | 'secondary';
  options: { value: T; label: string; icon?: Icon }[];
  onChange: (v: T) => void;
};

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
  pane?: ReactNode;
}) {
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

export function LeadingIcon({ icon: Glyph, selected = false, children }: { icon?: Icon; selected?: boolean; children?: ReactNode }) {
  return (
    <SiteListItemLeadingIcon icon={Glyph && <Glyph />} selected={selected}>
      {children}
    </SiteListItemLeadingIcon>
  );
}

export function LeadingImage(_: { src: string; alt?: string }) {
  return null;
}

export type TokenKind = 'shape' | 'elevation' | 'font' | 'color';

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

export function TopAppBar({ children, progress }: { children: ReactNode; progress?: TopAppBarProgress }) {
  const [stuck, setStuck] = useState(false);
  useScrollClearance('top', '.mo-editor-app-bar-inset');
  useEffect(() => {
    const check = () => setStuck(scrollY > 0);
    check();
    addEventListener('scroll', check, { passive: true });
    return () => removeEventListener('scroll', check);
  }, []);
  return (
    <SiteAppBar className="mo-editor-app-bar-inset" data-stuck={stuck || undefined} progress={progress}>
      {children}
    </SiteAppBar>
  );
}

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

export function Dialog({ ref, className, children, ...rest }: DialogHTMLAttributes<HTMLDialogElement> & { ref?: Ref<HTMLDialogElement> }) {
  const own = useCallback(
    (el: HTMLDialogElement | null) => {
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
      let watch: MutationObserver | undefined;
      if (el) {
        const focusFirst = () => {
          if (!el.open) return;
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

export function BottomSheet({
  ref,
  full,
  panel,
  className,
  children,
  ...rest
}: DialogHTMLAttributes<HTMLDialogElement> & { ref?: Ref<HTMLDialogElement>; full?: boolean; panel?: boolean }) {
  const sheet = full ? siteBottomSheetFullClass : siteBottomSheetFitClass;
  const own = useCallback(
    (el: HTMLDialogElement | null) => {
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
      const stop = el ? siteFollowKeyboard(el) : undefined;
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

export function ActionSheet({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  useScrollClearance('bottom', '.mo-editor-action-sheet');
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

export function PageFrame({ html, width, title, part }: { html: string; width: number; title: string; part?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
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
    if (doc) doc.documentElement.inert = true;
    const el = part && doc?.querySelector(part);
    if (!doc || !el) return;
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

export function SheetTitle({ title, onClose }: { title: string; onClose: () => void }) {
  const top = useRef<HTMLDivElement>(null);
  const [tall, setTall] = useState(false);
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
  const dragged = useRef(false);
  const sheetOf = () => top.current?.closest('dialog') ?? null;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const settle = (sheet: HTMLDialogElement, big: boolean) => {
    sheet.toggleAttribute('data-tall', big);
    sheet.style.removeProperty('height');
    sheet.style.removeProperty('max-height');
    sheet.style.removeProperty('transform');
    sheet.style.removeProperty('transition');
    setTall(big);
  };
  useEffect(() => {
    const sheet = sheetOf();
    if (!sheet) return;
    const reset = () => settle(sheet, false);
    sheet.addEventListener('close', reset);
    return () => sheet.removeEventListener('close', reset);
  }, []);
  const heights = (sheet: HTMLDialogElement) => {
    const was = sheet.hasAttribute('data-tall');
    sheet.toggleAttribute('data-tall', false);
    const small = sheet.offsetHeight;
    sheet.toggleAttribute('data-tall', true);
    const big = sheet.offsetHeight;
    sheet.toggleAttribute('data-tall', was);
    return { small, big, now: was ? big : small };
  };
  const glide = (sheet: HTMLDialogElement, to: number, small: number, big: number) => {
    const done = () => (to ? settle(sheet, to === big && big > small) : (onClose(), settle(sheet, false)));
    if (reduced()) return done();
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

type ChoiceOption<T> = { value: T; label: string; group?: string; lang?: string; words?: string; detail?: string };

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

export type FilterGroup = { title: string; value: string; options: ChoiceOption<string>[]; onChange: (v: string) => void };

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
  clearAll?: string;
  onClearAll?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const first = groups[0]?.title ?? '';
  const [open, setOpen] = useState<string | null>(first);
  const lone = groups.length === 1;
  const close = () => dialog.current?.close();
  function toggle(group: string) {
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

export function PhoneField({ code, onCode, children }: { code: string; onCode: (code: string) => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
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

export type FabAction = { icon: Icon; label: string; href?: string; onClick?: () => void; busy?: boolean };

const iconOf = ({ icon: Item, busy }: FabAction) =>
  busy ? <SiteLoadingIndicator label="" aria-hidden className="mo-editor-fab__busy" /> : <Item />;

const fabProps = ({ href, onClick, busy }: FabAction) => ({
  href,
  onClick: busy ? undefined : onClick,
  ...(href === undefined ? { 'aria-busy': busy || undefined } : {}),
});

let fabSlot: HTMLDivElement | null = null;
const fabSlotWatchers = new Set<() => void>();
const watchFabSlot = (watcher: () => void) => {
  fabSlotWatchers.add(watcher);
  return () => void fabSlotWatchers.delete(watcher);
};

const setFabSlot = (slot: HTMLDivElement | null) => {
  fabSlot = slot;
  fabSlotWatchers.forEach((watcher) => watcher());
};

export function fabSlotRef(slot: HTMLDivElement | null) {
  setFabSlot(slot);
  return () => {
    if (fabSlot === slot) setFabSlot(null);
  };
}

export function FabMenu({ icon: Glyph, label, items }: { icon: Icon; label: string; items: FabAction[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const slot = useSyncExternalStore(watchFabSlot, () => fabSlot);
  const inSlot = useAtLeast('expanded') && slot !== null;
  const menu = items.length > 1;
  useEffect(() => {
    const root = ref.current?.querySelector<HTMLElement>('[data-fab-menu]');
    return root ? setUpFabMenu(root) : undefined;
  }, [menu, inSlot]);
  if (items.length === 0) return null;
  return createPortal(
    <div ref={ref} className="mo-editor-fab" data-fab={inSlot ? undefined : ''}>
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
    inSlot ? slot : document.body,
  );
}
