import { type Collection, byText, type Part } from '../../../schema';
import type { RepoFile } from '../../data/save/github';
import { isEntryPath } from '../../../../lib/ownList.mjs';
import { t } from '../../../i18n';
import { listsShown, blockParts, seoParts, appearance, partScreens, collectionsFor, icons } from '../../data/settings/site';
import { mediaOf, filesOf } from '../files/files';
import { STORE_ROUTE, INSTALLED_ROUTE } from '../../../store';
import { REDIRECTS_ROUTE } from '../../../Redirects';
import { CMS_ROUTE } from '../../../CmsPage';
import { ListItem } from '@theme/ui/List';
import { siteName } from '@site/editor';
import type { ReactNode } from 'react';
import Screen from '../../shell/Screen';
import { Group } from '../../../ui';

export const hrefOf = (c: Collection) => (c.kind === 'files' && c.files.length === 1 ? `#${c.files[0].file}` : `#list/${c.id}`);

const countOf = (c: Collection, files: RepoFile[]): number =>
  c.kind === 'files'
    ? c.files.length
    : files.filter((f) => f.path.startsWith(`${c.folder}/`) && (c.kind !== 'folder' || isEntryPath(f.path))).length;

export function partOf(id: string, files: RepoFile[]): { label: string; href: string; count: number | null } {
  const { parts } = t.common;
  if (id === 'company') return { label: parts.company, href: '#company', count: null };
  if (id === 'logo') return { label: parts.brand, href: '#company/logo', count: null };
  if (id === 'header') return { label: parts.header, href: '#global/header', count: null };
  if (id === 'menu') return { label: parts.menu, href: '#global/menu', count: null };
  if (id === 'promotions') return { label: parts.promotions, href: '#promotions', count: null };
  if (id === 'footer') return { label: parts.footer, href: '#global/footer', count: null };
  if (id === 'side-column') return { label: parts.sideColumn, href: '#global/side-column', count: null };
  if (id === 'colors') return { label: parts.styleColor, href: '#style/color', count: null };
  if (id.startsWith('style-')) {
    const page = id.slice('style-'.length);
    const label = {
      color: parts.styleColor,
      elevation: parts.styleElevation,
      icons: parts.styleIcons,
      motion: parts.motion,
      shape: parts.styleShape,
      spacing: parts.styleSpacing,
      typography: parts.styleTypography,
    }[page];
    if (label) return { label, href: `#style/${page}`, count: null };
  }
  if (id === 'lists') return { label: parts.lists, href: '#lists', count: listsShown(files).length };
  if (id === 'blocks') return { label: parts.blocks, href: '#blocks', count: blockParts.length };
  if (id === 'files') return { label: parts.media, href: '#files', count: mediaOf(files).length + filesOf(files).length };
  if (id === 'appearance') return { label: parts.appearance, href: '#appearance', count: null };
  if (id === 'block-settings') return { label: parts.blockSettings, href: '#block-settings', count: null };
  if (id === 'apps') return { label: parts.apps, href: '#apps', count: null };
  if (id === 'appstore') return { label: t.apps.store, href: `#${STORE_ROUTE}`, count: null };
  if (id.startsWith('installed-')) {
    const section = id.slice('installed-'.length) as keyof typeof t.apps.sections;
    return {
      label: t.apps.sections[section],
      href: section === 'themes' ? '#appearance/themes' : `#${INSTALLED_ROUTE}/${section}`,
      count: null,
    };
  }
  if (id === 'redirects') return { label: parts.redirects, href: `#${REDIRECTS_ROUTE}`, count: null };
  const seoPart = seoParts.find((p) => p.id === id);
  if (seoPart) return { label: seoPart.label, href: `#seo/${id}`, count: null };
  const appearanceLabel = {
    'theme-store': parts.themeStore,
    themes: parts.themes,
    motion: parts.motion,
  }[id];
  const appearancePart = appearanceLabel ?? appearance.find((p) => p.id === id)?.label;
  if (appearancePart) return { label: appearancePart, href: `#appearance/${id}`, count: null };
  for (const screen of partScreens) {
    const own = screen.parts.find((p) => p.id === id);
    if (own) return { label: own.label, href: own.href ?? `#${screen.id}/${id}`, count: null };
  }
  if (id === 'morpheme') return { label: parts.morpheme, href: `#${CMS_ROUTE}`, count: null };
  if (id === 'caching') return { label: parts.caching, href: '#developer/caching', count: null };
  if (id === 'components') return { label: parts.editorParts, href: '#developer/parts', count: null };
  if (id === 'developer') return { label: parts.caching, href: '#developer/caching', count: null };
  if (id === 'licenses') return { label: parts.licenses, href: '#licenses', count: null };
  if (id === 'assistants') return { label: parts.assistants, href: '#assistants', count: null };
  const screen = partScreens.find((s) => s.id === id);
  if (screen) return { label: screen.label, href: `#${id}`, count: null };
  if (id === 'seo') return { label: parts.seo, href: '#seo', count: null };
  const c = collectionsFor(files).find((x) => x.id === id)!;
  return { label: c.label, href: hrefOf(c), count: c.kind === 'files' && c.files.length === 1 ? null : countOf(c, files) };
}

export const partsIn = (ids: string[], files: RepoFile[]) =>
  ids.map((id) => ({ id, ...partOf(id, files) })).sort((a, b) => byText(a.label, b.label));

function PartRow({ id, label, href, count }: { id: string } & ReturnType<typeof partOf>) {
  const PartIcon = icons[id];
  return (
    <ListItem
      href={href}
      leadingIcon={PartIcon ? <PartIcon /> : 'checklist'}
      headline={label}
      trailingSupporting={count}
      trailingIcon="keyboard_arrow_right"
    />
  );
}

export function Parts({
  title,
  route,
  parts,
  back = { href: '#', label: siteName },
  children,
}: {
  title: string;
  route: string;
  parts: Part[];
  back?: { href: string; label: string };
  children?: ReactNode;
}) {
  return (
    <Screen title={title} wide back={back}>
      {children}
      <PartGroup route={route} parts={parts} />
    </Screen>
  );
}

export function PartGroup({ title, route, parts }: { title?: string; route: string; parts: Part[] }) {
  return (
    <Group title={title}>
      {parts.map((p) => (
        <ListItem
          key={p.id}
          href={p.href ?? `#${route}/${p.id}`}
          leadingIcon={<p.icon />}
          headline={p.label}
          trailingSupporting={p.detail}
          trailing={p.trailing}
          trailingIcon="keyboard_arrow_right"
        />
      ))}
    </Group>
  );
}

export function PartsOf({ title, ids, files, more }: { title: string; ids: string[]; files: RepoFile[]; more?: ReactNode }) {
  return (
    <Screen title={title} wide back={{ href: '#', label: siteName }}>
      <Group>
        {partsIn(ids, files).map((p) => (
          <PartRow key={p.id} {...p} />
        ))}
        {more}
      </Group>
    </Screen>
  );
}
