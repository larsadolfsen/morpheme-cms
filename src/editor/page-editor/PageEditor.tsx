import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { Menu, MenuItem } from '@theme/ui/Menu';
import { config, standardPages, standardPaths } from '@site/editor';
import { blockIdsOf } from '../../../lib/blocks.mjs';
import { cropOf } from '../../../lib/crop.mjs';
import { readFields, splitFrontmatter } from '../../../lib/frontmatter.mjs';
import { bodyOf, frontOf, heldBodyOf, isHeldRow } from '../../../lib/storage/markdownExport.mjs';
import { timeOfMoment } from '../../../lib/notice.mjs';
import { hasStoredForm } from '../../../lib/storage/pageFileBlocks.mjs';
import { isPageFilePath, livePathOf } from '../../../lib/storage/pagePaths.mjs';
import { draftPath, pageOf } from '../../../lib/versions.mjs';
import { useBlockDialog } from '../../BlockDialog';
import { recordsIn } from '../../fileRecords.mjs';
import { t } from '../../i18n';
import { altInUse, libraryAltOf, resolveAlt, wholeImage } from '../../imageAlt.mjs';
import { documentHtml, drawPostDate, drawPostImage, inline, pageDocument, partNodes, postDateOf, siteShell } from '../../pagePreview';
import { pageH1 } from '../../sections.mjs';
import type { ChangedTimes } from '../../scheduleTimes.mjs';
import { ScheduleDialog, type PublishWay } from '../../ScheduleDialog';
import type { MarkdownCollection } from '../../schema';
import { SiteButton, SiteIconButton, SiteSplitButton, SiteToolbar } from '../../themeUi';
import { EmptyNote } from '../../ui';
import { zoneName } from '../../when';
import { Fields } from '../blocks/fields/context';
import type { Group } from '../blocks/fields/PagePicker';
import { BlockChecks } from '../components/BlockChecks';
import { BlockToolbar } from '../components/BlockToolbar';
import { PageFrame } from '../components/PageFrame';
import { TextToolbar } from '../components/TextToolbar';
import { asStandardTemplate, notOffered, siteBlocks } from '../data/blocks/registry';
import { capital, kindAndName } from '../data/save/deploy';
import {
  ConflictError,
  openPage,
  publishPage,
  redirectsFor,
  savePage,
  scheduleVersion,
  unpublishVersion,
  type OpenedPage,
  type RepoFile,
  type SavedPage,
} from '../data/save/github';
import { collectionsFor } from '../data/settings/site';
import { useFocusWhile } from '../hooks/focus';
import { useAtLeast } from '../hooks/useAtLeast';
import { usePageEvent } from '../hooks/usePageEvent';
import type { Env } from '../shell/App';
import { useImagePick } from '../screens/files/useImagePick';
import { leaveTo, useUnsavedGuard } from '../shell/FormFrame';
import Screen from '../shell/Screen';
import { pressed } from '../shell/shortcuts';
import { changedIn, newBlockOf, newRowsOf } from './newRows.mjs';
import { PostTopPopover } from './PostTopPopover';
import { PublishedPage } from './PublishedPage';
import { SavedAgo } from './SavedAgo';
import type { PostTop, Typed, Typing } from './pageTyping';
import { shownBlockOf } from './shownBlock';
import { useSettings } from './useSettings';

const say = t.forms.versions;
const merging = t.forms.merge;

const newest = (times: (Date | undefined)[]) => times.filter((time) => !!time).sort((a, b) => b.getTime() - a.getTime())[0];
const isFile = ({ dateModified }: Record<string, any>) => timeOfMoment(dateModified) === null;
const savedTimeOf = ({ page, rows = [] }: OpenedPage) => {
  const times = [page!, ...rows.filter(isHeldRow)].map((row) => timeOfMoment(row.dateModified));
  return newest(times.map((time) => (time === null ? undefined : new Date(time))));
};
const pathOf = (page: Record<string, any>, files: RepoFile[]) => {
  const id = page['@id'];
  const file = files.find(
    ({ path, text }) => isPageFilePath(path) && text.includes(id) && readFields(splitFrontmatter(text).yaml).id === id,
  );
  return file ? (pageOf(file.path, [])?.path ?? file.path) : livePathOf(page);
};
const savedTime = async (opened: OpenedPage, env: Env) => {
  const known = savedTimeOf(opened);
  if (known) return known;
  const path = pathOf(opened.page!, env.files);
  return newest(Object.values(await env.savedAt([path, draftPath(path)])));
};

