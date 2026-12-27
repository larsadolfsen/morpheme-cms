import { useEffect, useRef, useState } from 'react';
import Screen from './editor/shell/Screen';
import { listClass, EmptyNote, ProblemNote } from './ui';
import { BottomSheet } from './editor/components/BottomSheet';
import { SheetTitle } from './editor/components/SheetTitle';
import { SheetBody } from './editor/components/SheetBody';
import IconButton from '@theme/ui/IconButton';
import Tooltip from '@theme/ui/Tooltip';
import Button from '@theme/ui/Button';
import { useSelection } from '@theme/behaviors/selectable/useSelection';
import SelectionBar from './SelectionBar';
import { fileKindOf, publicPath, typeOf } from './images';
import { deletedRecordFor, recordsIn } from './fileRecords.mjs';
import { FileView, kindOf } from './editor/blocks/preview/FileView';
import { ask } from './ask';
import { REDIRECT_FILES } from './editor/data/lists/redirectData';
import { slugOf, type Collection } from './schema';
import { asWritten, collections } from './editor/data/settings/site';
import { type Change, ConflictError, type DeletedFile, type RepoFile } from './editor/data/save/github';
import type { Env } from './editor/shell/App';
import { when } from './when';
import { kindAndName, nameOf, savedText } from './editor/data/save/deploy';
import { config, siteName } from '@site/editor';
import { isUploadPath } from '../lib/storage/pagePaths.mjs';
import { locale, siteT, t } from './i18n';
import { ListItem } from '@theme/ui/List';

export const restorable = (c: Collection) => c.kind !== 'files' && !!c.deletable;

const MEDIA = config.folders.media;
const FILES: string | undefined = (config.folders as { files?: string }).files;

const keyOf = (file: DeletedFile) => file.id ?? file.path;
const capital = (s: string) => s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);

const fileName = (path: string) => path.split('/').pop() ?? path;
const lower = (s: string) => s.charAt(0).toLocaleLowerCase(locale) + s.slice(1);

type Context = { redirects?: Awaited<ReturnType<Env['load']>>; records: DeletedFile[] };
type Restoring = Change & { content: string | Uint8Array };
type Prepared = { changes: Restoring[]; content: string | Uint8Array } | { taken: string };

