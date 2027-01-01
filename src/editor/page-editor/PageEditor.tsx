import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { Menu, MenuItem } from '@theme/ui/Menu';
import { config, standardPages, standardPaths } from '@site/editor';
import { blockIdsOf } from '../../../lib/blocks.mjs';
import { bodyOf, frontOf, heldBodyOf, isHeldRow } from '../../../lib/storage/markdownExport.mjs';
import { recordsIn } from '../../fileRecords.mjs';
import { choose } from '../../ask';
import { t } from '../../i18n';
import { altInUse, libraryAltOf, resolveAlt, wholeImage } from '../../imageAlt.mjs';
import { shownAt } from '../../images';
import { documentHtml, drawPostDate, drawPostImage, inline, pageDocument, partNodes, postDateOf, siteShell } from '../../pagePreview';
import { pageH1 } from '../../sections.mjs';
import type { ChangedTimes } from '../../scheduleTimes.mjs';
import { ScheduleDialog } from '../../ScheduleDialog';
import { SiteButton, SiteIconButton, SiteSplitButton, SiteToolbar } from '../../themeUi';
import { EmptyNote } from '../../ui';
import { timesText, zoneName } from '../../when';
import type { Group } from '../blocks/fields/PagePicker';
import { PageFrame } from '../components/PageFrame';
import { TextToolbar } from '../components/TextToolbar';
import {
  ConflictError,
  openPage,
  publishPage,
  redirectsFor,
  savePage,
  scheduleVersion,
  unpublishVersion,
  type OpenedPage,
  type SavedPage,
} from '../data/save/github';
import { collectionsFor } from '../data/settings/site';
import { useFocusWhile } from '../hooks/focus';
import { useAtLeast } from '../hooks/useAtLeast';
import type { Env } from '../shell/App';
import { useImagePick } from '../screens/files/useImagePick';
import { leaveTo, useUnsavedGuard } from '../shell/FormFrame';
import Screen from '../shell/Screen';
import { pressed } from '../shell/shortcuts';
import { chooseVersion } from './chooseVersion';
import { PostTopPopover } from './PostTopPopover';
import type { PostTop, Typed, Typing } from './pageTyping';

const say = t.forms.versions;
const merging = t.forms.merge;

const STATUS = {
  published: say.live,
  changed: say.waitingLine,
  scheduled: say.scheduled,
  draft: say.draft,
};

const onResize = (changed: () => void) => {
  addEventListener('resize', changed);
  return () => removeEventListener('resize', changed);
};

type MenuOf = 'save' | 'publish' | 'status';

type Work = { is: 'ready'; close?: boolean } | { is: 'saving' } | { is: 'failed'; text: string; again?: () => void };

const rowsById = ({ rows = [] }: OpenedPage) => new Map(rows.map((row) => [row['@id'], row]));

const editsOf = ({ name, text, image, datePublished }: Record<string, any>) => ({ name, text, image, datePublished });
const sameEdits = (a: Record<string, any>, b: Record<string, any>) => JSON.stringify(editsOf(a)) === JSON.stringify(editsOf(b));

function blockData({ url }: Record<string, any>, env: Env) {
  const records = recordsIn(env.files, config.fileRecords);
  const { lists, testimonials, site, relations } = env;
  return { lists, testimonials, site, relations, path: url, libraryAlt: (src: string) => libraryAltOf(records, src) };
}

function standardAt(url: string, env: Env) {
  const paths = standardPaths(env.files.find((f) => f.path === config.standardPages)?.text);
  return standardPages.find((p) => paths[p.key] === url);
}

async function redirectGroups(page: Record<string, any>): Promise<Group[] | undefined> {
  const pages = await redirectsFor(page);
  if (!pages) return undefined;
  const ofType = (type: string) => pages.filter((each) => each['@type'] === type).map((each) => ({ value: each['@id'], label: each.name }));
  return [
    { title: t.forms.pages, options: ofType('WebPage') },
    { title: t.text.linkPosts, options: ofType('BlogPosting') },
  ].filter((group) => group.options.length);
}

