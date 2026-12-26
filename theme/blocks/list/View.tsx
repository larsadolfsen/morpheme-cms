import ListButton from '@theme/blocks/ListButton';
import MoreRows from '@theme/blocks/MoreRows';
import { cutAt, type ListView, type ListRow } from '@morphemecms/cms/src/standard/list/view';
import { useInText } from '@morphemecms/cms/src/standard/view';
import { columnSpanStyle } from '@theme/blocks/columnSpan';
import List, { ListItem, listItemColumnSpan } from '@theme/ui/List';
import { leadingProps } from '@morphemecms/cms/src/standard/list/leading';
import { iconColorOf } from '@morphemecms/cms/src/iconColor';

export default function ListBlock({ view, headingId }: { view: ListView; headingId?: string }) {
  const inText = useInText() || undefined;
  const cut = cutAt(view.max, view.items.length);
  return (
    <>
      <MoreRows cut={cut} label={view.showMore} className={inText} after={<ListButton button={view.button} className={inText} />}>
        <Rows
          items={view.items}
          segmented={view.design === 'segmented'}
          className={inText}
          cut={cut}
          columnSpan={view.columnSpan ?? listItemColumnSpan}
          headingId={headingId}
        />
      </MoreRows>
    </>
  );
}

function Rows({
  items,
  segmented,
  className,
  cut,
  columnSpan,
  headingId,
}: {
  items: ListRow[];
  segmented?: boolean;
  className?: string;
  cut?: number;
  columnSpan: number | 'full';
  headingId?: string;
}) {
  const withText = items.some((r) => r.text);
  return (
    <List
      kind={segmented ? 'segmented' : 'standard'}
      className={['mo-block-list', columnSpan !== 'full' && 'mo-block-list--columns', className].filter(Boolean).join(' ')}
      aria-labelledby={headingId}
    >
      {items.map((r, i) => (
        <ListItem
          key={i}
          li={{ style: columnSpanStyle(columnSpan) }}
          href={r.href || undefined}
          leadingIcon={r.icon || undefined}
          {...leadingProps(r)}
          data-icon-color={r.icon ? iconColorOf(r.iconColor) : undefined}
          headline={r.title}
          supporting={withText ? (r.text ?? '') : undefined}
          trailingIcon={r.href ? 'keyboard_arrow_right' : undefined}
          {...(cut !== undefined && i >= cut ? { 'data-extra': '' } : {})}
        />
      ))}
    </List>
  );
}