export default function Deleted({ id, files, env }: { id: string; files: RepoFile[]; env: Env }) {
  const images = id === 'files';
  const collection = images ? undefined : collections.find((c) => c.id === id && restorable(c));
  const folder = images ? MEDIA : collection && collection.kind !== 'files' ? collection.folder : '';
  const [deleted, setDeleted] = useState<DeletedFile[] | null>(null);
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [restoringMany, setRestoringMany] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState<{ file: DeletedFile; src: string; bytes?: Uint8Array } | null>(null);

  useEffect(() => {
    if (!folder) return;
    const folders = images && FILES ? [folder, FILES] : [folder];
    Promise.all(folders.map((f) => env.deleted(f, { text: !images })))
      .then((all) => setDeleted(all.flat().sort((a, b) => +new Date(b.at) - +new Date(a.at))))
      .catch((e) => setProblem(t.history.deletedNotLoaded((e as Error).message)));
  }, [folder]);

  const selection = useSelection({ order: deleted?.map(keyOf) ?? [], enabled: !!deleted, spaceStarts: true, primary: true });

  if (!folder)
    return (
      <Screen title={t.app.notFound} back={{ href: '#', label: siteName }}>
        <EmptyNote>{t.app.nothingAt(`deleted/${id}`)}</EmptyNote>
      </Screen>
    );

  const label = images ? t.history.files : collection!.label;
  const back = images ? { href: '#files', label: t.common.parts.media } : { href: `#list/${id}`, label: collection!.label };

  async function open(file: DeletedFile) {
    if (!images) return restore(file);
    setBusy(true);
    try {
      if (isUploadPath(file.path)) setShown({ file, src: publicPath(file.path) });
      else {
        const bytes = await env.bytes(file.oid);
        const type = typeOf(file.path);
        setShown({ file, bytes, src: URL.createObjectURL(new Blob([bytes as BlobPart], type ? { type } : undefined)) });
      }
      dialog.current?.showModal();
    } catch (e) {
      env.notify({ text: t.history.notRestored((e as Error).message), error: true });
    } finally {
      setBusy(false);
    }
  }

  async function context(): Promise<Context> {
    return {
      redirects: !images && collection!.kind === 'markdown' ? await env.load(REDIRECT_FILES) : undefined,
      records: images ? await env.deleted(config.fileRecords, { text: true }) : [],
    };
  }

  async function prepare(file: DeletedFile, ctx: Context, bytes?: Uint8Array, extra = 0): Promise<Prepared> {
    let content: string | Uint8Array = file.text;
    if (images) content = isUploadPath(file.path) ? '' : (bytes ?? (await env.bytes(file.oid)));
    else if (collection!.kind === 'markdown') {
      const address = `/${slugOf(file.path, collection!.folder)}/`;
      const taken = env.taken(address, ctx.redirects!);
      if (taken) return { taken: taken.text };
    } else if (collection!.kind === 'folder' && collection!.orderable) {
      const { order: _, ...rest } = JSON.parse(file.text) as Record<string, unknown>;
      content = `${JSON.stringify({ order: env.nextOrder(collection!) + extra, ...rest }, null, 2)}\n`;
    }
    const changes: Restoring[] = [{ path: file.path, content, oid: null, restore: file.id }];
    if (images) {
      const record = deletedRecordFor(publicPath(file.path), file.at, ctx.records, recordsIn(files, config.fileRecords));
      if (record) changes.push({ path: record.path, content: record.text, oid: null });
    }
    return { changes, content };
  }

  async function restore(file: DeletedFile, bytes?: Uint8Array) {
    const name = nameOf(collection, file);
    if (!images && !(await ask(t.history.restoreAsk(name), t.history.restore))) return;
    setBusy(true);
    setRestoring(true);
    env.notify({ text: t.history.restoring });
    try {
      const made = await prepare(file, await context(), bytes);
      if ('taken' in made) return env.notify({ text: t.history.restoreTaken(made.taken), error: true });
      const { changes, content } = made;
      const what = images ? siteT.media.kinds[kindOf(file.path)].word : asWritten(collection!).singular;
      const change = t.app.changes.restored(kindAndName(images ? t.media.kinds[kindOf(file.path)].word : collection!.singular, name));
      const oids = await env.commit(
        siteT.history.commit.restoreDeleted(what, `"${images ? fileName(file.path) : slugOf(file.path, folder)}"`),
        changes,
        change,
      );
      env.onSaved(
        { path: file.path, oid: oids[file.path], text: typeof content === 'string' ? content : '' },
        changes.length > 1
          ? { files: changes.slice(1).map((c) => ({ path: c.path, oid: oids[c.path], text: String(c.content) })), removed: [] }
          : undefined,
      );
      setDeleted((all) => all?.filter((f) => f !== file) ?? null);
      dialog.current?.close();
      env.notify({ text: savedText(change), kind: 'saved', edit: images ? undefined : { to: file.path, text: t.history.open } });
    } catch (e) {
      env.notify({
        text: e instanceof ConflictError ? e.message : t.history.notRestored((e as Error).message),
        error: true,
        kind: 'failed',
      });
    } finally {
      setBusy(false);
      setRestoring(false);
    }
  }

  async function restoreSelected() {
    const picked = (deleted ?? []).filter((f) => selection.keys.includes(keyOf(f)));
    const what = images ? t.history.files : lower(collection!.label);
    if (!picked.length || !(await ask(t.history.restoreMany(picked.length, what), t.history.restore))) return;
    setBusy(true);
    setRestoringMany(true);
    env.notify({ text: t.history.restoring });
    try {
      const ctx = await context();
      const changes: Restoring[] = [];
      const first: DeletedFile[] = [];
      const left: string[] = [];
      for (const file of picked) {
        const made = await prepare(file, ctx, undefined, first.length);
        if ('taken' in made || first.some((f) => f.path === file.path)) left.push(nameOf(collection, file));
        else {
          first.push(file);
          changes.push(...made.changes);
        }
      }
      if (left.length)
        env.notify({
          text: t.history.notRestoredSome(left.length, left.slice(0, 3).join(', ') + (left.length > 3 ? '…' : '')),
          error: true,
          kind: 'failed',
        });
      if (!first.length) return;
      const change = t.app.changes.restored(`${first.length} ${what}`);
      const oids = await env.commit(
        siteT.history.commit.restoreMany(first.length, images ? siteT.history.files : asWritten(collection!).label.toLowerCase()),
        changes,
        change,
      );
      env.onSaved(
        { path: changes[0].path, oid: oids[changes[0].path], text: typeof changes[0].content === 'string' ? changes[0].content : '' },
        {
          files: changes.slice(1).map((c) => ({ path: c.path, oid: oids[c.path], text: typeof c.content === 'string' ? c.content : '' })),
          removed: [],
        },
      );
      setDeleted((all) => all?.filter((f) => !first.includes(f)) ?? null);
      env.notify({ text: t.history.restoredMany(first.length, what), kind: 'saved' });
      if (!left.length) selection.removed();
    } catch (e) {
      env.notify({
        text: e instanceof ConflictError ? e.message : t.history.notRestored((e as Error).message),
        error: true,
        kind: 'failed',
      });
    } finally {
      setBusy(false);
      setRestoringMany(false);
    }
  }

  return (
    <Screen
      title={selection.selecting ? t.library.selectedCount(selection.count) : t.history.deletedOf(label)}
      wide
      back={back}
      selection={
        selection.selecting ? (
          <SelectionBar
            count={selection.count}
            total={selection.total}
            onSelectAll={(all) => (all ? selection.selectAll() : selection.unselectAll())}
            onClose={selection.clear}
          >
            {images && selection.count === 1 && (
              <Button kind="text" disabled={busy} onClick={() => open((deleted ?? []).find((f) => selection.keys.includes(keyOf(f)))!)}>
                {t.history.preview}
              </Button>
            )}
            <Tooltip text={t.history.restoreSelected(selection.count)}>
              <IconButton
                icon="undo"
                label={t.history.restoreSelected(selection.count)}
                disabled={busy}
                busy={restoringMany}
                onClick={restoreSelected}
              />
            </Tooltip>
          </SelectionBar>
        ) : undefined
      }
    >
      <p className="mo-typescale-body-medium mo-editor-note">{t.history.deletedNote}</p>
      {problem && <ProblemNote>{problem}</ProblemNote>}
      {!deleted && !problem && <EmptyNote busy>{t.history.loadingDeleted}</EmptyNote>}
      {deleted && (
        <ul className={listClass}>
          {deleted.map((f) => (
            <ListItem
              key={keyOf(f)}
              {...selection.row(keyOf(f))}
              disabled={busy}
              headline={nameOf(collection, f)}
              supporting={capital(t.history.deletedAt(when(f.at), f.by))}
              truncate
            />
          ))}
          {!deleted.length && <EmptyNote item>{t.history.noneDeleted}</EmptyNote>}
        </ul>
      )}
      <BottomSheet
        ref={dialog}
        onClose={(e) => {
          if (e.target !== e.currentTarget) return;
          if (shown) URL.revokeObjectURL(shown.src);
          setShown(null);
        }}
        onClick={(e) => e.target === dialog.current && dialog.current?.close()}
      >
        <SheetTitle title={shown ? fileName(shown.file.path) : ''} onClose={() => dialog.current?.close()} />
        {shown && (
          <SheetBody>
            <FileView src={shown.src} name={fileName(shown.file.path)} />
            <p className="mo-typescale-body-medium mo-editor-caption">{capital(t.history.deletedAt(when(shown.file.at), shown.file.by))}</p>
            <Button busy={restoring} disabled={busy} onClick={() => restore(shown.file, shown.bytes)}>
              {t.history.restore}
            </Button>
          </SheetBody>
        )}
      </BottomSheet>
    </Screen>
  );
}
