import { useEffect, useRef, useState, type Ref } from 'react';
import type { Option } from '../../../fields';
import { TextFieldButton } from '@theme/ui/TextField';
import type { InField } from '../../components/InField';
import { Option as Choice } from '../../components/Option';
import { SearchRow, EmptyNote, SupportingText } from '../../../ui';
import { BottomSheet } from '../../components/BottomSheet';
import { SheetTitle } from '../../components/SheetTitle';
import { SheetList } from '../../components/SheetList';
import { PickListItem } from '../../components/PickListItem';
import { usePickTools } from '../../hooks/usePickTools';
import { t } from '../../../i18n';

export type Group = { title: string; options: Option[] };

type Sheet = {
  value: string;
  groups: Group[];
  required?: boolean;
  title?: string;
  hint?: string;
  onChange: (value: string) => void;
  onClosed?: () => void;
};

const plain = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

function usePageSheet({ value, groups, required, title, hint, onChange, onClosed }: Sheet) {
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const all = groups.flatMap((g) => g.options);
  const tools = usePickTools(all, 'pages');
  const page = all.find((o) => o.value === value) ?? all.find((o) => o.value === value.replace(/#.*/, ''));
  const shown = page ? page.label : value ? t.forms.missing(value) : required ? t.forms.pickPageEllipsis : t.forms.noPage;
  const q = plain(query.trim());
  const found = groups
    .map((g) => ({ ...g, options: tools.arrange(g.options.filter((o) => plain(o.label).includes(q) || o.value.includes(q))) }))
    .filter((g) => g.options.length);

  function show() {
    dialog.current?.showModal();
    if (matchMedia('(pointer: fine)').matches) search.current?.focus();
    dialog.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'center' });
  }

  function pick(v: string) {
    onChange(v);
    dialog.current?.close();
  }

  const sheet = (
    <BottomSheet
      ref={dialog}
      aria-label={title ?? t.forms.pickPage}
      onClose={(e) => {
        if (e.target !== e.currentTarget) return;
        setQuery('');
        onClosed?.();
      }}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
    >
      <SheetTitle title={title ?? t.forms.pickPage} onClose={() => dialog.current?.close()} />
      {hint && <SupportingText className="mo-editor-picker-hint">{hint}</SupportingText>}
      <SearchRow
        collapse={false}
        inputRef={search}
        value={query}
        onChange={setQuery}
        label={t.forms.searchPages}
        sort={tools.sort}
        filter={tools.filter}
        className="mo-editor-picker-search"
      />
      {tools.chips}
      <SheetList div>
        {!required && !q && !tools.filtered && (
          <ul>
            <Choice role="option" selected={!value} onClick={() => pick('')}>
              <span className={value ? 'mo-editor-muted' : ''}>{t.forms.noPage}</span>
            </Choice>
          </ul>
        )}
        {found.map((g) => (
          <section key={g.title} className="mo-editor-sheet-group">
            {groups.length > 1 && <h3 className="mo-type-label-large mo-editor-sheet-group-title">{g.title}</h3>}
            <ul>
              {g.options.map((o) => (
                <Choice key={o.value} role="option" selected={o.value === value} onClick={() => pick(o.value)}>
                  {o.label}
                </Choice>
              ))}
            </ul>
          </section>
        ))}
        {!found.length && <EmptyNote>{t.forms.noPages}</EmptyNote>}
      </SheetList>
    </BottomSheet>
  );

  return { page, shown, show, sheet };
}

export default function PagePicker({ id, inField, ...props }: Sheet & { id: string; inField?: InField }) {
  const { page, shown, show, sheet } = usePageSheet(props);
  return (
    <>
      <TextFieldButton
        id={id}
        trailingIcon="keyboard_arrow_right"
        label={inField?.label}
        supporting={inField?.hint}
        error={inField?.problem}
        onClick={show}
      >
        <span className={`mo-fill mo-truncate ${page ? '' : 'mo-editor-placeholder'}`}>{shown}</span>
      </TextFieldButton>
      {sheet}
    </>
  );
}

export function PageListItem({ ref, ...props }: Sheet & { title: string; ref?: Ref<HTMLButtonElement> }) {
  const { shown, show, sheet } = usePageSheet(props);
  return (
    <PickListItem ref={ref} title={props.title} chosen={shown} onClick={show}>
      {sheet}
    </PickListItem>
  );
}

export function PageSheet(props: Sheet) {
  const { show, sheet } = usePageSheet(props);
  useEffect(show, []);
  return sheet;
}
