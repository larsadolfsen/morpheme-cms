import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type ReactElement } from 'react';
import { replace, up } from './editor/shell/nav';
import { moveRedirects, REDIRECTS } from './editor/data/lists/addresses';
import { changesOf, flatten, readAll, REDIRECT_FILES } from './editor/data/lists/redirectData';
import { ask } from './ask';
import { dateName, headed, letterOf } from './Sheet';
import { CreateFab } from './editor/components/CreateFab';
import Screen from './editor/shell/Screen';
import { Choice, Filters, Group, listClass, SupportingText, SearchRow, useKept, EmptyNote, Notice } from './ui';
import { BottomSheet } from './editor/components/BottomSheet';
import { SheetTitle } from './editor/components/SheetTitle';
import { useAtLeast } from './editor/hooks/useAtLeast';
import { SheetBody } from './editor/components/SheetBody';
import type { Pickable } from './editor/components/Pickable';
import { useScrollClearance } from './editor/hooks/useScrollClearance';
import IconButton from '@theme/ui/IconButton';
import Tooltip from '@theme/ui/Tooltip';
import Chip from '@theme/ui/Chip';
import ChipSet from '@theme/ui/ChipSet';
import Button from '@theme/ui/Button';
import TextField from '@theme/ui/TextField';
import Checkbox from '@theme/ui/Checkbox';
import type { Env } from './editor/shell/App';
import type { RepoFile } from './editor/data/save/github';
import { fixedName, slugify } from './schema';
import { config, siteName } from '@site/editor';
import { apps, collections } from './editor/data/settings/site';
import { readFields, splitFrontmatter } from '../lib/frontmatter.mjs';
import { fileKindOf, pickedKindOf, pickImage, prepareFile, prepareImage, publicPath, showMoved, shownAt, type Uploads } from './images';
import { fileIcons, fileLabel, FileView, KINDS, kindOf, type Kind } from './editor/blocks/preview/FileView';
import MediaAlt from './editor/blocks/fields/MediaAlt';
import MediaTags from './MediaTags';
import { SiteCard, SiteImageTile, SiteSideSheet, SiteToolbar } from './themeUi';
import { useStandardSideSheet } from './editor/hooks/useStandardSideSheet';
import MediaProviderPicker from './MediaProviderPicker';
import { providerFile, trackProviderDownload, type MediaItem } from './editor/data/files/mediaProviders';
import { activeApps, mediaProvidersOf } from './apps';
import { deleteRecord, recordsIn, renameRecord } from './fileRecords.mjs';
import { tagFilterOptions, tagIndex, withTag } from './editor/blocks/filter-search/fileTagFilter.mjs';
import { kindAndName, savedText } from './editor/data/save/deploy';
import { locale, siteT, t } from './i18n';
import { settings } from '../site/settings';
import { useLongPress } from '@theme/behaviors/long-press/longPress';
import { useSelection } from '@theme/behaviors/selectable/useSelection';
import SelectionBar from './SelectionBar';
import { mediaDeletion } from './editor/data/files/mediaDelete.mjs';
import { AnyIcon, materialIcon } from './icon';
import { safeImageSrc } from '../lib/safe-url.mjs';
import { ListItem } from '@theme/ui/List';

export const MEDIA = config.folders.media;

let keptListScroll = 0;

export const FILES: string = settings.filesFolder;

export const mediaOf = (files: RepoFile[]) =>
  files.filter((f) => f.path.startsWith(`${MEDIA}/`)).sort((a, b) => b.path.localeCompare(a.path, locale));

export const filesOf = (files: RepoFile[]) =>
  FILES
    ? files.filter((f) => f.path.startsWith(`${FILES}/`) && fileKindOf(f.path)).sort((a, b) => a.path.localeCompare(b.path, locale))
    : [];

export const filerAddresses = (files: RepoFile[]): string[] => [...mediaOf(files), ...filesOf(files)].map((f) => publicPath(f.path));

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

const fileName = (src: string) => src.split('/').pop() ?? '';
const stemOf = (src: string) => fileName(src).replace(/\.[^.]*$/, '');
const endingOf = (src: string) => fileName(src).slice(stemOf(src).length);

const readdress = (text: string, from: string, to: string) =>
  text.replace(new RegExp(`${from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w.-])`, 'g'), to);

