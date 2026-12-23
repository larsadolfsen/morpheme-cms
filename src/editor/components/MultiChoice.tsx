import { keep } from './keep';
import type { Pickable } from './Pickable';
import { type ReactNode, useRef, useState } from 'react';
import { usePickTools } from '../hooks/usePickTools';
import { t } from '../../i18n';
import Chip from '@theme/ui/Chip';
import { SiteButton } from '../../themeUi';
import { BottomSheet } from './BottomSheet';
import { SheetTitle } from './SheetTitle';
import { SearchRow, EmptyNote } from '../../ui';
import { SheetList } from './SheetList';
import { Option } from './Option';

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
          <Chip kind="input" key={v} removeLabel={t.forms.removeOne(labelOf(v))} onRemove={() => toggle(v)} label={labelOf(v)} />
        ))}
        {!full && (
          <SiteButton
            kind="text"
            icon="add"
            aria-haspopup="dialog"
            onClick={() => {
              setQuery('');
              dialog.current?.showModal();
            }}
          >
            {add ?? t.forms.add}
          </SiteButton>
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
