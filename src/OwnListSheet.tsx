import { useEffect, useId, useImperativeHandle, useRef, useState, type Ref, type ChangeEvent, type KeyboardEvent } from 'react';
import { BottomSheet } from './editor/components/BottomSheet';
import { SheetBody } from './editor/components/SheetBody';
import { SheetTitle } from './editor/components/SheetTitle';
import { SupportingText } from './ui';
import { atLeastNow } from './editor/components/atLeastNow';
import Button from '@theme/ui/Button';
import Switch from '@theme/ui/Switch';
import TextField from '@theme/ui/TextField';
import { usePane } from './PaneHost';
import AddFieldMenu from './AddFieldMenu';
import { kindNames } from './editor/data/lists/ownLists';
import { ask } from './ask';
import type { RepoFile } from './editor/data/save/github';
import { siteT, t } from './i18n';
import { kindAndName, savedText, setUnsaved } from './editor/data/save/deploy';
import { nameOf } from '../lib/ownList.mjs';
import { addField, confirmDrop, filesOfList, heldBy, listUses, renamed, renameField, toggleField } from '../lib/ownListEdit.mjs';
import type { OwnedList } from './schema';
import type { Env } from './editor/shell/App';
import { isActionEnter } from '../lib/enterKey.mjs';

type Definition = { version: 2; label: string; fields: { id: string; kind: string; label?: string }[]; dropped: string[] };

