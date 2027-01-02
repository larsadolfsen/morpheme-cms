import type { Field } from '../../../schema';
import { useState, useRef, useContext, useEffect } from 'react';
import { PathHere, Fields, joined } from './context';
import { WrongField } from './wrongField';
import { movedList } from '@theme/behaviors/sortable/moveItem.mjs';
import { ask } from '../../../ask';
import { t } from '../../../i18n';
import { newItem } from '../../data/save/check';
import { summaryOf } from '../../../inlineRows.mjs';
import type { Item } from './item';
import { Label } from '../../../ui';
import { hintOf } from './hintOf';
import { SiteList, SiteListItem } from '../../../themeUi';
import { MoveButtons } from '../../components/MoveButtons';
import Tooltip from '@theme/ui/Tooltip';
import IconButton from '@theme/ui/IconButton';
import { FieldInput } from './FieldInput';
import { FieldList } from './FieldList';
import Button from '@theme/ui/Button';

export function ListInput({
  field,
  value,
  onChange,
  add: canAdd = true,
}: {
  field: Field;
  value: unknown[];
  onChange: (v: unknown) => void;
  add?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const length = useRef(value.length);
  const path = useContext(PathHere);
  const wrong = useContext(WrongField);
  useEffect(() => {
    if (!wrong?.path.startsWith(`${path}.`)) return;
    const i = Number(wrong.path.slice(path.length + 1).split('.')[0]);
    if (Number.isInteger(i)) setOpen(i);
  }, [wrong?.at]);
  useEffect(() => {
    if (value.length === length.current + 1) {
      setOpen(value.length - 1);
      requestAnimationFrame(() => list.current?.lastElementChild?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    }
    length.current = value.length;
  }, [value.length]);
  const move = (i: number, to: number) => {
    onChange(movedList(value, i, to));
    if (open === i) setOpen(to);
  };
  const remove = async (i: number) => {
    if (!(await ask(t.forms.removeQuestion(field.singular ?? t.forms.theItem), t.common.remove))) return;
    onChange(value.filter((_, j) => j !== i));
    setOpen(null);
  };
  const add = () => onChange([...value, newItem(field)]);
  const context = useContext(Fields);
  const named = field.field?.type === 'relation' ? context?.relations[field.field.to!] : undefined;
  const title = (item: unknown, i: number) =>
    field.field
      ? (named?.find((o) => o.value === item)?.label ?? String(item ?? '')).slice(0, 80)
      : summaryOf(field, item) || t.forms.numbered(field.singular ?? t.forms.itemTitle, i + 1);
  return (
    <div>
      <Label hint={hintOf(field)}>{field.label}</Label>
      <SiteList ref={list} kind="segmented" expand>
        {value.map((item, i) => {
          const name = title(item, i) || t.forms.empty;
          return (
            <SiteListItem
              key={i}
              expand
              expandOpen={open === i}
              expandToggle={{ label: name, onToggle: () => setOpen(open === i ? null : i), row: true }}
              headline={name}
              truncate
              actions={
                <>
                  <MoveButtons index={i} length={value.length} onMove={(to) => move(i, to)} name={name} />
                  <Tooltip text={t.common.removeItem(name)}>
                    <IconButton icon="delete" label={t.common.removeItem(name)} onClick={() => remove(i)} />
                  </Tooltip>
                </>
              }
            >
              {open === i && (
                <div className="mo-editor-rhythm-200">
                  <PathHere.Provider value={joined(path, i)}>
                    {field.field ? (
                      <FieldInput field={field.field} value={item} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} />
                    ) : (
                      <FieldList
                        fields={field.fields!}
                        value={(item ?? {}) as Item}
                        onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))}
                      />
                    )}
                  </PathHere.Provider>
                </div>
              )}
            </SiteListItem>
          );
        })}
      </SiteList>
      {canAdd && !(field.maxItems !== undefined && value.length >= field.maxItems) && (
        <Button kind="text" icon="add" className="mo-editor-field-add" onClick={add}>
          {t.forms.addOne(field.singular ?? t.forms.item)}
        </Button>
      )}
    </div>
  );
}
