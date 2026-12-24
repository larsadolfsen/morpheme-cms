import { type RefObject, useState, Fragment } from 'react';
import type { ChoiceOption } from './ChoiceOption';
import { BottomSheet } from './BottomSheet';
import { siteSheetLeft } from '../../themeUi';
import { SheetTitle } from './SheetTitle';
import { SearchBar } from './SearchBar';
import { SheetList } from './SheetList';
import { EmptyNote } from '../../ui';
import { t } from '../../i18n';
import { Option } from './Option';

export function ChoiceSheet<T extends string>({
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
                <h3 className="mo-typescale-label-large mo-editor-sheet-group-title">{o.group}</h3>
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
