import { type ReactNode, useState, useRef, useEffect, isValidElement, Fragment } from 'react';
import SkeletonLoader from '@theme/ui/SkeletonLoader';
import { SiteCard, SiteTooltip, SiteIconButton, SiteButton, siteListClasses, SiteLoadingIndicator, SiteDivider } from './themeUi';
import { Announce, LoadAnnounce } from './editor/hooks/useAnnounce';
import { CloseButton } from './editor/components/CloseButton';
import { SearchBar } from './editor/components/SearchBar';
import { useAtLeast } from './editor/hooks/useAtLeast';
import { t } from './i18n';
import { safeImageSrc } from '../lib/safe-url.mjs';
import { ListItem } from '@theme/ui/List';
import { Icon as MaterialIcon, type IconComponent as Icon } from './icon';
import { kept } from './editor/components/keep';
import type { ChoiceOption } from './editor/components/ChoiceOption';
import { ChoiceSheet } from './editor/components/ChoiceSheet';
import { BottomSheet } from './editor/components/BottomSheet';
import { SheetTitle } from './editor/components/SheetTitle';
import { SheetList } from './editor/components/SheetList';
import { Option } from './editor/components/Option';
import { scoreOf } from '../lib/score.mjs';

export function Label({ htmlFor, children, hint }: { htmlFor?: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <>
      {htmlFor ? (
        <label htmlFor={htmlFor} className="mo-typescale-label-large mo-editor-field-label mo-editor-field-label-block">
          {children}
        </label>
      ) : (
        <p className="mo-typescale-label-large mo-editor-field-label">{children}</p>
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
    <span id={id} className={`${medium ? 'mo-typescale-body-medium' : 'mo-typescale-body-small'} mo-editor-supporting-text ${className}`}>
      {children}
    </span>
  );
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
      <p className="mo-typescale-title-small mo-editor-notice-title">{title}</p>
      <div className="mo-typescale-body-medium mo-editor-notice-text">{children}</div>
      {action}
      {onClose && <CloseButton onClick={onClose} />}
    </SiteCard>
  );
}

type SearchRowProps = Omit<Parameters<typeof SearchBar>[0], 'className' | 'leading'> & {
  sort?: ReactNode;
  filter?: ReactNode;
  date?: ReactNode;
  seo?: ReactNode;
  view?: ReactNode;
  collapse?: boolean;
};

export function SearchRow(props: SearchRowProps | { loading: true }) {
  const compact = !useAtLeast('medium');
  const [open, setOpen] = useState(false);
  const field = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (open) field.current?.focus();
  }, [open]);
  if ('loading' in props) {
    const size = 'var(--mo-comp-icon-button-small-container-height)';
    return (
      <div className="mo-editor-search-row">
        {compact ? (
          <SkeletonLoader shape="circle" width={size} height={size} />
        ) : (
          <SkeletonLoader shape="rectangle" height="var(--mo-comp-search-bar-container-height)" />
        )}
      </div>
    );
  }
  const { sort, filter, date, seo, view, collapse = true, ...search } = props;
  const icon = collapse && compact && !open && !search.value;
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
      <div className="mo-editor-search-row">
        <SiteTooltip text={search.label}>
          <SiteIconButton
            icon="search"
            label={search.label}
            aria-haspopup="true"
            aria-expanded={false}
            data-keeps-block=""
            onClick={() => setOpen(true)}
          />
        </SiteTooltip>
        {tools([filter, sort, ...beside])}
      </div>
    );
  return (
    <div className="mo-editor-search-row">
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

export function ImagePick({ id, src, onPick, onRemove }: { id?: string; src?: string; onPick: () => void; onRemove?: () => void }) {
  return (
    <div className="mo-row mo-editor-image-pick">
      {safeImageSrc(src) && <img src={safeImageSrc(src)} alt="" className="mo-keep mo-editor-image-pick-thumb" />}
      <SiteButton id={id} kind="outlined" onClick={onPick}>
        {src ? t.forms.changeImage : t.forms.pickImage}
      </SiteButton>
      {src && onRemove && (
        <SiteButton kind="text" onClick={onRemove}>
          {t.common.remove}
        </SiteButton>
      )}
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

export const segmentedListClass = siteListClasses('segmented');

export const listClass = segmentedListClass;

export function LoadingIndicator({ children }: { children: ReactNode }) {
  return (
    <span className="mo-editor-loading">
      <SiteLoadingIndicator label="" aria-hidden />
      {children}
    </span>
  );
}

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
    <div className="mo-typescale-body-medium mo-editor-problem-note">
      {alert && <Announce text={nodeText(children)} urgent />}
      {children}
    </div>
  );
}

export function Group({
  title,
  text,
  plain,
  groups,
  children,
}: {
  title?: ReactNode;
  text?: boolean;
  plain?: boolean;
  groups?: boolean;
  children: ReactNode;
}) {
  if (groups)
    return (
      <section className="mo-stack">
        <h2 className="mo-typescale-title-large mo-editor-inset">{title}</h2>
        {children}
      </section>
    );
  return (
    <section className="mo-editor-section">
      {title && <h2 className="mo-typescale-label-large mo-editor-group-title">{title}</h2>}
      {plain ? (
        children
      ) : text ? (
        <div className="mo-stack mo-editor-inset">{children}</div>
      ) : (
        <ul className={segmentedListClass}>{children}</ul>
      )}
    </section>
  );
}

export { scoreOf };

export function useKept<T>(key: string | null, first: T): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(() => (key && kept.has(key) ? (kept.get(key) as T) : first));
  function set(next: T) {
    if (key) kept.set(key, next);
    setValue(next);
  }
  return [value, set];
}

export function Choice<T extends string>({
  title,
  icon: Glyph,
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
      <SiteTooltip text={title}>
        <SiteIconButton
          icon={<Glyph />}
          label={title}
          selected={selected}
          disabled={disabled}
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        />
      </SiteTooltip>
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
      <SiteTooltip text={title}>
        <SiteIconButton
          icon={<MaterialIcon name="filter_alt" />}
          label={title}
          selected={selected}
          aria-haspopup="dialog"
          onClick={() => {
            dialog.current?.showModal();
            dialog.current?.focus();
          }}
        />
      </SiteTooltip>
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
                  <h3 className="mo-typescale-label-large mo-editor-sheet-group-title">{g.title}</h3>
                ) : (
                  <ul>
                    <ListItem
                      aria-expanded={unfolded}
                      headline={g.title}
                      trailingSupporting={g.options.find((o) => o.value === g.value)?.label}
                      trailingIcon={unfolded ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}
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
                            <h3 className="mo-typescale-label-large mo-editor-sheet-group-title">{o.group}</h3>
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
              <SiteButton kind="text" disabled={!selected} onClick={onClearAll}>
                {clearAll}
              </SiteButton>
            </div>
          </div>
        )}
      </BottomSheet>
    </>
  );
}