const onResize = (changed: () => void) => {
  addEventListener('resize', changed);
  return () => removeEventListener('resize', changed);
};

type Work = { is: 'ready'; close?: boolean } | { is: 'saving' } | { is: 'failed'; text: string; again?: () => void };

const rowsById = ({ rows = [] }: Pick<OpenedPage, 'rows'>) => new Map(rows.map((row) => [row['@id'], row]));

const editsOf = ({ name, text, image, datePublished, description }: Record<string, any>) => ({
  name,
  text,
  image,
  datePublished,
  description,
});
const sameEdits = (a: Record<string, any>, b: Record<string, any>) => JSON.stringify(editsOf(a)) === JSON.stringify(editsOf(b));
type Rows = Map<string, Record<string, any>>;
const isChanged = (now: Record<string, any>, rows: Rows, was: Record<string, any>, wasRows: Rows) =>
  !sameEdits(now, was) || changedIn(now, rows, wasRows).length > 0;

function blockData(path: string, env: Env) {
  const records = recordsIn(env.files, config.fileRecords);
  const { lists, testimonials, site, relations } = env;
  return { lists, testimonials, site, relations, path, libraryAlt: (src: string) => libraryAltOf(records, src) };
}

function standardAt(url: string, env: Env) {
  const paths = standardPaths(env.files.find((f) => f.path === config.standardPages)?.text);
  return standardPages.find((p) => paths[p.key] === url);
}

async function redirectGroups(page: Record<string, any>): Promise<Group[]> {
  const pages = (await redirectsFor(page)) ?? [];
  const ofType = (type: string) => pages.filter((each) => each['@type'] === type).map((each) => ({ value: each['@id'], label: each.name }));
  return [
    { title: t.forms.pages, options: ofType('WebPage') },
    { title: t.text.linkPosts, options: ofType('BlogPosting') },
  ].filter((group) => group.options.length);
}

const addressesOf = ({ shells = [] }: OpenedPage, env: Env) => shells.map((url) => standardAt(url, env)?.at ?? url);

const websiteHtml = async (opened: OpenedPage, env: Env) => documentHtml(await siteShell(addressesOf(opened, env), 'body'));

async function frontendHtml(page: Record<string, any>, opened: OpenedPage, env: Env) {
  if (opened.status === 'published') return websiteHtml(opened, env);
  const byId = rowsById(opened);
  const { image, imageAlt, imageDecorative, imageCrop: crop } = frontOf(page, byId, { slug: '' });
  const body = bodyOf(page, byId);
  const h1 = pageH1(body);
  const post = page['@type'] === 'BlogPosting';
  const date = page.datePublished ?? (opened.status === 'changed' ? undefined : new Date().toISOString());
  return pageDocument({
    shell: addressesOf(opened, env),
    heading: h1.heading ?? page.name,
    headingHtml: h1.html,
    post,
    date: post ? date : undefined,
    image: image ? { src: image, alt: imageDecorative ? '' : (imageAlt ?? ''), decorative: imageDecorative === true, crop } : null,
    body,
    data: blockData(page.url, env),
  });
}