export default function OwnListSheet({
  collection,
  definition,
  entries,
  saved,
  files,
  env,
  open,
  onClose,
  onChange,
  onDeleting,
  ref,
}: {
  ref?: Ref<{ remove: () => void; add: (kind: string) => void }>;
  collection: OwnedList;
  definition: Definition;
  entries: { path: string; data: Record<string, unknown> }[];
  saved: boolean;
  files: RepoFile[];
  env: Env;
  open: boolean;
  onClose: () => void;
  onChange: (next: Definition, removed?: string) => void;
  onDeleting: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = collection.id;
  const [label, setLabel] = useState(definition.label);
  const [busy, setBusy] = useState(false);
  const addAt = useRef<HTMLSpanElement>(null);
  const [adding, setAdding] = useState(false);
  const [inPane, setInPane] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const headingId = useId();
  useEffect(() => {
    const sheet = dialog.current;
    if (open) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const wide = atLeastNow('medium');
      setInPane(wide);
      if (!wide && sheet && !sheet.open) sheet.showModal();
    } else {
      if (sheet?.open) sheet.close();
      setInPane(false);
    }
  }, [open]);
  const closeSheet = async () => {
    if (inPane) {
      await pane.close();
      onClose();
    } else dialog.current?.close();
  };
  useEffect(() => setLabel(definition.label), [definition.label]);

  useImperativeHandle(ref, () => ({
    remove: () => void deleteList(),
    add: (kind: string) => onChange(addField(definition, kind).definition),
  }));

  const rename = () => {
    const next = renamed(definition, label);
    if (next.label === definition.label) return setLabel(definition.label);
    onChange(next);
  };
  const dropped = definition.dropped ?? [];

  async function remove(field: string, confirm: string) {
    const f = definition.fields.find((x: { id: string }) => x.id === field);
    const name = f ? nameOf(definition, f, kindNames()) : field;
    const n = heldBy(entries, field);
    if (!(await ask(t.ownList.removeDataAsk(String(name), n), confirm))) return;
    onChange(confirmDrop(definition, field, []).definition, field);
  }

  async function deleteList() {
    const used = listUses(files, id, collection.folder);
    if (used.length) return env.notify({ text: t.ownList.used(used.length), error: true });
    const all = filesOfList(files, collection.folder);
    if (!(await ask(t.ownList.deleteAsk(definition.label, entries.length), t.common.delete, true))) return;
    onDeleting();
    setUnsaved(false);
    if (!saved) {
      void closeSheet();
      location.hash = '#lists';
      return;
    }
    setBusy(true);
    env.notify({ text: t.common.deleting });
    const change = t.app.changes.deleted(kindAndName(t.ownList.list, definition.label));
    try {
      await env.commit(
        siteT.app.commit.delete(siteT.ownList.list, id),
        all.map((f: RepoFile) => ({ path: f.path, content: null, oid: f.oid })),
        change,
      );
      env.forget(all.map((f: RepoFile) => f.path));
      void closeSheet();
      location.hash = '#lists';
      env.notify({ text: savedText(change), kind: 'saved' });
    } catch (e) {
      env.notify({ text: t.app.notDeleted((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setBusy(false);
    }
  }

  const body = (
    <>
      <TextField
        label={t.ownList.name}
        value={label}
        disabled={busy}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setLabel(e.target.value)}
        onBlur={rename}
        onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => isActionEnter(e) && (e.preventDefault(), rename())}
      />
      <div>
        <p className="mo-editor-subtitle-tight">{t.ownList.fields}</p>
        {definition.fields.map((f: { id: string; kind: string; label?: string }) => {
          const off = dropped.includes(f.id);
          const held = off ? heldBy(entries, f.id) : 0;
          return (
            <div key={f.id} className="mo-editor-own-field">
              <FieldName
                kind={t.ownList[f.kind as 'icon']}
                value={nameOf(definition, f, kindNames())}
                disabled={busy}
                onSave={(name) => {
                  const own = name.trim() === nameOf(definition, { ...f, label: undefined }, kindNames()) ? '' : name;
                  if (own !== (f.label ?? '')) onChange(renameField(definition, f.id, own));
                }}
              />
              <Switch
                label={t.ownList.shown}
                icons="both"
                checked={!off}
                disabled={busy}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  onChange(
                    e.target.checked || heldBy(entries, f.id) > 0
                      ? toggleField(definition, f.id, e.target.checked)
                      : confirmDrop(definition, f.id, []).definition,
                  )
                }
              />
              {off ? (
                <div className="mo-editor-own-field-held">
                  <SupportingText>{t.ownList.held(held)}</SupportingText>
                  {held > 0 && (
                    <Button kind="text" disabled={busy} onClick={() => void remove(f.id, t.ownList.removeData)}>
                      {t.ownList.removeData}
                    </Button>
                  )}
                </div>
              ) : (
                <Button kind="text" disabled={busy} onClick={() => void remove(f.id, t.ownList.removeField)}>
                  {t.ownList.removeField}
                </Button>
              )}
            </div>
          );
        })}
        <span ref={addAt} className="mo-editor-inline-block">
          <Button kind="text" disabled={busy} aria-haspopup="menu" aria-expanded={adding} onClick={() => setAdding(!adding)}>
            {t.ownList.addField}
          </Button>
        </span>
        <AddFieldMenu
          anchor={adding ? addAt.current : null}
          onPick={(kind) => onChange(addField(definition, kind).definition)}
          onClose={() => setAdding(false)}
        />
      </div>
      <Button kind="outlined" tone="error" disabled={busy} onClick={() => void deleteList()}>
        {t.ownList.delete}
      </Button>
    </>
  );
  const pane = usePane(
    inPane && open
      ? {
          headline: t.ownList.edit,
          headlineId: headingId,
          beforeClose: async () => {
            await closeSheet();
            return false;
          },
          opener: opener.current,
          onBack: () => void closeSheet(),
          backLabel: t.common.back,
          children: (
            <form className="mo-editor-stack-250" onSubmit={(e) => e.preventDefault()}>
              {body}
            </form>
          ),
        }
      : null,
  );

  return (
    <>
      <BottomSheet
        ref={dialog}
        aria-label={t.ownList.edit}
        onClose={(e) => e.target === e.currentTarget && onClose()}
        onClick={(e) => e.target === dialog.current && void closeSheet()}
      >
        <SheetTitle title={t.ownList.edit} onClose={() => void closeSheet()} />
        {!inPane && <SheetBody onSubmit={(e) => e.preventDefault()}>{body}</SheetBody>}
      </BottomSheet>
      {pane.portal}
    </>
  );
}

function FieldName({ kind, value, disabled, onSave }: { kind: string; value: string; disabled: boolean; onSave: (name: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <TextField
      label={`${t.ownList.fieldName} (${kind.toLowerCase()})`}
      value={text}
      disabled={disabled}
      onChange={(e: ChangeEvent<HTMLInputElement>) => setText(e.target.value)}
      onBlur={() => onSave(text)}
      onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => isActionEnter(e) && (e.preventDefault(), onSave(text))}
    />
  );
}