type Small = { width?: number; height?: number; src?: string };
let small: Promise<Record<string, Small>> | null = null;
const thumbnails = () =>
  (small ??= fetch('/editor/thumbnails.json')
    .then((r) => (r.ok ? (r.json() as Promise<Record<string, Small>>) : {}))
    .catch(() => ({})));

const ratioOf = (info?: Small) => (info?.width && info.height ? info.width / info.height : 1);

function scrollerOf(el: Element) {
  for (let box = el.parentElement; box && box !== document.body; box = box.parentElement)
    if (/auto|scroll/.test(getComputedStyle(box).overflowY)) return box;
  return null;
}

function Thumb({ src, thumbs }: { src: string; thumbs: Record<string, Small> | null }) {
  const ref = useRef<HTMLImageElement>(null);
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const img = ref.current;
    if (!img || !('IntersectionObserver' in window)) return setNear(true);
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        setNear(true);
        observer.disconnect();
      },
      { root: scrollerOf(img), rootMargin: '100% 0px' },
    );
    observer.observe(img);
    return () => observer.disconnect();
  }, []);
  const shown = shownAt(src);
  const thumb = !failed && thumbs?.[shown]?.src;
  return (
    <img
      ref={ref}
      src={near && thumbs ? safeImageSrc(thumb || shown) : undefined}
      alt=""
      decoding="async"
      draggable={false}
      className="mo-cover"
      onError={() => thumb && setFailed(true)}
    />
  );
}

function FileTile({ src, selected, ...rest }: { src: string; selected?: boolean; [prop: string]: unknown }) {
  const Icon = fileIcons[fileKindOf(src)!];
  return (
    <SiteCard
      as="button"
      kind="filled"
      selected={selected}
      aria-label={fileLabel(kindOf(src), nameOfSrc(src))}
      aria-pressed={selected}
      {...rest}
    >
      <span className="mo-stack mo-editor-media-file-tile">
        <Icon size={40} className="mo-keep mo-editor-media-muted" />
        <span className="mo-type-body-small mo-clamp-2 mo-editor-media-file-name">{nameOfSrc(src)}</span>
      </span>
    </SiteCard>
  );
}

type TileSelection = ReturnType<typeof useSelection>;

function Tile({
  src,
  thumbs,
  picked,
  onPick,
  selection,
}: {
  src: string;
  thumbs: Record<string, Small> | null;
  picked?: string | null;
  onPick: (src: string) => void;
  selection?: TileSelection;
}) {
  const made = selection?.row(src);
  const row = made && 'selectable' in made ? made : undefined;
  const selecting = !!selection?.selecting;
  const selected = !!row?.selected;
  const press = useLongPress(row ? () => row.onSelectedChange?.() : undefined, selecting, row?.onSelectDrag);
  const tile = {
    'data-media-tile': '',
    selected: selecting || picked === undefined ? undefined : src === picked,
    ...(selecting ? { role: 'checkbox', 'aria-checked': selected } : {}),
    onClick: () => onPick(src),
    ...press,
    ...(row ? { 'data-selection': row['data-selection'], 'data-selection-key': row['data-selection-key'] } : {}),
  };
  return (
    <li className="mo-editor-media-tile">
      {fileKindOf(src) ? (
        <FileTile src={src} {...tile} />
      ) : (
        <SiteImageTile label={fileLabel('image', nameOfSrc(src))} ratio={ratioOf(thumbs?.[shownAt(src)])} {...tile}>
          <Thumb src={src} thumbs={thumbs} />
        </SiteImageTile>
      )}
      {row && (
        <span className={`mo-editor-media-tile-mark ${selecting ? 'mo-editor-media-tile-mark-on' : 'mo-editor-media-tile-mark-hover'}`}>
          <Checkbox
            label={fileLabel('image', nameOfSrc(src))}
            hideLabel
            tabIndex={-1}
            checked={selected}
            onChange={() => row.onSelectedChange?.()}
          />
        </span>
      )}
    </li>
  );
}

function Grid({
  srcs,
  picked,
  onPick,
  selection,
}: {
  srcs: string[];
  picked?: string | null;
  onPick: (src: string) => void;
  selection?: TileSelection;
}) {
  const [thumbs, setThumbs] = useState<Record<string, Small> | null>(null);
  useEffect(() => void thumbnails().then(setThumbs), []);
  return (
    <ul className="mo-staggered-grid">
      {srcs.map((src) => (
        <Tile key={src} src={src} thumbs={thumbs} picked={picked} onPick={onPick} selection={selection} />
      ))}
    </ul>
  );
}

