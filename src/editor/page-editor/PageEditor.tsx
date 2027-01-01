import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { Menu, MenuItem } from '@theme/ui/Menu';
import { config, standardPages, standardPaths } from '@site/editor';
import { blockIdsOf } from '../../../lib/blocks.mjs';
import { bodyOf, frontOf, heldBodyOf, isHeldRow } from '../../../lib/storage/markdownExport.mjs';
import { recordsIn } from '../../fileRecords.mjs';
import { t } from '../../i18n';
import { libraryAltOf } from '../../imageAlt.mjs';
import { documentHtml, pageDocument, partNodes, siteShell } from '../../pagePreview';
import { pageH1 } from '../../sections.mjs';
import { SiteButton, SiteIconButton, SiteToolbar } from '../../themeUi';
import { EmptyNote } from '../../ui';
import { PageFrame } from '../components/PageFrame';
import { TextToolbar } from '../components/TextToolbar';
import { ConflictError, openPage, publishPage, savePage, type OpenedPage } from '../data/save/github';
import { collectionsFor } from '../data/settings/site';
import { useFocusWhile } from '../hooks/focus';
import { useAtLeast } from '../hooks/useAtLeast';
import type { Env } from '../shell/App';
import { leaveTo, useUnsavedGuard } from '../shell/FormFrame';
import Screen from '../shell/Screen';
import { pressed } from '../shell/shortcuts';
import type { Typed, Typing } from './pageTyping';

const STATUS = {
  published: t.forms.versions.live,
  changed: t.forms.versions.waitingLine,
  scheduled: t.forms.versions.scheduled,
  draft: t.forms.versions.draft,
};

const onResize = (changed: () => void) => {
  addEventListener('resize', changed);
  return () => removeEventListener('resize', changed);
};

type Work = { is: 'ready'; close?: boolean } | { is: 'saving' } | { is: 'failed'; text: string; again?: () => void };

const rowsById = ({ rows = [] }: OpenedPage) => new Map(rows.map((row) => [row['@id'], row]));

function blockData({ url }: Record<string, any>, env: Env) {
  const records = recordsIn(env.files, config.fileRecords);
  const { lists, testimonials, site, relations } = env;
  return { lists, testimonials, site, relations, path: url, libraryAlt: (src: string) => libraryAltOf(records, src) };
}

async function frontendHtml(page: Record<string, any>, opened: OpenedPage, env: Env) {
  const paths = standardPaths(env.files.find((f) => f.path === config.standardPages)?.text);
  const addresses = (opened.shells ?? []).map((url) => standardPages.find((p) => paths[p.key] === url)?.at ?? url);
  if (opened.status === 'published') return documentHtml(await siteShell(addresses, 'body'));
  const byId = rowsById(opened);
  const { image, imageAlt, imageDecorative } = frontOf(page, byId, { slug: '' });
  const body = bodyOf(page, byId);
  const h1 = pageH1(body);
  return pageDocument({
    shell: addresses,
    heading: h1.heading ?? page.name,
    headingHtml: h1.html,
    post: page['@type'] === 'BlogPosting',
    image: image ? { src: image, alt: imageDecorative ? '' : (imageAlt ?? ''), decorative: imageDecorative === true } : null,
    body,
    data: blockData(page, env),
  });
}

