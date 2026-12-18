import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Svg, type IconRef } from '@morphemecms/cms/src/icon';
import { useOnSite } from '@morphemecms/cms/src/standard/view';
import IconButton from '@theme/ui/IconButton';
import List, { ListItem } from '@theme/ui/List';
import Chip from '@theme/ui/Chip';
import ChipSet from '@theme/ui/ChipSet';
import { atLeast } from '@morphemecms/cms/lib/breakpoints.mjs';
import trackInputModality from '@theme/behaviors/focus-ring/inputModality';

export type SearchResult = { href: string; headline: ReactNode; supporting?: ReactNode; icon?: string };

export const searchKinds = ['contained', 'divided'] as const;
export type SearchKind = (typeof searchKinds)[number];

export const searchClass = 'mo-search';

export const searchClasses = (kind: SearchKind = 'contained') => (kind === 'divided' ? `${searchClass} mo-is-divided` : searchClass);

export default function Search({
  label,
  backLabel,
  clearLabel,
  emptyText,
  results,
  leadingIcon = 'search',
  trailing,
  open,
  query,
  kind,
  opener = 'bar',
  source,
  className,
  ...rest
}: {
  label: string;
  backLabel: string;
  clearLabel: string;
  emptyText: string;
  results: SearchResult[];
  leadingIcon?: string;
  trailing?: ReactNode;
  kind?: SearchKind;
  opener?: 'bar' | 'icon';
  source?: string;
  open?: boolean;
  query?: string;
  className?: string;
} & Record<string, unknown>) {
  const id = useId();
  const view = `${id}-view`;
  const list = `${id}-results`;
  const onSite = useOnSite();
  const listbox = (results.length > 0 || !!source) && onSite;
  return (
    <div className={[searchClasses(kind), className].filter(Boolean).join(' ')} data-search="" data-search-source={source} {...rest}>
      {!open && opener === 'icon' && (
        <IconButton
          icon={leadingIcon}
          label={label}
          aria-haspopup="dialog"
          aria-expanded="false"
          aria-controls={view}
          data-search-open=""
        />
      )}
      {!open && opener === 'bar' && (
        <div className="mo-search-bar">
          <button
            type="button"
            className="mo-search-bar__field"
            aria-haspopup="dialog"
            aria-expanded="false"
            aria-controls={view}
            data-search-open=""
          >
            <span className="mo-search-bar__leading">
              <Svg name={leadingIcon} size={24} />
            </span>
            <span className="mo-search-bar__placeholder">{label}</span>
          </button>
          {trailing && <span className="mo-search-bar__trailing">{trailing}</span>}
        </div>
      )}
      <dialog id={view} className="mo-search-view" aria-label={label} open={open} data-search-view="">
        <div className="mo-search-view__header">
          <IconButton icon="arrow_back" label={backLabel} data-search-close="" />
          <input
            type="search"
            className="mo-search-view__input"
            role="combobox"
            aria-label={label}
            aria-expanded="true"
            aria-controls={list}
            aria-autocomplete="list"
            autoComplete="off"
            enterKeyHint="search"
            placeholder={label}
            defaultValue={query}
            data-search-input=""
          />
          <IconButton icon="close" label={clearLabel} className="mo-search-view__clear" data-search-clear="" />
        </div>
        <div className="mo-search-view__body" hidden={!!source} data-search-body="">
          <List id={list} role={listbox ? 'listbox' : undefined} aria-label={label} className="mo-search-view__results">
            {results.map((r, i) => (
              <ListItem
                key={i}
                href={r.href}
                leading={r.icon ? <Svg name={r.icon} size={24} /> : undefined}
                headline={r.headline}
                supporting={r.supporting}
                presentation={listbox}
                role={listbox ? 'option' : undefined}
                id={`${list}-${i}`}
                aria-selected={listbox ? 'false' : undefined}
                data-search-option=""
              />
            ))}
          </List>
          {source && (
            <template data-search-template="">
              <ListItem
                href="/"
                headline={<span data-search-name="" />}
                supporting={<span data-search-description="" />}
                presentation
                role="option"
                aria-selected="false"
                data-search-option=""
              />
            </template>
          )}
          <p className="mo-search-view__empty" hidden data-search-empty="">
            {emptyText}
          </p>
        </div>
      </dialog>
    </div>
  );
}

export function SearchBarButton({ label, className, ...rest }: { label: string; className?: string } & Record<string, unknown>) {
  return (
    <div className={['mo-search-bar', className].filter(Boolean).join(' ')}>
      <button type="button" className="mo-search-bar__field" aria-haspopup="dialog" {...rest}>
        <span className="mo-search-bar__leading">
          <Svg name="search" size={24} />
        </span>
        <span className="mo-search-bar__placeholder">{label}</span>
      </button>
    </div>
  );
}