type Sort = 'new' | 'old' | 'name';
const SORTS: Sort[] = ['new', 'old', 'name'];
const SORT_KEY = 'editor-media-sort';
const nameOfSrc = (src: string) => src.split('/').pop()!;
const monthOf = (src: string) => {
  const m = /\/(\d{4})\/(\d{2})\/[^/]+$/.exec(src);
  return m ? `${m[1]}-${m[2]}` : '';
};
function Gallery({
  srcs,
  used,
  tags,
  tagOptions = [],
  picked,
  onPick,
  selection,
  onShown,
}: {
  srcs: string[];
  used?: Set<string>;
  tags?: Map<string, string[]>;
  tagOptions?: Pickable[];
  picked?: string | null;
  onPick: (src: string) => void;
  selection?: TileSelection;
  onShown?: (srcs: string[]) => void;
}) {
  const all = !!used;
  const [kind, setKind] = useKept<'' | Kind>(all ? 'files-type' : null, '');
  const [query, setQuery] = useKept(all ? 'files-search' : null, '');
  const [sort, setSort] = useState<Sort>(() => {
    try {
      const saved = localStorage.getItem(SORT_KEY);
      if (SORTS.some((s) => s === saved)) return saved as Sort;
    } catch {}
    return 'new';
  });
  const [date, setDate] = useKept(all ? 'files-date' : null, '');
  const [use, setUse] = useKept<'' | 'used' | 'unused'>(all ? 'files-use' : null, '');
  const [tag, setTag] = useKept(all ? 'files-tag' : null, '');

  function pickSort(next: Sort) {
    setSort(next);
    try {
      localStorage.setItem(SORT_KEY, next);
    } catch {}
  }

  const months = [...new Set(srcs.map(monthOf))].sort().reverse();
  const years = [...new Set(months.filter(Boolean).map((m) => m.slice(0, 4)))];
  const kinds = KINDS.filter((k) => k === kind || srcs.some((src) => kindOf(src) === k));
  const tagChoices = tags ? tagFilterOptions(tags, tagOptions, tag) : [];
  const withTagged = tags ? new Set(withTag(srcs, tags, tag)) : null;
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = srcs
    .filter((src) => words.every((w) => nameOfSrc(src).toLowerCase().includes(w)))
    .filter((src) => !date || monthOf(src) === date || monthOf(src).startsWith(`${date}-`))
    .filter((src) => !use || used?.has(src) === (use === 'used'))
    .filter((src) => !kind || kindOf(src) === kind)
    .filter((src) => !withTagged || withTagged.has(src))
    .sort((a, b) =>
      sort === 'name'
        ? nameOfSrc(a).localeCompare(nameOfSrc(b), locale)
        : (sort === 'new' ? -1 : 1) * (monthOf(a).localeCompare(monthOf(b)) || nameOfSrc(a).localeCompare(nameOfSrc(b), locale)),
    );
  const groups = headed(shown, (src) => (sort === 'name' ? letterOf(nameOfSrc(src)) : monthOf(src)));
  const order = groups.flatMap((g) => g.items);
  const orderKey = order.join('\n');
  useEffect(() => onShown?.(order), [orderKey]);
  const dateOptions = [
    { value: '', label: t.media.allDates },
    ...years.flatMap((year) => [
      { value: year, label: t.media.wholeYear(year), group: year },
      ...months.filter((m) => m.startsWith(`${year}-`)).map((m) => ({ value: m, label: dateName(m), group: year })),
    ]),
  ];
  const dateChoice = (
    <Choice
      title={t.media.date}
      icon={materialIcon('calendar_today')}
      value={date}
      selected={!!date}
      options={dateOptions}
      onChange={setDate}
    />
  );
  const chips = [
    date && { label: dateName(date), clear: () => setDate('') },
    use && { label: use === 'used' ? t.media.inUse : t.common.notInUse, clear: () => setUse('') },
    kind && { label: t.media.kinds[kind].plural, clear: () => setKind('') },
    tag && { label: tagOptions.find((o) => o.value === tag)?.label ?? tag, clear: () => setTag('') },
  ].filter((c) => !!c);

  return (
    <div>
      <SearchRow
        value={query}
        onChange={setQuery}
        label={all ? t.media.searchAll : t.media.searchLabel}
        sort={
          <Choice
            title={t.media.sort}
            icon={materialIcon('swap_vert')}
            value={sort}
            options={SORTS.map((value) => ({ value, label: t.media.sorts[value] }))}
            onChange={pickSort}
          />
        }
        filter={
          all && (
            <Filters
              title={t.media.filter}
              selected={!!use || !!kind || !!tag || !!date}
              clearAll={t.media.clearAll}
              onClearAll={() => {
                setUse('');
                setKind('');
                setTag('');
                setDate('');
              }}
              groups={[
                {
                  title: t.media.use,
                  value: use,
                  options: [
                    { value: '', label: t.media.all },
                    { value: 'used', label: t.media.inUse },
                    { value: 'unused', label: t.common.notInUse },
                  ],
                  onChange: (v: string) => setUse(v as typeof use),
                },
                kinds.length > 1 && {
                  title: t.media.kind,
                  value: kind,
                  options: [
                    { value: '', label: t.media.allKinds },
                    ...kinds.map((value) => ({ value, label: t.media.kinds[value].plural })),
                  ],
                  onChange: (v: string) => setKind(v as typeof kind),
                },
                tagChoices.length > 0 && {
                  title: t.media.tagFilter,
                  value: tag,
                  options: [{ value: '', label: t.media.allTags }, ...tagChoices],
                  onChange: setTag,
                },
                {
                  title: t.media.date,
                  value: date,
                  options: dateOptions,
                  onChange: setDate,
                },
              ].filter((g) => !!g)}
            />
          )
        }
        date={!all && dateChoice}
      />
      {selection?.selecting && (
        <ChipSet label={t.media.selection}>
          <Chip
            kind="input"
            selected
            label={String(selection.count)}
            removeLabel={t.media.clearSelection(selection.count)}
            onRemove={selection.clear}
            onClick={selection.clear}
          />
        </ChipSet>
      )}
      {chips.length > 0 && (
        <ChipSet label={t.media.filters}>
          {chips.map((c) => (
            <Chip kind="input" key={c.label} removeLabel={t.media.removeFilter(c.label)} onRemove={c.clear} label={c.label} />
          ))}
        </ChipSet>
      )}
      {groups.map((g) => (
        <section key={g.key ?? 'all'} className="mo-editor-media-group">
          {g.key !== null && <h2 className="mo-type-label-large mo-editor-group-title">{sort === 'name' ? g.key : dateName(g.key)}</h2>}
          <Grid srcs={g.items} picked={picked} onPick={onPick} selection={selection} />
        </section>
      ))}
      {!shown.length && <EmptyNote>{all ? t.media.noFiles : t.media.noImages}</EmptyNote>}
    </div>
  );
}