export default function PageEditor({ url, env }: { url: string; env: Env }) {
  useFocusWhile(true);
  const [opened, setOpened] = useState<OpenedPage | null>(null);
  const [drawing, setDrawing] = useState({ html: '', times: 0 });
  const [problem, setProblem] = useState('');
  const [frame, setFrame] = useState<HTMLIFrameElement | null>(null);
  const [typing, setTyping] = useState<Typing | null>(null);
  const [typed, setTyped] = useState<Typed | null>(null);
  const [work, setWork] = useState<Work>({ is: 'ready' });
  const [saveMenu, setSaveMenu] = useState<HTMLElement | null>(null);
  const width = useSyncExternalStore(onResize, () => innerWidth);
  const wide = useAtLeast('medium');
  const nowTyped = useRef(typed);
  nowTyped.current = typed;
  const open = async (from: Typed | null = null) => {
    const found = await openPage(url);
    if (!found.page) throw new Error(t.preview.notHere);
    const html = await frontendHtml(found.page, found, env);
    if (from && (nowTyped.current?.name !== from.name || nowTyped.current.text !== from.text)) return;
    setOpened(found);
    setDrawing(({ times }) => ({ html, times: times + 1 }));
  };
  useEffect(() => {
    open().catch((e: Error) => setProblem(e.message));
  }, [url]);
  const page = opened?.page;
  useEffect(() => {
    if (!frame || !page) return;
    const byId = rowsById(opened);
    const data = blockData(page, env);
    const draw = (source: string) => partNodes(heldBodyOf(source, byId), data);
    const isPlaced = (id: string) => isHeldRow(byId.get(id));
    let left = false;
    let started: Typing | undefined;
    import('./pageTyping')
      .then(({ startTyping }) => startTyping(frame.contentDocument!, page, isPlaced, draw, setTyped))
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

  const list = page?.['@type'] === 'BlogPosting' ? 'blog' : 'pages';
  const back = `#list/${list}`;
  const dirty = !!typed && (typed.name !== page!.name || typed.text !== page!.text);
  const saving = work.is === 'saving';
  const changed = useRef(false);
  const change = async (action: 'save' | 'publish', close = false) => {
    if (saving || !page || !typed) return false;
    const { name, text } = typed;
    setWork({ is: 'saving' });
    try {
      let current = page;
      let copied = false;
      const keep = (saved: Awaited<ReturnType<typeof savePage>>) => {
        copied ||= `${blockIdsOf(saved.page)}` !== `${blockIdsOf({ text })}`;
        current = { ...saved.page, name, text };
        setOpened({ ...opened, page: current, status: saved.status });
        changed.current = true;
      };
      if (dirty) keep(await savePage({ ...page, name, text }));
      if (action === 'publish') keep(await publishPage(current));
      if (copied && !close) await open(typed).catch(() => {});
      setWork({ is: 'ready', close });
      return true;
    } catch (e) {
      const conflict = e instanceof ConflictError;
      const error = conflict ? e.message : t.common.notSaved((e as Error).message);
      setWork({ is: 'failed', text: error, again: conflict ? undefined : () => void latest.current(action, close) });
      env.notify({ text: error, error: true, kind: 'failed' });
      return false;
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
  useUnsavedGuard(dirty, () => change('save'));
  useEffect(() => {
    if (work.is === 'ready' && work.close) leaveTo(back);
  }, [work]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!pressed(e, 'Mod+S')) return;
      e.preventDefault();
      if (!e.repeat && !document.querySelector('dialog:modal')) void latest.current('save');
    };
    const places = [document, frame?.contentDocument];
    places.forEach((place) => place?.addEventListener('keydown', onKey));
    const closeMenu = () => setSaveMenu(null);
    frame?.contentDocument?.addEventListener('pointerdown', closeMenu);
    return () => {
      places.forEach((place) => place?.removeEventListener('keydown', onKey));
      frame?.contentDocument?.removeEventListener('pointerdown', closeMenu);
    };
  }, [frame]);

  const status =
    work.is === 'failed' ? (
      <span className="mo-row">
        <span className="mo-truncate">{work.text}</span>
        {work.again && (
          <SiteButton kind="text" size="xsmall" onClick={work.again}>
            {t.cms.tryAgain}
          </SiteButton>
        )}
      </span>
    ) : saving ? (
      t.app.busy.saving
    ) : dirty ? (
      t.app.notSavedYet
    ) : (
      opened?.status && STATUS[opened.status]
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
            <SiteButton kind="text" disabled={!dirty || saving} onClick={() => void change('save')}>
              {t.common.save}
            </SiteButton>
          ) : (
            <>
              <SiteIconButton
                icon="save"
                label={t.common.save}
                aria-haspopup="menu"
                aria-expanded={!!saveMenu}
                disabled={!dirty || saving}
                onClick={(e: MouseEvent<HTMLElement>) => setSaveMenu(saveMenu ? null : e.currentTarget)}
              />
              <Menu anchor={saveMenu} label={t.common.save} onClose={() => setSaveMenu(null)}>
                <MenuItem onClick={() => void change('save')}>{t.common.save}</MenuItem>
                <MenuItem onClick={() => void change('save', true)}>{t.common.saveAndClose}</MenuItem>
              </Menu>
            </>
          )}
          <SiteButton disabled={!typed || saving || (!dirty && opened?.status === 'published')} onClick={() => void change('publish')}>
            {t.forms.versions.publish}
          </SiteButton>
        </>
      }
    >
      {drawing.times ? (
        <PageFrame key={drawing.times} html={drawing.html} width={width} title={page!.name} onReady={setFrame}>
          {typing && typed && <TextToolbar selected={typed.selected} frame={frame!} typing={typing} />}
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
    </Screen>
  );
}
