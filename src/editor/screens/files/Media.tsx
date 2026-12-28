import { type RepoFile, takesUploads } from '../../data/save/github';
import { collections } from '../../data/settings/site';
import { fixedName, slugify } from '../../../schema';
import { fileName, mediaOf, filesOf, MEDIA, FILES, stemOf, endingOf, readdress, filerAddresses } from './files';
import { config, siteName } from '@site/editor';
import { isUploadPath } from '../../../../lib/storage/pagePaths.mjs';
import { readFields, splitFrontmatter } from '../../../../lib/frontmatter.mjs';
import type { Env } from '../../shell/App';
import { useState, useEffect, useMemo, useLayoutEffect, type ChangeEvent } from 'react';
import { publicPath, pickImage, pickedKindOf, shownAt, showMoved } from '../../../images';
import { prepareFile, prepareImage, uploadFile, uploadImage } from '../../data/files/uploads';
import { t, siteT } from '../../../i18n';
import { tagIndex } from '../../blocks/filter-search/fileTagFilter.mjs';
import { recordsIn, deleteRecord, renameRecord } from '../../../fileRecords.mjs';
import { useAtLeast } from '../../hooks/useAtLeast';
import { up, replace } from '../../shell/nav';
import { useStandardSideSheet } from '../../hooks/useStandardSideSheet';
import { useSelection } from '@theme/behaviors/selectable/useSelection';
import { useScrollClearance } from '../../hooks/useScrollClearance';
import { capital, kindAndName, savedText } from '../../data/save/deploy';
import { ask } from '../../../ask';
import { kindOf, FileView } from '../../blocks/preview/FileView';
import { mediaDeletion, namedPages } from '../../data/files/mediaDelete.mjs';
import { REDIRECTS, moveRedirects } from '../../data/lists/addresses';
import { REDIRECT_FILES, readAll, flatten, changesOf } from '../../data/lists/redirectData';
import TextField from '@theme/ui/TextField';
import Tooltip from '@theme/ui/Tooltip';
import IconButton from '@theme/ui/IconButton';
import { SupportingText, Group } from '../../../ui';
import { ListItem } from '@theme/ui/List';
import MediaAlt from '../../blocks/fields/MediaAlt';
import MediaTags from '../../../MediaTags';
import { useFileRecord } from './useFileRecord';
import Button from '@theme/ui/Button';
import Screen from '../../shell/Screen';
import SelectionBar from '../../../SelectionBar';
import { Gallery } from './Gallery';
import { SiteSideSheet, SiteToolbar } from '../../../themeUi';
import { CreateFab } from '../../components/CreateFab';
import { SheetBody } from '../../components/SheetBody';

let keptListScroll = 0;

function nameOf(file: RepoFile): string | null {
  for (const c of collections)
    if (c.kind === 'files') {
      const own = c.files.find((f) => f.file === file.path);
      if (own) return fixedName(own, file.text);
    } else if (c.kind === 'folder' && file.path.startsWith(`${c.folder}/`) && file.path.endsWith('.json')) {
      try {
        return c.summary(JSON.parse(file.text)) || fileName(file.path);
      } catch {
        return null;
      }
    }
  if ([config.folders.pages, config.folders.blog].some((d) => file.path.startsWith(`${d}/`)) && file.path.endsWith('.md'))
    return String(readFields(splitFrontmatter(file.text).yaml).title ?? file.path);
  return null;
}

let inCode: Promise<string[] | null> | null = null;

const codeImages = () =>
  (inCode ??= fetch('/editor/code-images.json')
    .then((r) => (r.ok ? (r.json() as Promise<string[]>) : null))
    .catch(() => null));

function RecordFields({ src, files, env }: { src: string; files: RepoFile[]; env: Env }) {
  const held = useFileRecord(src, files, env);
  return (
    <>
      {kindOf(src) === 'image' && <MediaAlt src={src} held={held} />}
      <MediaTags src={src} held={held} env={env} />
    </>
  );
}

