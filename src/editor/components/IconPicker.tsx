import { type ReactElement, useState, useRef, useId, useMemo, useEffect, type ChangeEvent } from 'react';
import { ICON_CATEGORIES, inIconCategory, filterIconNames, iconLabel } from '../../../lib/materialIcon.mjs';
import { SlotButton } from './SlotButton';
import { t } from '../../i18n';
import { Icon as MaterialIcon } from '../../icon';
import { SiteTextField, SiteIconButton, SiteButton } from '../../themeUi';
import ChipSet from '@theme/ui/ChipSet';
import Chip from '@theme/ui/Chip';
import { Announce } from '../hooks/useAnnounce';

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
            <SiteTextField
              type="search"
              label={t.forms.searchIcons}
              value={query}
              autoComplete="off"
              onFocus={onSearch}
              onChange={(e: ChangeEvent<HTMLInputElement>) => {
                onSearch();
                setQuery(e.target.value);
              }}
            />
          )}
          {onSearch && (
            <div className="mo-editor-icon-picker-search">
              <ChipSet label={t.forms.iconCategory} layout="scroll">
                {[
                  ['', t.forms.iconCategories.suggested] as const,
                  ...(Object.keys(ICON_CATEGORIES) as (keyof typeof ICON_CATEGORIES)[]).map((c) => [c, t.forms.iconCategories[c]] as const),
                ].map(([c, name]) => (
                  <Chip
                    kind="filter"
                    key={c || 'suggested'}
                    selected={category === c}
                    onClick={() => {
                      onSearch();
                      setCategory(c);
                    }}
                    label={name}
                  />
                ))}
              </ChipSet>
            </div>
          )}
          <div role="group" aria-label={label} data-icon-color={iconColor} className="mo-editor-icon-picker-grid">
            {hits.slice(0, shown).map((o) => (
              <SiteIconButton
                key={o.value || 'none'}
                icon={o.value ? icon(o.value, 24) : <MaterialIcon name="close" size={20} className="mo-editor-muted-text" />}
                label={o.label}
                title={o.label}
                kind="outlined"
                shape="square"
                selected={o.value !== '' && o.value === value}
                onClick={() => {
                  onChange(o.value);
                  if (!startOpen) setOpen(false);
                }}
              />
            ))}
          </div>
          {hits.length > shown && (
            <div ref={more} className="mo-editor-icon-picker-more">
              <SiteButton kind="text" onClick={() => setShown((n) => n + PAGE)}>
                {t.forms.showMoreIcons}
              </SiteButton>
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
