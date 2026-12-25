import { useEffect, useState, useSyncExternalStore } from 'react';
import { config, standardPaths } from '@site/editor';
import { bodyOf, frontOf } from '../../../lib/storage/markdownExport.mjs';
import { recordsIn } from '../../fileRecords.mjs';
import { t } from '../../i18n';
import { libraryAltOf } from '../../imageAlt.mjs';
import { pageDocument, siteShell } from '../../pagePreview';
import { pageH1 } from '../../sections.mjs';
import { SiteIconButton, SiteToolbar } from '../../themeUi';
import { EmptyNote } from '../../ui';
import { PageFrame } from '../components/PageFrame';
import { openPage, type OpenedPage } from '../data/save/github';
import { collectionsFor } from '../data/settings/site';
import { useFocusWhile } from '../hooks/focus';
import type { Env } from '../shell/App';
import Screen from '../shell/Screen';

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

async function frontendHtml(page: Record<string, any>, { rows = [], status, others = [] }: OpenedPage, env: Env) {
  const paths = standardPaths(env.files.find((f) => f.path === config.standardPages)?.text);
  const shownAt = (url: string) => (url === paths.front ? '/' : url === paths.blog ? '/blog/' : url);
  const address = shownAt(page.url);
  if (status === 'published') return `<!doctype html>\n${(await siteShell(address, 'body')).documentElement.outerHTML}`;
  const byId = new Map(rows.map((row) => [row['@id'], row]));
  const { image, imageAlt, imageDecorative } = frontOf(page, byId, { slug: '' });
  const body = bodyOf(page, byId);
  const h1 = pageH1(body);
  const records = recordsIn(env.files, config.fileRecords);
  return pageDocument({
    shell: status === 'changed' ? address : others.map(shownAt),
    heading: h1.heading ?? page.name,
    headingHtml: h1.html,
    post: page['@type'] === 'BlogPosting',
    image: image ? { src: image, alt: imageDecorative ? '' : (imageAlt ?? ''), decorative: imageDecorative === true } : null,
    body,
    data: {
      lists: env.lists,
      testimonials: env.testimonials,
      site: env.site,
      relations: env.relations,
      path: page.url,
      libraryAlt: (src: string) => libraryAltOf(records, src),
    },
  });
}

export default function PageEditor({ url, env }: { url: string; env: Env }) {
  useFocusWhile(true);
  const [opened, setOpened] = useState<OpenedPage | null>(null);
  const [html, setHtml] = useState('');
  const [problem, setProblem] = useState('');
  const width = useSyncExternalStore(onResize, () => innerWidth);
  useEffect(() => {
    openPage(url)
      .then(async (found) => {
        if (!found.page) throw new Error(t.preview.notHere);
        setOpened(found);
        setHtml(await frontendHtml(found.page, found, env));
      })
      .catch((e: Error) => setProblem(e.message));
  }, [url]);
  const page = opened?.page;
  const list = page?.['@type'] === 'BlogPosting' ? 'blog' : 'pages';
  return (
    <Screen
      full
      appBar="Static"
      title={page?.name ?? url}
      status={opened?.status && STATUS[opened.status]}
      back={{ href: `#list/${list}`, label: collectionsFor(env.files).find((c) => c.id === list)!.label }}
    >
      {html ? (
        <PageFrame html={html} width={width} title={page!.name} />
      ) : (
        <EmptyNote busy={!problem}>{problem || t.app.loading}</EmptyNote>
      )}
      <SiteToolbar
        label={t.common.pageTools}
        kind="docked"
        primary={<SiteIconButton icon="add" label={t.blocks.insert} kind="filled" shape="square" disabled />}
      >
        <SiteIconButton icon="format_list_bulleted" label={t.apps.blocks} disabled />
        <SiteIconButton icon="undo" label={t.text.undo} disabled />
        <SiteIconButton icon="redo" label={t.text.redo} disabled />
        <SiteIconButton icon="tune" label={t.common.parts.settings} disabled />
      </SiteToolbar>
    </Screen>
  );
}
