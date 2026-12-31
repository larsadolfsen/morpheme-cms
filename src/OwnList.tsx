import { useMemo, useRef, useState, type MouseEvent } from 'react';
import { Icon, type IconComponent as PhosphorIcon } from './icon';
import { config } from '@site/editor';
import { List } from './editor/screens/lists/List';
import Screen from './editor/shell/Screen';
import { SaveBar, useFormPages, useUnsavedGuard } from './editor/shell/FormFrame';
import OwnListSheet from './OwnListSheet';
import AddFieldMenu from './AddFieldMenu';
import { Menu, MenuItem } from '@theme/ui/Menu';
import { LoadingIndicator, SupportingText } from './ui';
import IconButton from '@theme/ui/IconButton';
import Tooltip from '@theme/ui/Tooltip';
import Button from '@theme/ui/Button';
import { ConflictError, type RepoFile } from './editor/data/save/github';
import { siteT, t } from './i18n';
import { kindAndName, lower, savedText } from './editor/data/save/deploy';
import { ownListOf } from './editor/data/lists/ownLists';
import { DEFINITION_VERSION, parseDefinition } from '../lib/ownList.mjs';
import { definitionText, entriesIn } from '../lib/ownListEdit.mjs';
import { definitionPath, discardListDraft, editListDraft, listDraftOf, pendingOf, useListDrafts } from './editor/data/lists/listDraft';
import type { Env } from './editor/shell/App';

const named = (name: string) =>
  (({ size, className }: { size?: number | string; className?: string }) => (
    <Icon name={name} size={Number(size) || 24} className={className} />
  )) as unknown as PhosphorIcon;
const DotsThreeVertical = named('more_vert');
const PencilSimple = named('edit');
const Trash = named('delete');

type Definition = { version: 2; label: string; fields: { id: string; kind: string; label?: string }[]; dropped: string[] };

export default function OwnList({ id, files, saved, env }: { id: string; files: RepoFile[]; saved: RepoFile[]; env: Env }) {
  const folder = `${config.folders.data}/${id}`;
  const draft = listDraftOf(id);
  const state = useListDrafts().find((d) => d.id === id)?.state;
  const committed = saved.find((f) => f.path === definitionPath(id));
  const parsed = parseDefinition(files.find((f) => f.path === definitionPath(id))?.text ?? '').definition as Definition | undefined;
  const definition: Definition = parsed ?? { version: DEFINITION_VERSION, label: id, fields: [], dropped: [] };
  const collection = useMemo(() => ownListOf(id, definition), [JSON.stringify(definition)]);
  const pending = !!draft;
  const [saving, setSaving] = useState(false);
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const addButton = useRef<HTMLSpanElement>(null);
  const sheet = useRef<{ remove: () => void; add: (kind: string) => void }>(null);
  const without = draft?.without ?? [];

  const change = (next: Definition, removed?: string) =>
    editListDraft(id, definitionText(next), removed && !without.includes(removed) ? [...without, removed] : without);

  async function save(): Promise<boolean> {
    const changes = pendingOf(id, saved);
    if (!changes.length) return (discardListDraft(id), true);
    const label = lower(definition.label);
    const what = committed ? t.app.changes.edited(label) : t.app.changes.created(kindAndName(t.ownList.list, definition.label));
    setSaving(true);
    env.notify({ text: t.common.saving });
    try {
      const oids = await env.commit(
        committed ? siteT.forms.commit.edit(label) : siteT.forms.commit.create(siteT.ownList.new, label),
        changes,
        what,
      );
      for (const c of changes) env.onSaved({ path: c.path, oid: oids[c.path], text: c.content });
      discardListDraft(id);
      env.notify({ text: savedText(what), kind: 'saved' });
      return true;
    } catch (e) {
      env.notify({ text: e instanceof ConflictError ? e.message : t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
      return false;
    } finally {
      setSaving(false);
    }
  }
  useUnsavedGuard(pending, save, () => discardListDraft(id));
  useFormPages([`list/${id}`, `new/${id}`, ...entriesIn(saved, folder).map((e: { path: string }) => e.path)]);

  const entries = entriesIn(saved, folder).map((e: { path: string; data: Record<string, unknown> }) => ({
    ...e,
    data: Object.fromEntries(Object.entries(e.data).filter(([k]) => !without.includes(k))),
  }));
  const status = saving ? (
    t.app.busy.saving
  ) : pending ? (
    state === 'saved' ? (
      t.forms.versions.autosave.saved
    ) : state === 'notSaved' ? (
      t.forms.versions.autosave.notSaved
    ) : (
      <LoadingIndicator>{t.forms.versions.autosave.saving}</LoadingIndicator>
    )
  ) : undefined;

  const menuButton = (
    <Tooltip text={t.ownList.menu}>
      <IconButton
        icon={<DotsThreeVertical />}
        label={t.ownList.menu}
        aria-haspopup="menu"
        aria-expanded={!!menu}
        onClick={(e: MouseEvent<HTMLButtonElement>) => setMenu(menu ? null : e.currentTarget)}
      />
    </Tooltip>
  );
  const after = (
    <>
      <Menu anchor={menu} label={t.ownList.menu} onClose={() => setMenu(null)}>
        <MenuItem
          icon={<PencilSimple />}
          onClick={() => {
            setMenu(null);
            setEditing(true);
          }}
        >
          {t.ownList.edit}
        </MenuItem>
        <MenuItem
          icon={<Trash />}
          onClick={() => {
            setMenu(null);
            sheet.current?.remove();
          }}
        >
          {t.ownList.delete}
        </MenuItem>
      </Menu>
      <OwnListSheet
        ref={sheet}
        collection={collection}
        definition={definition}
        entries={entries}
        saved={!!committed}
        files={saved}
        env={env}
        open={editing}
        onClose={() => setEditing(false)}
        onChange={change}
        onDeleting={() => discardListDraft(id)}
      />
      {pending && <SaveBar saving={saving} onSave={save} />}
    </>
  );

  if (definition.fields.length === 0)
    return (
      <Screen title={definition.label} back={{ href: '#lists', label: t.common.parts.lists }} status={status} pageActions={menuButton}>
        <div className="mo-stack">
          <SupportingText>{t.ownList.noFields}</SupportingText>
          <div className="mo-row">
            <span ref={addButton}>
              <Button kind="filled" aria-haspopup="menu" aria-expanded={adding} onClick={() => setAdding(!adding)}>
                {t.ownList.addField}
              </Button>
            </span>
          </div>
          <AddFieldMenu
            anchor={adding ? addButton.current : null}
            onPick={(kind) => sheet.current?.add(kind)}
            onClose={() => setAdding(false)}
          />
        </div>
        {after}
      </Screen>
    );
  return <List collection={collection} files={files} env={env} own={{ pageActions: menuButton, status, after }} />;
}