async function frontendHtml(page: Record<string, any>, opened: OpenedPage, env: Env) {
  const addresses = (opened.shells ?? []).map((url) => standardAt(url, env)?.at ?? url);
  if (opened.status === 'published') return documentHtml(await siteShell(addresses, 'body'));
  const byId = rowsById(opened);
  const { image, imageAlt, imageDecorative } = frontOf(page, byId, { slug: '' });
  const body = bodyOf(page, byId);
  const h1 = pageH1(body);
  const post = page['@type'] === 'BlogPosting';
  const date = page.datePublished ?? (opened.status === 'changed' ? undefined : new Date().toISOString());
  return pageDocument({
    shell: addresses,
    heading: h1.heading ?? page.name,
    headingHtml: h1.html,
    post,
    date: post ? date : undefined,
    image: image ? { src: image, alt: imageDecorative ? '' : (imageAlt ?? ''), decorative: imageDecorative === true } : null,
    body,
    data: blockData(page, env),
  });
}

export default function PageEditor({ url, env }: { url: string; env: Env }) {
  useFocusWhile(true);
  const [opened, setOpened] = useState<OpenedPage | null>(null);
  const [drawing, setDrawing] = useState({ html: '', times: 0, byId: new Map<string, Record<string, any>>() });
  const [problem, setProblem] = useState('');
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null);
  const [typing, setTyping] = useState<Typing | null>(null);
  const [typed, setTyped] = useState<Typed | null>(null);
  const [work, setWork] = useState<Work>({ is: 'ready' });
  const [menu, setMenu] = useState<{ of: MenuOf; at: HTMLElement } | null>(null);
  const [scheduling, setScheduling] = useState<{ groups?: Group[] } | null>(null);
  const width = useSyncExternalStore(onResize, () => innerWidth);
  const wide = useAtLeast('medium');
  const nowTyped = useRef(typed);
  const keepTyped = (now: Typed) => {
    nowTyped.current = now;
    setTyped(now);
  };
  const { pickImage, picker, keepPicked } = useImagePick(env);
  const open = async (from: Typed | null = null) => {
    const found = await openPage(url);
    if (!found.page) throw new Error(t.preview.notHere);
    const html = await frontendHtml(found.page, found, env);
    if (from && !sameEdits(from, nowTyped.current!)) return;
    setOpened(found);
    setDrawing(({ times }) => ({ html, times: times + 1, byId: rowsById(found) }));
  };
  useEffect(() => {
    open().catch((e: Error) => setProblem(e.message));
  }, [url]);
  const page = opened?.page;
  const { byId } = drawing;
  const data = useMemo(() => page && blockData(page, env), [page, env]);
  useEffect(() => {
    if (!frame || !page || !data) return;
    const draw = (source: string) => partNodes(heldBodyOf(source, byId), data);
    const isPlaced = (id: string) => isHeldRow(byId.get(id));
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
      drawPostImage(doc, here, resolveAlt(altInUse(top.image!, record), data.libraryAlt(src)).alt);
    };
    let left = false;
    let started: Typing | undefined;
    import('./pageTyping')
      .then(({ startTyping }) => startTyping(frame.contentDocument!, page, isPlaced, draw, showTop, keepTyped))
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
  const isDirty = (now: Typed | null) => !!now && !sameEdits(now, page!);
  const dirty = isDirty(typed);
  const saving = work.is === 'saving';
  const changed = useRef(false);
  const closed = useRef(false);
  const publishMenu = useId();
  const saveEdits = async (from: Record<string, any>, edits: ReturnType<typeof editsOf>) => {
    await keepPicked(edits);
    const { image } = edits;
    const isNew = image && JSON.stringify(image) !== JSON.stringify(from.image);
    return savePage({ ...from, ...edits, image: isNew ? wholeImage(image, byId.get(image['@id'])) : image });
  };
  const merge = async () => {
    const { body } = frame!.contentDocument!;
    body.inert = true;
    setTyping(null);
    try {
      const found = await openPage(url);
      if (!found.page) throw new Error(t.preview.notHere);
      const rows = new Map([...byId, ...rowsById(found)]);
      const [{ mergeEdits }, { unitsOf }] = await Promise.all([import('./mergeEdits.mjs'), import('./pageText.mjs')]);
      const merged = await mergeEdits(
        { before: page!, mine: editsOf(nowTyped.current!), theirs: found.page },
        (text) => unitsOf(text, (id) => isHeldRow(rows.get(id))),
        chooseVersion(post, (use) => {
          const record = rows.get(use?.['@id']);
          const src = use?.contentUrl ?? record?.contentUrl;
          return src ? { image: shownAt(src), text: altInUse(use!, record).alt || merging.noAlt } : { text: '' };
        }),
      );
      if (!merged) throw new ConflictError();
      if (!sameEdits(merged, found.page)) await saveEdits(found.page, editsOf(merged));
      changed.current = true;
      await open();
    } catch (e) {
      body.inert = false;
      setTyping(typing);
      throw e;
    }
  };
  const change = async (next?: (page: Record<string, any>) => Promise<SavedPage>, close = false) => {
    const now = nowTyped.current;
    if (saving || !page || !now) return false;
    const edits = editsOf(now);
    setWork({ is: 'saving' });
    try {
      let current = page;
      let copied = false;
      const keep = (saved: SavedPage) => {
        copied ||= `${blockIdsOf(saved.page)}` !== `${blockIdsOf(edits)}`;
        current = { ...saved.page, ...edits };
        setOpened({ ...opened, ...saved, page: current });
        changed.current = true;
      };
      if (isDirty(now)) keep(await saveEdits(page, edits));
      if (next) keep(await next(current));
      if (copied && !close) await open(now).catch(() => {});
      setWork({ is: 'ready', close });
      return true;
    } catch (e) {
      return (e instanceof ConflictError ? merge() : Promise.reject(e)).then(
        () => {
          setWork({ is: 'ready', close: close && !next });
          env.notify({ text: next ? merging.changed : merging.saved });
          return !next;
        },
        (reason: Error) => {
          const error = reason instanceof ConflictError ? merging.notSaved : t.common.notSaved(reason.message);
          setWork({ is: 'failed', text: error, again: () => void latest.current(next, close) });
          env.notify({ text: error, error: true, kind: 'failed' });
          return false;
        },
      );
    }
  };
  useEffect(() => {
    closed.current = false;
    return () => {
      closed.current = true;
      if (changed.current) env.reload();
    };
  }, []);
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
      if (!e.repeat && !document.querySelector('dialog:modal')) void latest.current();
    };
    const places = [document, frame?.contentDocument];
    places.forEach((place) => place?.addEventListener('keydown', onKey));
    const closeMenu = () => setMenu(null);
    frame?.contentDocument?.addEventListener('pointerdown', closeMenu);
    return () => {
      places.forEach((place) => place?.removeEventListener('keydown', onKey));
      frame?.contentDocument?.removeEventListener('pointerdown', closeMenu);
    };
  }, [frame]);

  const live = opened?.status === 'published' || opened?.status === 'changed';
  const isStandard = () => !!standardAt(live ? opened!.shells![0] : page!.url, env);
  const busy = !typed || saving;
  const menuProps = (of: MenuOf, label: string) => ({ anchor: menu?.of === of ? menu.at : null, label, onClose: () => setMenu(null) });
  const toggleMenu = (of: MenuOf) => (e: MouseEvent<HTMLElement>) => setMenu(menu?.of === of ? null : { of, at: e.currentTarget });
  const withGroups = (use: (groups?: Group[]) => void) =>
    redirectGroups(page!).then(
      (groups) => closed.current || use(groups),
      (e: Error) => env.notify({ text: e.message, error: true, kind: 'failed' }),
    );
  const askTimes = () => void withGroups((groups) => setScheduling({ groups }));
  const askUnpublish = () =>
    withGroups(async (groups) => {
      const answer = await choose({
        title: say.unpublishTitle(post),
        text: say.unpublishText(post),
        choices: [{ value: 'unpublish', label: say.unpublish }],
        input: groups && { label: say.redirectTo, value: opened?.times?.redirect ?? '', hint: say.redirectHint, pages: groups },
      });
      if (answer) void latest.current((saved) => unpublishVersion(saved, answer.text || undefined));
    });
  const makeDraft = () => {
    if (!live) return void change((saved) => scheduleVersion(saved, { publishTime: null }));
    if (isStandard()) return env.notify({ text: say.standardPage, error: true });
    void askUnpublish();
  };

  const state = opened?.status && [STATUS[opened.status], ...timesText(opened.times ?? {})].join(' · ');
  const line = saving ? t.app.busy.saving : work.is === 'failed' ? work.text : dirty ? t.app.notSavedYet : state;
  const again = work.is === 'failed' && work.again;
  const status = line && (
    <span className="mo-row">
      <SiteButton
        kind="text"
        size="xsmall"
        className="mo-truncate"
        trailingIcon="keyboard_arrow_down"
        aria-haspopup="menu"
        aria-expanded={menu?.of === 'status'}
        disabled={busy}
        onClick={toggleMenu('status')}
      >
        <span className="mo-truncate">{line}</span>
      </SiteButton>
      {wide && again && (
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
      progress={saving ? { label: t.app.busy.saving } : undefined}
      back={{ href: back, label: collectionsFor(env.files).find((c) => c.id === list)!.label, guard: leaveTo }}
      actions={
        <>
          {wide ? (
            <SiteButton kind="text" disabled={!dirty || saving} onClick={() => void change()}>
              {t.common.save}
            </SiteButton>
          ) : (
            <>
              <SiteIconButton
                icon="save"
                label={t.common.save}
                aria-haspopup="menu"
                aria-expanded={menu?.of === 'save'}
                disabled={!dirty || saving}
                onClick={toggleMenu('save')}
              />
              <Menu {...menuProps('save', t.common.save)}>
                <MenuItem onClick={() => void change()}>{t.common.save}</MenuItem>
                <MenuItem onClick={() => void change(undefined, true)}>{t.common.saveAndClose}</MenuItem>
              </Menu>
            </>
          )}
          <SiteSplitButton
            label={say.publish}
            menuLabel={say.publishMenu}
            menuId={publishMenu}
            open={menu?.of === 'publish'}
            disabled={busy || (!dirty && opened?.status === 'published')}
            menuDisabled={busy}
            onMenu={toggleMenu('publish')}
            onClick={() => void change(publishPage)}
          />
          <Menu id={publishMenu} {...menuProps('publish', say.publishMenu)}>
            <MenuItem onClick={askTimes}>{say.schedule}</MenuItem>
          </Menu>
          <Menu {...menuProps('status', say.statusMenu)}>
            {!wide && again && <MenuItem onClick={again}>{t.cms.tryAgain}</MenuItem>}
            <MenuItem selected={opened?.status === 'draft'} onClick={opened?.status === 'draft' ? undefined : makeDraft}>
              {say.draft}
            </MenuItem>
            <MenuItem selected={opened?.status === 'scheduled'} onClick={askTimes}>
              {say.scheduled}
            </MenuItem>
            <MenuItem selected={live} onClick={live ? undefined : () => void change(publishPage)}>
              {say.live}
            </MenuItem>
          </Menu>
        </>
      }
    >
      {drawing.times ? (
        <PageFrame key={drawing.times} html={drawing.html} width={width} title={page!.name} onReady={setFrame}>
          {typing && typed && <TextToolbar selected={typed.selected} frame={frame!} typing={typing} />}
          {typing && typed?.picked && (
            <PostTopPopover
              key={typed.picked.mark}
              typed={typed}
              picked={typed.picked}
              record={byId.get(typed.image?.['@id'])}
              library={data!.libraryAlt}
              frame={frame!}
              typing={typing}
              pickImage={pickImage}
            />
          )}
        </PageFrame>
      ) : (
        <EmptyNote busy={!problem}>{problem || t.app.loading}</EmptyNote>
      )}
      <SiteToolbar
        label={t.common.pageTools}
        kind="docked"
        primary={<SiteIconButton icon="add" label={t.blocks.insert} kind="filled" shape="square" disabled />}
      >
        <SiteIconButton icon="format_list_bulleted" label={t.apps.blocks} disabled />
        <SiteIconButton icon="undo" label={t.text.undo} disabled={!typed?.canUndo} onClick={typing?.undo} />
        <SiteIconButton icon="redo" label={t.text.redo} disabled={!typed?.canRedo} onClick={typing?.redo} />
        <SiteIconButton icon="tune" label={t.common.parts.settings} disabled />
      </SiteToolbar>
      {picker}
      {scheduling && (
        <ScheduleDialog
          times={opened!.times ?? {}}
          live={live}
          text={(scheduling.groups ? say.scheduleText : say.scheduleFileText)(post, zoneName)}
          standard={isStandard()}
          publishOnly={!scheduling.groups}
          groups={scheduling.groups}
          onSave={(times: ChangedTimes) => void change((saved) => scheduleVersion(saved, times))}
          onClose={() => setScheduling(null)}
        />
      )}
    </Screen>
  );
}