export default function PageEditor({ url, env }: { url: string; env: Env }) {
  useFocusWhile(true);
  const [opened, setOpened] = useState<OpenedPage | null>(null);
  const [savedAt, setSavedAt] = useState<Date>();
  const showSaved = (at?: Date) => setSavedAt((known) => newest([known, at]));
  const [drawing, setDrawing] = useState({ html: '', times: 0, byId: new Map<string, Record<string, any>>() });
  const [problem, setProblem] = useState('');
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null);
  const [typing, setTyping] = useState<Typing | null>(null);
  const [typed, setTyped] = useState<Typed | null>(null);
  const [work, setWork] = useState<Work>({ is: 'ready' });
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const toggleMenu = (e: MouseEvent<HTMLElement>) => setMenu(menu ? null : e.currentTarget);
  const publishMenu = useId();
  const [publishing, setPublishing] = useState<{ ways: PublishWay[]; groups?: Group[] } | null>(null);
  const [view, setView] = useState<'draft' | 'live'>('draft');
  const width = useSyncExternalStore(onResize, () => innerWidth);
  const wide = useAtLeast('medium');
  useEffect(() => setMenu(null), [wide]);
  const [toInsert, setToInsert] = useState<Record<string, any> | null>(null);
  const nowTyped = useRef(typed);
  const keepTyped = (now: Typed) => {
    nowTyped.current = now;
    setTyped(now);
  };
  const { pickImage, pickImages, picker, keepPicked } = useImagePick(env);
  const keepPickedNow = useRef(keepPicked);
  keepPickedNow.current = keepPicked;
  const page = opened?.page;
  /** Opens the page again, unless something changed since it was as `from` with the blocks in `sent`. */
  const open = async (from: Typed | null = null, sent = byId) => {
    const found = await openPage(page ? { id: page['@id'] } : { url });
    if (!found.page) throw new Error(t.preview.notHere);
    const html = await frontendHtml(found.page, found, env);
    if (from && isChanged(nowTyped.current!, byId, from, sent)) return;
    setOpened(found);
    savedTime(found, env).then(showSaved, () => {});
    setTyping(null);
    setDrawing(({ times }) => ({ html, times: times + 1, byId: rowsById(found) }));
  };
  useEffect(() => {
    open().catch((e: Error) => setProblem(e.message));
  }, [url]);
  const { byId } = drawing;
  const address = page?.url ?? url;
  const data = useMemo(() => blockData(address, env), [address, env]);
  const off = useMemo(() => notOffered(env.files), [env.files]);
  useEffect(() => {
    if (!frame || !page) return;
    const draw = (source: string) => partNodes(heldBodyOf(source, byId), data);
    const kindOf = (id: string) => {
      const { block, name } = shownBlockOf(byId.get(id), byId);
      return { type: block?.type, name, hidden: block?.props.hidden === true };
    };
    const firstDate = postDateOf(frame.contentDocument!)?.dateTime;
    let shown: PostTop;
    let drawn = byId.get(page.image?.['@id'])?.contentUrl;
    const showTop = async (top: PostTop) => {
      shown = top;
      const doc = frame.contentDocument!;
      if (firstDate) drawPostDate(doc, top.datePublished ?? firstDate);
      const record = byId.get(top.image?.['@id']);
      const src = top.image?.contentUrl ?? record?.contentUrl;
      if (!src) return;
      const here = src === drawn ? undefined : await inline(src);
      if (shown !== top) return;
      drawn = src;
      drawPostImage(doc, here, resolveAlt(altInUse(top.image!)).alt, cropOf(top.image!.crop));
    };
    let left = false;
    let started: Typing | undefined;
    import('./pageTyping')
      .then(({ startTyping }) =>
        startTyping(frame.contentDocument!, page, byId, kindOf, template, draw, showTop, keepTyped, env.notify, (copied) =>
          keepPickedNow.current(copied),
        ),
      )
      .then((it) => {
        if (left) return it.destroy();
        started = it;
        setTyping(it);
      })
      .catch((e: Error) => setWork({ is: 'failed', text: e.message }));
    return () => {
      left = true;
      started?.destroy();
    };
  }, [frame]);

  const post = page?.['@type'] === 'BlogPosting';
  const list = post ? 'blog' : 'pages';
  const back = `#list/${list}`;
  const stored = useMemo(() => rowsById(opened ?? {}), [opened]);
  const isDirty = (now: Typed | null) => !!now && isChanged(now, byId, page!, stored);
  const dirty = isDirty(typed);
  const saving = work.is === 'saving';
  const changed = useRef(false);
  const keepImages = (from: Record<string, any>, edits: ReturnType<typeof editsOf>, held = byId) =>
    keepPicked([edits, newRowsOf({ ...from, ...edits }, from, held, stored)]).catch((e: Error) => {
      throw new Error(e.message);
    });
  const saveEdits = ({ page: from, rows }: SavedPage, edits: ReturnType<typeof editsOf>, held: Rows) => {
    const { image } = edits;
    const isNew = image && JSON.stringify(image) !== JSON.stringify(from.image);
    const page = { ...from, ...edits, image: isNew ? wholeImage(image, held.get(image['@id'])) : image };
    return savePage(page, newRowsOf(page, from, held, rowsById({ rows })), rows);
  };
  const merge = async ({ page: before, rows: was }: SavedPage) => {
    const { body } = frame!.contentDocument!;
    typing?.land();
    body.inert = true;
    setTyping(null);
    try {
      const mine = editsOf(nowTyped.current!);
      await keepImages(before, mine);
      const [found, { mergeSaves }] = await Promise.all([openPage({ id: before['@id'] }), import('./mergeSaves')]);
      if (!found.page) throw new Error(t.preview.notHere);
      const theirs = found.page;
      const theirRows = rowsById(found);
      const merged = await mergeSaves(before, mine, theirs, { before: rowsById({ rows: was }), mine: byId, theirs: theirRows });
      if (!merged) throw new ConflictError();
      const { edits, rows } = merged;
      if (isChanged(edits, rows, theirs, theirRows)) await saveEdits({ ...found, page: theirs }, editsOf(edits), rows);
    } catch (e) {
      body.inert = false;
      setTyping(typing);
      throw e;
    }
    changed.current = true;
    nowTyped.current = null;
    setTyped(null);
    await open().catch((e: Error) => {
      setDrawing({ html: '', times: 0, byId });
      setProblem(e.message);
    });
  };
  const collection = collectionsFor(env.files).find((c) => c.id === list) as MarkdownCollection;
  const named = kindAndName(collection.singular, typed?.name || page?.name);
  const change = async (next?: (saved: SavedPage) => Promise<SavedPage>, done?: string, close = false) => {
    const now = nowTyped.current;
    if (saving || !page || !now) return false;
    const edits = editsOf(now);
    setWork({ is: 'saving' });
    let current: SavedPage = { ...opened, page };
    try {
      let copied = false;
      const sent = new Map(byId);
      const placed = blockIdsOf(edits);
      const keep = (saved: SavedPage) => {
        copied ||= `${blockIdsOf(saved.page)}` !== `${placed}`;
        const kept = placed.flatMap((id) => sent.get(id) ?? []);
        const rows = rowsById({ rows: [...kept, ...(saved.rows ?? [])] });
        current = { ...opened, ...saved, rows: [...rows.values()], page: { ...saved.page, ...edits } };
        setOpened(current);
        for (const [id, row] of rowsById(saved)) {
          if (byId.get(id) !== sent.get(id)) continue;
          byId.set(id, row);
          sent.set(id, row);
        }
        showSaved(savedTimeOf(saved) ?? new Date());
        changed.current = true;
      };
      if (isDirty(now)) {
        await keepImages(page, edits, sent);
        keep(await saveEdits(current, edits, sent));
      }
      if (next) keep(await next(current));
      if (copied && !close) await open(now, sent).catch(() => {});
      setWork({ is: 'ready', close });
      if (done) env.notify({ text: capital(done) });
      return true;
    } catch (e) {
      const failed = (reason: Error) => {
        const error = reason instanceof ConflictError ? merging.notSaved : t.common.notSaved(reason.message);
        setWork({ is: 'failed', text: error, again: () => void latest.current(next, done, close) });
        env.notify({ text: error, error: true, kind: 'failed' });
        return false;
      };
      if (!(e instanceof ConflictError)) return failed(e as Error);
      return merge(current).then(() => {
        setWork({ is: 'ready', close: close && !next });
        env.notify({ text: next ? merging.changed : merging.saved });
        return !next;
      }, failed);
    }
  };
  useEffect(
    () => () => {
      if (changed.current) env.reload();
    },
    [],
  );
  const latest = useRef(change);
  latest.current = change;
  useUnsavedGuard(dirty, () => change());
  useEffect(() => {
    if (work.is === 'ready' && work.close) leaveTo(back);
  }, [work]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!pressed(e, 'Mod+S')) return;
      e.preventDefault();
      const field = document.activeElement;
      if (field instanceof HTMLInputElement) {
        field.blur();
        field.focus();
      }
      if (!e.repeat && frame?.checkVisibility() && !document.querySelector('dialog:modal')) void latest.current();
    };
    const places = [document, frame?.contentDocument];
    places.forEach((place) => place?.addEventListener('keydown', onKey));
    return () => places.forEach((place) => place?.removeEventListener('keydown', onKey));
  }, [frame]);
  const closeMenu = useCallback(() => setMenu(null), []);
  usePageEvent(frame, 'pointerdown', closeMenu);

  const hasBoth = opened?.status === 'changed';
  const reading = hasBoth && view === 'live';
  useEffect(() => {
    if (!hasBoth) setView('draft');
  }, [hasBoth]);
  const live = opened?.status === 'published' || opened?.status === 'changed';
  const liveAddress = live ? opened!.shells![0] : address;
  const standard = useMemo(() => standardAt(liveAddress, env), [liveAddress, env]);
  const busy = !typed || saving || reading;
  const template = asStandardTemplate(collection.template, standard);
  const kept = [...off, ...(template?.locked ?? [])];
  const offered = siteBlocks.filter(({ type, inline }) => hasStoredForm(type) && !inline?.grid && !kept.includes(type));
  const [blockAsk, blockDialog] = useBlockDialog(offered, { ...data, pickImages }, template, {
    allFields: true,
    back: typed?.name || page?.name,
  });
  const settings = useSettings(reading ? null : typing, typed, byId, collection.fields, data);
  const insert = async () => {
    const answer = await blockAsk.choose({ have: typing!.types() });
    const block = answer && newBlockOf(answer.type, answer.props);
    if (block) setToInsert(block);
  };
  useEffect(() => {
    if (!toInsert || !typing?.insert) return;
    typing.insert(toInsert).then(
      (isIn) => isIn && setToInsert(null),
      (e: Error) => {
        setToInsert(null);
        env.notify({ text: e.message, error: true, kind: 'failed' });
      },
    );
  }, [toInsert, typing]);
  const canSave = dirty && !saving && !reading;
  const publishes = dirty || opened?.status !== 'published';
  const laterWays: PublishWay[] = live ? ['schedule', 'unpublish'] : ['schedule'];
  const publish = () => void change(publishPage, say.published(named));
  const askPublish = (ways: PublishWay[]) => {
    setPublishing({ ways });
    if (isFile(page!)) return;
    redirectGroups(page!).then(
      (groups) => setPublishing((asked) => asked && { ...asked, groups }),
      (e: Error) => env.notify({ text: e.message, error: true, kind: 'failed' }),
    );
  };
  const line = saving
    ? t.app.busy.saving
    : reading
      ? say.liveShown
      : work.is === 'failed'
        ? work.text
        : dirty
          ? t.app.notSavedYet
          : opened && <SavedAgo at={savedAt} />;
  const again = !reading && work.is === 'failed' && work.again;
  const status = line && (
    <span className="mo-row">
      <span className="mo-truncate">{line}</span>
      {again && (
        <SiteButton kind="text" size="xsmall" onClick={again}>
          {t.cms.tryAgain}
        </SiteButton>
      )}
    </span>
  );
  return (
    <Screen
      full
      appBar="Static"
      title={typed?.name || page?.name || url}
      status={status}
      tabs={
        hasBoth
          ? {
              label: say.tabs,
              value: view,
              options: [
                { value: 'draft', label: say.draft },
                { value: 'live', label: say.live },
              ],
              slow: true,
              onChange: setView,
            }
          : undefined
      }
      progress={saving ? { label: t.app.busy.saving } : undefined}
      back={{ href: back, label: collection.label, guard: (go) => blockAsk.close() || settings.close() || leaveTo(go) }}
      actions={
        <>
          {wide ? (
            <SiteButton kind="text" disabled={!canSave} onClick={() => void change()}>
              {t.common.save}
            </SiteButton>
          ) : (
            <>
              <SiteIconButton
                icon="save"
                label={t.common.save}
                aria-haspopup="menu"
                aria-expanded={!!menu}
                disabled={!canSave}
                onClick={toggleMenu}
              />
              <Menu anchor={menu} label={t.common.save} onClose={closeMenu}>
                <MenuItem onClick={() => void change()}>{t.common.save}</MenuItem>
                <MenuItem onClick={() => void change(undefined, undefined, true)}>{t.common.saveAndClose}</MenuItem>
              </Menu>
            </>
          )}
          {wide ? (
            <>
              <SiteSplitButton
                label={say.publish}
                menuLabel={say.publishMenu}
                menuId={publishMenu}
                open={!!menu}
                disabled={busy || !publishes}
                menuDisabled={busy}
                onMenu={toggleMenu}
                onClick={publish}
              />
              <Menu id={publishMenu} anchor={menu} label={say.publishMenu} onClose={closeMenu}>
                {laterWays.map((way) => (
                  <MenuItem key={way} onClick={() => askPublish([way])}>
                    {say[way]}
                  </MenuItem>
                ))}
              </Menu>
            </>
          ) : (
            <SiteIconButton
              icon="publish"
              label={say.publish}
              kind="filled"
              disabled={busy}
              onClick={() => askPublish(['publish', ...laterWays])}
            />
          )}
        </>
      }
    >
      {drawing.times ? (
        <PageFrame key={drawing.times} html={drawing.html} width={width} title={page!.name} hidden={reading} onReady={setFrame}>
          {typing && typed && (
            <>
              <TextToolbar selected={typed.selected} frame={frame!} typing={typing} />
              <BlockChecks blocks={typed.blocks} typing={typing} />
              <BlockToolbar typed={typed} frame={frame!} typing={typing} />
            </>
          )}
          {typing && typed?.picked && (
            <PostTopPopover
              key={typed.picked.mark}
              typed={typed}
              picked={typed.picked}
              record={byId.get(typed.image?.['@id'])}
              library={data.libraryAlt}
              frame={frame!}
              typing={typing}
              pickImage={pickImage}
            />
          )}
        </PageFrame>
      ) : (
        <EmptyNote busy={!problem}>{problem || t.app.loading}</EmptyNote>
      )}
      {reading && <PublishedPage load={() => websiteHtml(opened!, env)} width={width} title={page!.name} />}
      <SiteToolbar
        label={t.common.pageTools}
        kind="docked"
        primary={
          <SiteIconButton
            icon="add"
            label={t.blocks.insert}
            kind="filled"
            shape="square"
            disabled={busy || !typing?.insert}
            onClick={() => void insert()}
          />
        }
      >
        <SiteIconButton icon="format_list_bulleted" label={t.apps.blocks} disabled />
        <SiteIconButton icon="undo" label={t.text.undo} disabled={reading || !typed?.canUndo} onClick={typing?.undo} />
        <SiteIconButton icon="redo" label={t.text.redo} disabled={reading || !typed?.canRedo} onClick={typing?.redo} />
        <SiteIconButton icon="tune" label={t.common.parts.settings} disabled={busy} onClick={() => blockAsk.close() || settings.toggle()} />
      </SiteToolbar>
      <Fields.Provider value={{ ...data, pickImage, page: url }}>
        {settings.panel}
        {blockDialog}
      </Fields.Provider>
      {picker}
      {publishing && (
        <ScheduleDialog
          times={opened!.times ?? {}}
          live={live}
          text={(isFile(page!) ? say.scheduleFileText : say.scheduleText)(post, zoneName)}
          standard={!!standard}
          publishOnly={isFile(page!)}
          groups={publishing.groups}
          now={{
            ways: publishing.ways,
            isLatest: !publishes,
            unpublishText: say.unpublishText(post),
            onPublish: publish,
            onUnpublish: (redirect) => void change((saved) => unpublishVersion(saved, redirect || undefined), say.unpublished(named)),
          }}
          onSave={(times: ChangedTimes) => {
            const { publishTime, unpublishTime } = { ...opened!.times, ...times };
            const done = publishTime || unpublishTime ? say.savedTimes(named) : say.scheduledCancelled(named);
            void change((saved) => scheduleVersion(saved, times), done);
          }}
          onClose={() => setPublishing(null)}
        />
      )}
    </Screen>
  );
}