export function SearchGroupLabel({ id, children, className }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <div id={id} className={['mo-search-view__group-label', className].filter(Boolean).join(' ')}>
      {children}
    </div>
  );
}

export function SearchBar({
  label,
  leadingIcon = 'search',
  leading,
  trailing,
  className,
  ...rest
}: { label: string; leadingIcon?: string; leading?: ReactNode; trailing?: ReactNode; className?: string } & Record<string, unknown>) {
  useEffect(trackInputModality, []);
  return (
    <div className={['mo-search-bar', className].filter(Boolean).join(' ')}>
      {leading && <span className="mo-search-bar__leading">{leading}</span>}
      <label className="mo-search-bar__field">
        {!leading && (
          <span className="mo-search-bar__leading">
            <Svg name={leadingIcon} size={24} />
          </span>
        )}
        <input type="search" className="mo-search-bar__input" aria-label={label} placeholder={label} {...rest} />
      </label>
      {trailing && <span className="mo-search-bar__trailing">{trailing}</span>}
    </div>
  );
}

export type SearchViewItem = {
  id: string;
  headline: ReactNode;
  supporting?: ReactNode;
  icon?: IconRef;
  thumb?: string;
  onRemove?: () => void;
  removeLabel?: string;
  shortcut?: string;
  keyShortcuts?: string;
  disabled?: boolean;
  pressed?: boolean;
};

export type SearchViewFilter = { id: string; label: string; icon?: IconRef; disabled?: boolean };

export type SearchViewGroup = { id: string; label?: string; items: SearchViewItem[] };

function useWide() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const media = matchMedia(atLeast('medium'));
    const set = () => setWide(media.matches);
    set();
    media.addEventListener('change', set);
    return () => media.removeEventListener('change', set);
  }, []);
  return wide;
}