export default function Media({ files, env, open }: { files: RepoFile[]; env: Env; open?: string }) {
  const images = [...mediaOf(files), ...filesOf(files)];
  const [code, setCode] = useState<string[] | null>(null);
  useEffect(() => void codeImages().then(setCode), []);
  const pages = useMemo(() => namedPages(files, nameOf), [files]);
  const used = useMemo(
    () => new Set(images.map((p) => publicPath(p.path)).filter((src) => code?.includes(src) || pages.some((p) => p.text.includes(src)))),
    [files, code],
  );
  const tags = useMemo(() => tagIndex(recordsIn(files, config.fileRecords)), [files]);
  const opened = open && images.some((p) => publicPath(p.path) === open) ? open : null;
  const [src, setSrc] = useState<string | null>(opened);
  const wide = useAtLeast('medium');
  const detail = !wide && !!opened;
  const closeFile = () => {
    if (!wide && opened) up('#files');
    else setSrc(null);
  };
  const filePane = useStandardSideSheet(src, closeFile, wide);
  function show(next: string) {
    setSrc(next);
    setName(stemOf(next));
    setEditing(false);
  }
  useEffect(() => {
    if (wide) return;
    if (opened) {
      if (opened !== src) show(opened);
    } else setSrc(null);
  }, [opened, wide]);
  useLayoutEffect(() => {
    if (detail) return;
    scrollTo(0, keptListScroll);
    keptListScroll = 0;
  }, [detail]);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [order, setOrder] = useState<string[]>([]);
  const selection = useSelection({ order, enabled: !!code, spaceStarts: true });
  const at = src ? order.indexOf(src) : -1;
  const total = at < 0 ? 0 : order.length;
  useScrollClearance('bottom', '.mo-editor-media-file-tools', !!detail && !!src && total > 1);
  const step = (delta: number) => {
    const next = order[at + delta];
    if (!next) return;
    (document.activeElement as HTMLElement | null)?.blur();
    if (wide) show(next);
    else replace(`#files${next}`);
  };
  const [deletingMany, setDeletingMany] = useState(false);
  const [name, setName] = useState(opened ? stemOf(opened) : '');
  const [renaming, setRenaming] = useState(false);
  const [editing, setEditing] = useState(false);
  async function add() {
    const file = await pickImage(!!FILES || takesUploads());
    if (!file) return;
    const kind = pickedKindOf(file);
    if (!kind && !file.type.startsWith('image/')) return env.notify({ text: t.media.notAFile, error: true });
    setAdding(true);
    if (!kind) env.notify({ text: t.media.preparing });
    if (takesUploads()) {
      try {
        const files = await (kind ? uploadFile(file) : uploadImage(file));
        env.onUploaded(files);
        const name = files[0].path.split('/').pop()!;
        env.notify({ text: capital(t.app.changes.added(kindAndName(t.media.kinds[kind ?? 'image'].word, name))), kind: 'saved' });
      } catch (e) {
        env.notify({ text: t.media.notUploaded((e as Error).message), error: true, kind: 'failed' });
      } finally {
        setAdding(false);
      }
      return;
    }
    try {
      const image = kind
        ? await prepareFile(
            file,
            files.map((f) => f.path),
          )
        : await prepareImage(file);
      env.notify({ text: t.common.saving });
      const name = image.path.split('/').pop()!;
      const change = t.app.changes.added(kindAndName(t.media.kinds[kind ?? 'image'].word, name));
      const oids = await env.commit(
        siteT.media.commit.add(siteT.media.kinds[kind ?? 'image'].word, name),
        [{ path: image.path, content: image.bytes, oid: null }],
        change,
      );
      env.onSaved({ path: image.path, oid: oids[image.path], text: '' });
      env.notify({ text: savedText(change), kind: 'saved' });
    } catch (e) {
      env.notify({ text: t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setAdding(false);
    }
  }

  async function remove(src: string) {
    const file = images.find((p) => publicPath(p.path) === src);
    if (!file || !(await ask(t.media.kinds[kindOf(src)].deleteAsk, t.common.delete, true))) return;
    setDeleting(true);
    env.notify({ text: t.common.deleting });
    try {
      const change = t.app.changes.deleted(kindAndName(t.media.kinds[kindOf(src)].word, fileName(src)));
      const record = deleteRecord(recordsIn(files, config.fileRecords), src);
      await env.commit(
        siteT.media.commit.delete(siteT.media.kinds[kindOf(src)].word, src.split('/').pop()!),
        [{ path: file.path, content: null, oid: file.oid }, ...(record ? [record] : [])],
        change,
      );
      env.forget([file.path, ...(record ? [record.path] : [])]);
      closeFile();
      env.notify({ text: savedText(change), kind: 'saved' });
    } catch (e) {
      env.notify({ text: t.media.notDeleted((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setDeleting(false);
    }
  }

  async function removeSelected() {
    const records = recordsIn(files, config.fileRecords);
    const { deleted, kept, changes } = mediaDeletion(selection.keys, {
      fileOf: (src) => images.find((p) => publicPath(p.path) === src),
      isUsed: (src) => used.has(src),
      records,
    });
    if (kept.length) {
      const shown = kept.slice(0, 3).map(fileName).join(', ');
      env.notify({
        text: t.media.keptFiles(kept.length, selection.keys.length, kept.length > 3 ? `${shown}…` : shown),
        error: true,
        kind: 'failed',
      });
    }
    if (!deleted.length || !(await ask(t.media.deleteFiles(deleted.length), t.common.delete, true))) return;
    setDeletingMany(true);
    env.notify({ text: t.common.deleting });
    try {
      const change = t.app.changes.deleted(`${deleted.length} ${deleted.length === 1 ? 'file' : 'files'}`);
      await env.commit(siteT.media.commit.deleteMany(deleted.length), changes, change);
      env.forget(changes.map((c) => c.path));
      env.notify({ text: t.media.deletedFiles(deleted.length), kind: 'saved' });
      if (!kept.length) selection.removed();
    } catch (e) {
      env.notify({ text: t.media.notDeleted((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setDeletingMany(false);
    }
  }

  async function rename(src: string) {
    const file = images.find((p) => publicPath(p.path) === src);
    const stem = slugify(name);
    if (!file || !stem || name === stemOf(src) || stem === stemOf(src)) return;
    const path = `${file.path.slice(0, file.path.lastIndexOf('/'))}/${stem}${endingOf(src)}`;
    const to = publicPath(path);
    if (files.some((f) => f.path === path)) return env.notify({ text: t.media.nameTaken, error: true });
    const texts = files
      .filter(
        (f) =>
          f.text &&
          f.path !== REDIRECTS &&
          !f.path.startsWith(`${MEDIA}/`) &&
          !f.path.startsWith(`${config.fileRecords}/`) &&
          f.text.includes(src),
      )
      .map((f) => ({ ...f, text: readdress(f.text, src, to) }));
    const record = renameRecord(recordsIn(files, config.fileRecords), src, to);
    setRenaming(true);
    env.notify({ text: t.common.saving });
    try {
      const loaded = await env.load(REDIRECT_FILES);
      const all = readAll(loaded);
      const own = moveRedirects(all.own, src, to);
      if (typeof own === 'string') return env.notify({ text: own, error: true });
      const flat = flatten({ ...all, own });
      if (typeof flat === 'string') return env.notify({ text: flat, error: true });
      const redirectChanges = changesOf(flat, loaded);
      const moved = redirectChanges.filter((c) => c.path === REDIRECTS).map((c) => ({ path: REDIRECTS, oid: '', text: String(c.content) }));
      const bytes = await env.bytes(file.oid, shownAt(src));
      const change = t.app.changes.renamed(kindAndName(t.media.kinds[kindOf(src)].word, fileName(src)), fileName(to));
      const oids = await env.commit(
        siteT.media.commit.rename(siteT.media.kinds[kindOf(src)].word, fileName(src), fileName(to)),
        [
          { path, content: bytes, oid: null },
          { path: file.path, content: null, oid: file.oid },
          ...texts.map((f) => ({ path: f.path, content: f.text, oid: files.find((x) => x.path === f.path)!.oid })),
          ...redirectChanges,
          ...(record ? [record] : []),
        ],
        change,
      );
      showMoved(src, to);
      env.onSaved(
        { path, oid: oids[path], text: '' },
        {
          files: [...texts, ...moved, ...(record ? [{ path: record.path, oid: '', text: String(record.content) }] : [])].map((f) => ({
            ...f,
            oid: oids[f.path],
          })),
          removed: [file.path],
        },
      );
      setSrc(to);
      setName(stem);
      setEditing(false);
      env.notify({ text: savedText(change), kind: 'saved' });
    } catch (e) {
      env.notify({ text: t.common.notSaved((e as Error).message), error: true, kind: 'failed' });
    } finally {
      setRenaming(false);
    }
  }

  const usedBy = src ? pages.filter((page) => page.text.includes(src)) : [];

  const details = (src: string, fileFirst = false) => (
    <>
      {fileFirst && <FileView src={shownAt(src)} name={fileName(src)} />}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          rename(src);
        }}
      >
        <TextField
          id="media-name"
          label={t.media.name}
          suffix={endingOf(src)}
          autoComplete="off"
          {...(editing
            ? { value: name, autoFocus: true, onChange: (e: ChangeEvent<HTMLInputElement>) => setName(e.target.value) }
            : { value: stemOf(src), readOnly: true })}
          trailing={
            editing ? (
              <>
                <Tooltip text={t.common.cancel}>
                  <IconButton
                    icon="close"
                    label={t.common.cancel}
                    onClick={() => {
                      setName(stemOf(src));
                      setEditing(false);
                    }}
                  />
                </Tooltip>
                <Tooltip text={t.media.saveName}>
                  <IconButton
                    type="submit"
                    icon="check"
                    label={t.media.saveName}
                    kind="filled"
                    busy={renaming}
                    disabled={renaming || name === stemOf(src) || !slugify(name) || slugify(name) === stemOf(src)}
                  />
                </Tooltip>
              </>
            ) : code && !code.includes(src) && !isUploadPath(`public${src}`) ? (
              <Tooltip text={t.media.kinds[kindOf(src)].rename}>
                <IconButton icon="edit" label={t.media.kinds[kindOf(src)].rename} onClick={() => setEditing(true)} />
              </Tooltip>
            ) : undefined
          }
        />
        {editing && name !== stemOf(src) && slugify(name) && slugify(name) !== name && (
          <SupportingText className="mo-editor-media-saved-as">{t.media.savedAs(`${slugify(name)}${endingOf(src)}`)}</SupportingText>
        )}
      </form>
      {!fileFirst && <FileView src={shownAt(src)} name={fileName(src)} />}
      {usedBy.length || code?.includes(src) ? (
        <Group title={t.media.usedOn}>
          {usedBy.map((f) => (
            <ListItem key={f.path} href={`#${f.path}`} onClick={wide ? closeFile : undefined} headline={f.name} />
          ))}
          {code?.includes(src) && <ListItem disabled headline={t.media.siteDesign} />}
        </Group>
      ) : (
        <div>
          <h2 className="mo-typescale-label-large mo-editor-group-title">{t.media.usedOn}</h2>
          <p className="mo-typescale-body-medium mo-editor-media-muted">{t.media.noPages}</p>
        </div>
      )}
      <RecordFields key={src} src={src} files={files} env={env} />
      {code && !used.has(src) && (
        <Button kind="outlined" icon="delete" busy={deleting} disabled={deleting} onClick={() => remove(src)}>
          {t.media.kinds[kindOf(src)].delete}
        </Button>
      )}
    </>
  );

  return (
    <Screen
      title={detail && src ? fileName(src) : selection.selecting ? t.library.selectedCount(selection.count) : t.common.parts.media}
      wide
      back={detail ? { href: '#files', label: t.common.parts.media } : { href: '#', label: siteName }}
      selection={
        !detail && selection.selecting ? (
          <SelectionBar count={selection.count} onClose={selection.clear} kind="actions">
            <Tooltip text={t.library.deleteSelected(selection.count)}>
              <IconButton
                icon="delete"
                label={t.library.deleteSelected(selection.count)}
                disabled={deletingMany}
                busy={deletingMany}
                onClick={removeSelected}
              />
            </Tooltip>
          </SelectionBar>
        ) : undefined
      }
      actions={
        detail && src ? (
          <Tooltip text={t.media.download}>
            <IconButton icon="download" label={t.media.download} href={shownAt(src)} download={fileName(src)} />
          </Tooltip>
        ) : (
          <Tooltip text={t.history.deletedOf(t.history.files)}>
            <IconButton icon="history" label={t.history.deletedOf(t.history.files)} onClick={() => (location.hash = 'deleted/files')} />
          </Tooltip>
        )
      }
    >
      <div hidden={detail} className="mo-editor-media-files">
        <div className="mo-fill">
          <Gallery
            srcs={filerAddresses(files)}
            used={used}
            tags={tags}
            tagOptions={env.relations.categories}
            picked={wide ? src : undefined}
            selection={selection}
            onShown={setOrder}
            onPick={(src) => {
              if (wide) return show(src);
              keptListScroll = scrollY;
              location.hash = `files${src}`;
            }}
          />
        </div>
        {wide && (
          <SiteSideSheet {...filePane.sheetProps} headline={filePane.shown ? fileName(filePane.shown) : ''}>
            {filePane.shown && <SheetBody inPane>{details(filePane.shown)}</SheetBody>}
          </SiteSideSheet>
        )}
      </div>
      {detail && src && (
        <>
          <div className="mo-editor-media-details">{details(src, true)}</div>
          {total > 1 && (
            <SiteToolbar label={t.media.fileTools} kind="docked" className="mo-editor-media-file-tools">
              <Tooltip text={t.media.previous}>
                <IconButton icon="keyboard_arrow_left" label={t.media.previous} disabled={at <= 0} onClick={() => step(-1)} />
              </Tooltip>
              <span className="mo-editor-media-muted" aria-live="polite">
                {t.media.position(at + 1, total)}
              </span>
              <Tooltip text={t.media.next}>
                <IconButton icon="keyboard_arrow_right" label={t.media.next} disabled={at >= total - 1} onClick={() => step(1)} />
              </Tooltip>
            </SiteToolbar>
          )}
        </>
      )}
      {!detail && <CreateFab label={t.media.add} busy={adding} onClick={add} />}
    </Screen>
  );
}
