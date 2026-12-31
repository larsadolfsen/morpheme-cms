import { factsOf } from '../../../lib/itemFacts.mjs';
import { siteLocale } from '../../i18n';
import { shownAt } from '../../images';
import type { Button } from '../../buttons';
import { libraryAltPart } from '../../imageAlt.mjs';
import { sharedIn } from '../../shared';
import type { ViewOf } from '../view';
import { editorRows } from '../rows/view';
import { withRows } from '../rows/rows.mjs';
import { maxRowsOf } from '../rows/maxRows.mjs';
import listShared from './shared';

export { cutAt, maxRowsOf } from '../rows/maxRows.mjs';
import { columnSpanOf, type ColumnSpanView } from '../columnSpan';

export type ListRow = {
  icon?: string;
  iconColor?: string;
  leading?: 'avatar' | 'square' | 'landscape';
  image?: { src: string; alt?: string };
  letter?: string;
  title: string;
  text?: string;
  href?: string;
  buttons?: Button[];
};
export type ListView = ColumnSpanView & {
  items: ListRow[];
  design?: 'segmented';
  max?: number;
  button?: { label: string; href?: string };
  showMore: string;
};

export const listSettings = (props: Record<string, any>): Pick<ListView, 'design' | 'max' | 'button'> => {
  const label = typeof props.button === 'string' ? props.button.trim() : '';
  return {
    design: props.design === 'segmented' ? 'segmented' : undefined,
    max: maxRowsOf(props.maxRows),
    button: label ? { label, href: props.buttonHref || undefined } : undefined,
  };
};

export type ListRowProps = Omit<Partial<ListRow>, 'image'> & {
  image?: string;
  alt?: string;
  itemType?: string;
  price?: number;
  priceCurrency?: string;
  unitText?: string;
  startDate?: string;
  location?: string;
  datePublished?: string;
  author?: string;
  totalTime?: string;
  recipeYield?: string | number;
  jobTitle?: string;
  jobLocation?: string;
  employmentType?: string;
  datePosted?: string;
  address?: string;
  telephone?: string;
};

const KINDS = ['avatar', 'square', 'landscape'] as const;

export const leadingOf = (
  row: ListRowProps,
  title: string,
  imageOf: (src: string) => { src: string; alt?: string },
): Pick<ListRow, 'leading' | 'image' | 'letter'> => {
  const leading = KINDS.find((k) => k === row.leading);
  if (!leading) return {};
  const src = typeof row.image === 'string' ? row.image.trim() : '';
  const alt = typeof row.alt === 'string' && row.alt.trim() ? { alt: row.alt.trim() } : {};
  const picture = src ? { ...imageOf(src), ...alt } : undefined;
  return {
    leading,
    ...(picture ? { image: picture } : {}),
    ...(!picture && leading === 'avatar' && title ? { letter: [...title][0]!.toUpperCase() } : {}),
  };
};

export const listOf = (
  props: Record<string, any>,
  titleOf: (href: string) => string | undefined,
  showMore: string = listShared.values.showMore as string,
  imageOf: (src: string) => { src: string; alt?: string } = (src) => ({ src }),
): ListView => ({
  ...columnSpanOf(props),
  ...listSettings(props),
  showMore,
  items: ((props.items ?? []) as ListRowProps[]).flatMap((row) => {
    const title = row.title?.trim() || (row.href ? titleOf(row.href) : undefined);
    if (!title && !(!row.href && row.text?.trim())) return [];
    const {
      image: _image,
      alt: _alt,
      leading: _leading,
      itemType,
      price: _price,
      priceCurrency: _currency,
      unitText: _unit,
      startDate: _start,
      location: _location,
      datePublished: _published,
      author: _author,
      totalTime: _totalTime,
      recipeYield: _recipeYield,
      jobTitle: _jobTitle,
      jobLocation: _jobLocation,
      employmentType: _employmentType,
      datePosted: _datePosted,
      address: _address,
      telephone: _telephone,
      ...rest
    } = row;
    const facts = factsOf(itemType, row, siteLocale);
    const lead = leadingOf({ ...row, leading: props.leading }, title ?? '', imageOf);
    const { icon: _icon, iconColor: _color, ...noIcon } = rest;
    const text = [rest.text, ...facts].filter(Boolean).join(' · ');
    return [{ ...(lead.leading ? noIcon : rest), title: title ?? '', ...(text ? { text } : {}), ...lead }];
  }),
});

export const viewOf: ViewOf<ListView> = (props, data) => {
  const byPath = new Map(data.site.pages.map((p) => [p.path, p.title]));
  return listOf(
    withRows(props, editorRows(props, data)),
    (href) => byPath.get(href),
    sharedIn(data.site, 'list', listShared.values).showMore,
    (src) => ({ src: shownAt(src), ...libraryAltPart(data.libraryAlt?.(src)) }),
  );
};