export function useMediaPicker(
  media: RepoFile[],
  images: Uploads,
  files: RepoFile[] = [],
): [() => Promise<string | null>, ReactElement, () => Promise<string[] | null>] {
  const dialog = useRef<HTMLDialogElement>(null);
  const answer = useRef<(src: string | null) => void>(() => {});
  const answerMany = useRef<(srcs: string[] | null) => void>(() => {});
  const [many, setMany] = useState(false);
  const srcs = [...new Set([...images.added, ...mediaOf(media)].map((f) => publicPath(f.path)))];
  const providers = mediaProvidersOf(apps, activeApps(files));
  const [source, setSource] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const provider = providers.find((p) => `${p.app}/${p.id}` === source);

  const selection = useSelection({ order: srcs, enabled: many, spaceStarts: true, root: dialog });
  const done = (src: string | null) => {
    answer.current(src);
    answer.current = () => {};
    answerMany.current(null);
    answerMany.current = () => {};
    dialog.current?.close();
  };
  const finish = () => {
    answerMany.current([...selection.keys]);
    answerMany.current = () => {};
    dialog.current?.close();
  };
  const ask = () =>
    new Promise<string | null>((resolve) => {
      answer.current = resolve;
      setMany(false);
      setProblem(null);
      dialog.current?.showModal();
    });
  const askMany = () =>
    new Promise<string[] | null>((resolve) => {
      answerMany.current = resolve;
      selection.clear();
      setMany(true);
      setProblem(null);
      dialog.current?.showModal();
    });

  async function pickFrom(item: MediaItem) {
    if (!provider) return;
    setAdding(true);
    setProblem(null);
    try {
      const upload = await images.addFile(await providerFile(provider, item), { ...item.credit, source: provider.label });
      trackProviderDownload(provider, item);
      done(publicPath(upload.path));
    } catch (e) {
      setProblem((e as Error).message === 'image' ? t.media.providers.failed : (e as Error).message);
    } finally {
      setAdding(false);
    }
  }

  const element = (
    <BottomSheet
      ref={dialog}
      aria-label={many ? t.media.pickMany : t.media.pick}
      onClose={(e) => e.target === e.currentTarget && done(null)}
      onClick={(e) => e.target === dialog.current && done(null)}
    >
      <SheetTitle title={many ? t.media.pickMany : t.media.pick} onClose={() => done(null)} />
      <SheetBody>
        {many ? (
          <>
            <Gallery
              srcs={srcs}
              selection={selection}
              onPick={(src) => {
                const made = selection.row(src);
                if (made && 'selectable' in made) made.onSelectedChange?.();
              }}
            />
            {selection.count > 0 && (
              <SiteToolbar label={t.media.pick} kind="docked" className="mo-editor-media-pick-bar">
                <Button onClick={finish}>{t.media.addPicked(selection.count)}</Button>
              </SiteToolbar>
            )}
          </>
        ) : null}
        {many ? null : providers.length ? (
          <div className="mo-editor-media-providers" role="group" aria-label={t.media.pick}>
            <Chip kind="filter" selected={!provider} onClick={() => setSource(null)} label={t.media.providers.own} />
            {providers.map((p) => (
              <Chip
                kind="filter"
                key={`${p.app}/${p.id}`}
                selected={provider === p}
                onClick={() => setSource(`${p.app}/${p.id}`)}
                label={p.label}
              />
            ))}
          </div>
        ) : null}
        {many ? null : provider ? (
          <>
            {problem ? (
              <Notice role="alert" title={problem}>
                {null}
              </Notice>
            ) : null}
            <MediaProviderPicker
              key={`${provider.app}/${provider.id}`}
              provider={provider}
              busy={adding || images.uploading}
              onPick={(item) => void pickFrom(item)}
            />
          </>
        ) : (
          <>
            <Button
              kind="outlined"
              icon="upload"
              busy={images.uploading}
              onClick={async () => {
                const added = await images.upload();
                if (added) done(publicPath(added.path));
              }}
            >
              {t.media.uploadNew}
            </Button>
            <Gallery srcs={srcs} onPick={done} />
          </>
        )}
      </SheetBody>
    </BottomSheet>
  );
  return [ask, element, askMany];
}