export function SearchView({
  open,
  onClose,
  label,
  backLabel,
  clearLabel,
  emptyText,
  liveText,
  query,
  onQueryChange,
  groups,
  activeId,
  onActiveChange,
  onActivate,
  dock,
  filters,
  filtersLabel,
  filter,
  onFilterChange,
  kind,
  className,
  ...rest
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  backLabel: string;
  clearLabel: string;
  emptyText: string;
  liveText?: string;
  query: string;
  onQueryChange: (query: string) => void;
  groups: SearchViewGroup[];
  activeId?: string;
  onActiveChange: (id: string) => void;
  onActivate: (id: string) => void;
  dock?: { top: number; left: number; width: number };
  filters?: SearchViewFilter[];
  filtersLabel?: string;
  filter?: string | null;
  onFilterChange?: (id: string | null) => void;
  kind?: SearchKind;
  className?: string;
} & Record<string, unknown>) {
  const id = useId();
  const list = `${id}-results`;
  const dialog = useRef<HTMLDialogElement & HTMLDivElement>(null);
  const returnTo = useRef<Element | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const wide = useWide();
  const shown = groups.filter((g) => g.items.length > 0);
  const flat = shown.flatMap((g) => g.items);
  const at = activeId === undefined ? -1 : flat.findIndex((i) => i.id === activeId);
  const optionId = (index: number) => `${list}-${index}`;
  useEffect(trackInputModality, []);

  useEffect(() => {
    const view = dialog.current;
    if (!view) return;
    if (wide) {
      if (open) {
        returnTo.current = document.activeElement;
        input.current?.focus();
      } else if (returnTo.current) {
        const back = returnTo.current as HTMLElement;
        returnTo.current = null;
        if (back.isConnected) back.focus({ preventScroll: true });
      }
      return;
    }
    if (open && !view.open) {
      view.showModal();
      input.current?.focus();
    } else if (!open && view.open) view.close();
  }, [open, wide]);
  useEffect(() => {
    if (!open || !wide) return;
    const press = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (
        !target ||
        (target !== dialog.current && dialog.current?.contains(target)) ||
        target.closest('[aria-haspopup="dialog"][data-keeps-block]')
      )
        return;
      onClose();
    };
    document.addEventListener('pointerdown', press, true);
    return () => document.removeEventListener('pointerdown', press, true);
  }, [open, wide, onClose]);
  useEffect(() => {
    if (!open || wide) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => void (root.style.overflow = before);
  }, [open, wide]);
  useEffect(() => {
    if (open && at >= 0) document.getElementById(optionId(at))?.scrollIntoView({ block: 'nearest' });
  });

  const move = (to: number) => flat[to] && onActiveChange(flat[to].id);
  const style =
    wide && dock
      ? ({
          '--mo-comp-search-view-top': `${dock.top}px`,
          '--mo-comp-search-view-left': `${dock.left}px`,
          '--mo-comp-search-view-width': `${dock.width}px`,
        } as CSSProperties)
      : undefined;
  let index = -1;
  const Panel = (wide ? 'div' : 'dialog') as 'div';
  return (
    <div className={[searchClasses(kind), className].filter(Boolean).join(' ')} data-search-controlled="" {...rest}>
      <Panel
        ref={dialog}
        className={['mo-search-view', wide && 'mo-search-view__docked'].filter(Boolean).join(' ')}
        style={style}
        aria-label={label}
        data-search-view-open={open ? '' : undefined}
        {...(wide
          ? { role: 'search', hidden: !open }
          : {
              onClose: () => open && onClose(),
              onClick: (e: { target: unknown; currentTarget: unknown }) => e.target === e.currentTarget && onClose(),
            })}
      >
        <div className="mo-search-view__header">
          <IconButton icon="arrow_back" label={backLabel} onClick={onClose} />
          <input
            ref={input}
            type="search"
            className="mo-search-view__input"
            role="combobox"
            aria-label={label}
            aria-expanded="true"
            aria-controls={list}
            aria-autocomplete="list"
            aria-activedescendant={at >= 0 ? optionId(at) : undefined}
            autoComplete="off"
            enterKeyHint="search"
            placeholder={label}
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && !e.nativeEvent.isComposing) {
                e.preventDefault();
                onClose();
                return;
              }
              if (e.nativeEvent.isComposing || !flat.length) return;
              if (e.key === 'ArrowDown') move((at + 1) % flat.length);
              else if (e.key === 'ArrowUp') move(at <= 0 ? flat.length - 1 : at - 1);
              else if (e.key === 'Home') move(0);
              else if (e.key === 'End') move(flat.length - 1);
              else if (e.key === 'Delete' && at >= 0 && flat[at].onRemove && !query) flat[at].onRemove!();
              else if (e.key === 'Enter' && (at >= 0 || query.trim())) {
                const option = flat[at >= 0 ? at : 0];
                if (!option.disabled) onActivate(option.id);
              } else return;
              e.preventDefault();
            }}
          />
          <IconButton
            icon="close"
            label={clearLabel}
            className="mo-search-view__clear"
            onClick={() => {
              onQueryChange('');
              input.current?.focus();
            }}
          />
        </div>
        <div className="mo-search-view__body">
          {filters && filters.length > 0 && (
            <ChipSet layout="scroll" label={filtersLabel ?? ''} className="mo-search-view__filters">
              {filters.map((f) => (
                <Chip
                  key={f.id}
                  kind="filter"
                  label={f.label}
                  icon={f.icon}
                  selected={filter === f.id}
                  disabled={f.disabled}
                  onMouseDown={(e: { preventDefault: () => void }) => e.preventDefault()}
                  onClick={() => onFilterChange?.(filter === f.id ? null : f.id)}
                />
              ))}
            </ChipSet>
          )}
          <div
            id={list}
            role={flat.length ? 'listbox' : undefined}
            aria-label={flat.length ? label : undefined}
            className="mo-search-view__results"
            hidden={!flat.length}
            onMouseDown={(e) => e.preventDefault()}
          >
            {shown.map((group) => (
              <div
                key={group.id}
                role="group"
                className="mo-search-view__group"
                aria-labelledby={group.label ? `${list}-group-${group.id}` : undefined}
              >
                {group.label && <SearchGroupLabel id={`${list}-group-${group.id}`}>{group.label}</SearchGroupLabel>}
                <List role="none" kind="segmented">
                  {group.items.map((item) => {
                    index += 1;
                    return (
                      <ListItem
                        key={item.id}
                        id={optionId(index)}
                        role="option"
                        presentation
                        aria-selected={index === at}
                        aria-disabled={item.disabled ? true : undefined}
                        aria-checked={item.pressed === undefined ? undefined : item.pressed}
                        aria-keyshortcuts={item.keyShortcuts ?? (item.onRemove ? 'Delete' : undefined)}
                        leadingIcon={item.thumb ? undefined : item.icon}
                        leadingImage={item.thumb ? { src: item.thumb } : undefined}
                        headline={item.headline}
                        supporting={item.supporting}
                        trailingSupporting={item.shortcut}
                        trailingIcon={item.pressed ? 'check' : undefined}
                        disabled={item.disabled}
                        onClick={() => onActivate(item.id)}
                        actions={
                          item.onRemove && (
                            <IconButton
                              icon="close"
                              label={item.removeLabel ?? ''}
                              tabIndex={-1}
                              aria-hidden="true"
                              onClick={() => {
                                item.onRemove!();
                                input.current?.focus();
                              }}
                            />
                          )
                        }
                      />
                    );
                  })}
                </List>
              </div>
            ))}
          </div>
          <p className="mo-search-view__empty" hidden={flat.length > 0}>
            {emptyText}
          </p>
        </div>
        <p className="mo-search-view__live" role="status" aria-live="polite">
          {liveText}
        </p>
      </Panel>
    </div>
  );
}
