import { siteT } from '../../i18n';
import { oneLine } from '../../../lib/one-line.mjs';
import { markdownNow } from '../../../lib/markdown';
import { sharedIn } from '../../shared';
import listShared from '../list/shared';

export { cutAt, maxRowsOf } from '../rows/maxRows.mjs';
import { buttonViewOf, type Button, type ButtonView } from '../../buttons';
import type { ViewOf } from '../view';
import { editorRows } from '../rows/view';
import { withRows } from '../rows/rows.mjs';
import { columnSpanOf, type ColumnSpanView } from '../columnSpan';
import { leadingOf, listSettings, type ListRow, type ListRowProps, type ListView } from '../list/view';
import { shownAt } from '../../images';
import { libraryAltPart } from '../../imageAlt.mjs';
import { iconColorOf } from '../../iconColor';

export type FoldRow = {
  label: string;
  html: string;
  icon?: string;
  iconColor?: string;
  leading?: ListRow['leading'];
  image?: ListRow['image'];
  letter?: string;
  href?: string;
  link?: string;
  buttons?: ButtonView[];
};

export type PageRowView = { label: string; text: string; href: string; link: string; more?: { label: string; href: string }[] };

export type AccordionRow = FoldRow | { label: string; page: PageRowView };

export type ExpandView = ColumnSpanView &
  Pick<ListView, 'design' | 'max' | 'button' | 'showMore'> & {
    group?: string;
    several: boolean;
    items: ListRow[];
    rows: FoldRow[];
  };

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const paragraphs = (text: string) =>
  text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${oneLine(escape(p))}</p>`)
    .join('');

export const rowButtons = (row?: { buttons?: Button[] }) => (row?.buttons ?? []).filter((b) => b.label?.trim() && (b.href || b.copyText));

const isKind = (leading: unknown) => leading === 'avatar' || leading === 'square' || leading === 'landscape';

export const expandOf = (
  props: Record<string, any>,
  showMore: string = listShared.values.showMore as string,
  imageOf: (src: string) => { src: string; alt?: string } = (src) => ({ src }),
  htmlOf: (text: string) => string = paragraphs,
): ExpandView => {
  const items = ((props.items ?? []) as ListRowProps[]).map((r) => ({ ...r, leading: props.leading })) as ListRow[];
  return {
    ...columnSpanOf(props),
    ...listSettings(props),
    several: props.only === false,
    items,
    rows: items.map((r) => ({
      label: r.title,
      html: htmlOf(r.text ?? ''),
      ...leadingOf(r as ListRowProps, r.title ?? '', imageOf),
      icon: !isKind(r.leading) && r.icon ? r.icon : undefined,
      iconColor: !isKind(r.leading) && r.icon ? iconColorOf(r.iconColor) : undefined,
      href: r.href || undefined,
      link: r.href ? siteT.blocks.expand.readMore : undefined,
    })),
    showMore,
  };
};

export const viewOf: ViewOf<ExpandView> = (props, data) => {
  const view = expandOf(
    withRows(props, editorRows(props, data)),
    sharedIn(data.site, 'list', listShared.values).showMore,
    (src) => ({
      src: shownAt(src),
      ...libraryAltPart(data.libraryAlt?.(src)),
    }),
    markdownNow,
  );
  return {
    ...view,
    rows: view.rows.map((r, i) => ({
      ...r,
      html: !r.html && r.href ? `<p>${siteT.blocks.expand.opening}</p>` : r.html,
      buttons: rowButtons(view.items[i]).map((b) => buttonViewOf(b, data)),
    })),
  };
};