let inCode: Promise<string[] | null> | null = null;
const codeImages = () =>
  (inCode ??= fetch('/editor/code-images.json')
    .then((r) => (r.ok ? (r.json() as Promise<string[]>) : null))
    .catch(() => null));

export default function Media({ files, env, open }: { files: RepoFile[]; env: Env; open?: string }) {
  const images = [...mediaOf(files), ...filesOf(files)];
  const [code, setCode] = useState<string[] | null>(null);
  useEffect(() => void codeImages().then(setCode), []);
  const used = useMemo(() => {
    const texts = files
      .filter((f) => f.text && !f.path.startsWith(`${MEDIA}/`) && !(FILES && f.path.startsWith(`${FILES}/`)) && nameOf(f) !== null)
      .map((f) => f.text);
    return new Set(images.map((p) => publicPath(p.path)).filter((src) => code?.includes(src) || texts.some((t) => t.includes(src))));
  }, [files, code]);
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
    const file = await pickImage(!!FILES);
    if (!file) return;
    const kind = pickedKindOf(file);
    if (!kind && !file.type.startsWith('image/')) return env.notify({ text: t.media.notAFile, error: true });
    setAdding(true);
    if (!kind) env.notify({ text: t.media.preparing });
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

  const usedBy = src
    ? files.flatMap((f) => {
        const name = f.text.includes(src) && nameOf(f);
        return name ? [{ path: f.path, name }] : [];
      })
    : [];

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
            ) : code && !code.includes(src) ? (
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
          <h2 className="mo-type-label-large mo-editor-group-title">{t.media.usedOn}</h2>
          <p className="mo-type-body-medium mo-editor-media-muted">{t.media.noPages}</p>
        </div>
      )}
      {kindOf(src) === 'image' && <MediaAlt key={src} src={src} files={files} env={env} />}
      <MediaTags key={src} src={src} files={files} env={env} />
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
            {filePane.shown && <div className="mo-editor-rhythm-250">{details(filePane.shown)}</div>}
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
