import type { Field } from '../../../schema';
import { useState, useRef, useId, useEffect } from 'react';
import { type Item, summaryOf } from './item';
import { useWrongField, WrongField } from './wrongField';
import { snackbar } from '../../../../lib/snackbar';
import { t } from '../../../i18n';
import { clean, problemAt, newItem } from '../../data/save/check';
import { atLeastNow } from '../../components/atLeastNow';
import { closeChanged, ask } from '../../../ask';
import { movedList } from '@theme/behaviors/sortable/moveItem.mjs';
import { PathHere } from './context';
import { FieldList } from './FieldList';
import { ProblemNote, listClass } from '../../../ui';
import { usePane } from '../../../PaneHost';
import Button from '@theme/ui/Button';
import { subListClass } from '../../components/subListClass';
import { ListItem } from '@theme/ui/List';
import Tooltip from '@theme/ui/Tooltip';
import IconButton from '@theme/ui/IconButton';
import { MoveButtons } from '../../components/MoveButtons';
import { BottomSheet } from '../../components/BottomSheet';
import { SheetTitle } from '../../components/SheetTitle';
import { SheetBody } from '../../components/SheetBody';
import { SheetActions } from '../../components/SheetActions';

const capitalFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function MenuList({
  field,
  value,
  onChange,
  depth = 0,
  add = false,
}: {
  field: Field;
  value: unknown[];
  onChange: (v: unknown) => void;
  depth?: number;
  add?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [editing, setEditing] = useState<{ i: number; value: Item; was: string; fresh: boolean } | null>(null);
  const [problem, setProblem] = useState('');
  const wrongField = useWrongField((text) => {
    snackbar({ text, error: true });
    setProblem(text);
  });
  const sheetRef = useRef<HTMLDialogElement>(null);
  const [inPane, setInPane] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const headingId = useId();
  const list = useRef<HTMLUListElement>(null);
  const length = useRef(value.length);
  const sub = (field.fields ?? []).find((f) => f.type === 'list');
  const own = (field.fields ?? []).filter((f) => f.type !== 'list');
  const nameOf = (item: unknown) => summaryOf(field, item);
  const singular = field.singular ?? t.forms.item;

  const edit = (i: number, fresh = false) => {
    setProblem('');
    wrongField.stop(null);
    const item = { ...((value[i] ?? {}) as Item) };
    setEditing({ i, value: item, was: JSON.stringify(clean(own, item)), fresh });
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const wide = atLeastNow('medium');
    setInPane(wide);
    if (!wide) requestAnimationFrame(() => sheetRef.current?.showModal());
  };
  const close = async () => {
    if (inPane) {
      await pane.close();
      setEditing(null);
      setInPane(false);
    } else {
      setEditing(null);
      sheetRef.current?.close();
    }
  };
  const save = () => {
    if (!editing) return;
    if (wrongField.stop(problemAt(own, editing.value))) return;
    onChange(value.map((x, j) => (j === editing.i ? { ...(x as Item), ...editing.value } : x)));
    close();
  };
  const cancel = () => {
    if (editing?.fresh) onChange(value.filter((_, j) => j !== editing.i));
    close();
  };
  const leave = async () => {
    if (!editing || JSON.stringify(clean(own, editing.value)) === editing.was) return cancel();
    const choice = await closeChanged();
    if (choice === 'keep') save();
    else if (choice === 'discard') cancel();
  };
  const remove = async () => {
    if (!editing) return;
    const children = sub ? (((value[editing.i] as Item)?.[sub.name] ?? []) as unknown[]).length : 0;
    const question = children ? t.forms.removeWithChildren(singular, children) : t.forms.removeQuestion(singular);
    if (!(await ask(question, t.common.remove))) return;
    onChange(value.filter((_, j) => j !== editing.i));
    if (open === editing.i) setOpen(null);
    close();
  };
  const move = (i: number, to: number) => {
    onChange(movedList(value, i, to));
    if (open === i) setOpen(to);
    else if (open === to) setOpen(i);
  };
  useEffect(() => {
    if (value.length === length.current + 1) {
      edit(value.length - 1, true);
      requestAnimationFrame(() => list.current?.lastElementChild?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    }
    length.current = value.length;
  }, [value.length]);

  const itemFields = editing && (
    <>
      <PathHere.Provider value="">
        <WrongField.Provider value={wrongField.field}>
          <FieldList fields={own} value={editing.value} onChange={(v) => setEditing({ ...editing, value: v as Item })} />
        </WrongField.Provider>
      </PathHere.Provider>
      {problem && <ProblemNote>{problem}</ProblemNote>}
    </>
  );
  const pane = usePane(
    inPane && editing
      ? {
          headline: nameOf(editing.value) || capitalFirst(singular),
          headlineId: headingId,
          beforeClose: async () => {
            await leave();
            return false;
          },
          opener: opener.current,
          onBack: () => void leave(),
          backLabel: t.common.back,
          actions: (
            <>
              <Button onClick={save}>{editing.fresh ? t.forms.add : t.common.save}</Button>
              <Button kind="outlined" onClick={() => void leave()}>
                {t.common.cancel}
              </Button>
              {!editing.fresh && (
                <Button kind="text" icon="delete" onClick={remove}>
                  {t.common.remove}
                </Button>
              )}
            </>
          ),
          children: <div className="mo-editor-field-item-fields">{itemFields}</div>,
        }
      : null,
  );
  return (
    <div>
      <ul ref={list} className={depth ? subListClass : listClass}>
        {value.map((item, i) => {
          const children = sub ? (((item as Item)?.[sub.name] ?? []) as unknown[]) : [];
          return (
            <ListItem
              key={i}
              onClick={() => edit(i)}
              headline={nameOf(item) || t.forms.empty}
              truncate
              actions={
                <span className="mo-keep mo-editor-field-item-actions">
                  <Tooltip text={t.forms.editOne(nameOf(item))}>
                    <IconButton icon="edit" label={t.forms.editOne(nameOf(item))} onClick={() => edit(i)} />
                  </Tooltip>
                  <MoveButtons index={i} length={value.length} onMove={(to) => move(i, to)} name={nameOf(item) || t.forms.empty} />
                  {sub && (
                    <Tooltip text={open === i ? t.forms.hideChildrenOf(nameOf(item)) : t.forms.showChildrenOf(nameOf(item))}>
                      <IconButton
                        icon="keyboard_arrow_down"
                        label={open === i ? t.forms.hideChildrenOf(nameOf(item)) : t.forms.showChildrenOf(nameOf(item))}
                        aria-expanded={open === i}
                        className={`mo-editor-field-item-toggle ${open === i ? 'mo-editor-field-item-toggle-open' : ''}`}
                        onClick={() => setOpen(open === i ? null : i)}
                      />
                    </Tooltip>
                  )}
                </span>
              }
            >
              {sub && open === i && (
                <div className="mo-editor-field-item-menu">
                  <MenuList
                    field={sub}
                    value={children}
                    onChange={(v) => onChange(value.map((x, j) => (j === i ? { ...(x as Item), [sub.name]: v } : x)))}
                    depth={depth + 1}
                  />
                  <AddItem
                    field={sub}
                    sub
                    onClick={() =>
                      onChange(value.map((x, j) => (j === i ? { ...(x as Item), [sub.name]: [...children, newItem(sub)] } : x)))
                    }
                  />
                </div>
              )}
            </ListItem>
          );
        })}
      </ul>
      {add && <AddItem field={field} onClick={() => onChange([...value, newItem(field)])} />}
      <BottomSheet
        ref={sheetRef}
        aria-label={editing ? nameOf(editing.value) || capitalFirst(singular) : undefined}
        onCancel={(e) => {
          if (e.target !== e.currentTarget) return;
          e.preventDefault();
          void leave();
        }}
        onClick={(e) => e.target === sheetRef.current && void leave()}
      >
        {editing && !inPane && (
          <>
            <SheetTitle title={nameOf(editing.value) || capitalFirst(singular)} onClose={() => void leave()} />
            <SheetBody>{itemFields}</SheetBody>
            <SheetActions
              onCancel={() => void leave()}
              onDone={save}
              done={editing.fresh ? t.forms.add : t.common.save}
              start={
                !editing.fresh && (
                  <Button kind="text" icon="delete" onClick={remove}>
                    {t.common.remove}
                  </Button>
                )
              }
            />
          </>
        )}
      </BottomSheet>
      {pane.portal}
    </div>
  );
}

function AddItem({ field, sub = false, onClick }: { field: Field; sub?: boolean; onClick: () => void }) {
  return (
    <Button
      kind="text"

      icon="add"
      className={sub ? 'mo-editor-field-add-nested' : 'mo-editor-field-add-text'}
      onClick={onClick}
    >
      {t.forms.addOne(field.singular ?? t.forms.item)}
    </Button>
  );
}
