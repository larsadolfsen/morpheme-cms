import ListButton from '@theme/blocks/ListButton';
import MoreRows from '@theme/blocks/MoreRows';
import { type ExpandView, cutAt, type AccordionRow, type PageRowView } from '@morphemecms/cms/src/standard/expand/view';
import { useInText } from '@morphemecms/cms/src/standard/view';
import { useId } from 'react';
import { leadingProps } from '@morphemecms/cms/src/standard/list/leading';
import { Svg } from '@morphemecms/cms/src/icon';
import Button from '@theme/ui/Button';
import { columnSpanStyle } from '@theme/blocks/columnSpan';
import List, { ListItem, expandableListItemColumnSpan } from '@theme/ui/List';
import Chip from '@theme/ui/Chip';

export default function Expand({ view, headingId }: { view: ExpandView; headingId?: string }) {
  const inText = useInText() || undefined;
  const cut = cutAt(view.max, view.rows.length);
  return (
    <>
      <MoreRows cut={cut} label={view.showMore} className={inText} after={<ListButton button={view.button} className={inText} />}>
        <div className={inText}>
          <Accordion
            rows={view.rows}
            group={view.group}
            several={view.several}
            cut={cut}
            columnSpan={view.columnSpan ?? expandableListItemColumnSpan}
            segmented={view.design === 'segmented'}
            headingId={headingId}
          />
        </div>
      </MoreRows>
    </>
  );
}

function Accordion({
  rows,
  group,
  several,
  cut,
  columnSpan,
  segmented,
  headingId,
}: {
  rows: AccordionRow[];
  group?: string;
  several?: boolean;
  cut?: number;
  columnSpan: number | 'full';
  segmented?: boolean;
  headingId?: string;
}) {
  const own = useId();
  return (
    <List
      expand
      className={['mo-block-accordion', columnSpan !== 'full' && 'mo-block-accordion--columns', segmented && 'mo-is-segmented']
        .filter(Boolean)
        .join(' ')}
      aria-labelledby={headingId}
    >
      {rows.map((row, i) => (
        <ListItem
          key={i}
          li={{ style: columnSpanStyle(columnSpan) }}
          expand
          expandName={several ? undefined : (group ?? own)}
          expandProps={{
            ...(cut !== undefined && i >= cut ? { 'data-extra': '' } : {}),
            ...(cut !== undefined && i === cut - 1 ? { 'data-edge': '' } : {}),
          }}
          leading={
            'icon' in row && row.icon ? (
              <Svg
                name={row.icon}
                size={24}
                className="mo-block-accordion__lead"
                iconColor={'iconColor' in row ? String(row.iconColor ?? '') || undefined : undefined}
              />
            ) : undefined
          }
          {...('leading' in row ? leadingProps(row) : {})}
          headline={row.label}
        >
          {'html' in row ? (
            <>
              {row.html && <div className="mo-block-accordion__answer" dangerouslySetInnerHTML={{ __html: row.html }} />}
              {(row.href && row.link) || ('buttons' in row && row.buttons) ? (
                <div className="mo-block-accordion__row-links">
                  {row.href && row.link && (
                    <Button kind="text" href={row.href}>
                      {row.link}
                    </Button>
                  )}
                  {'buttons' in row &&
                    row.buttons?.map((b, n) => (
                      <Button key={n} kind="text" href={b.href}>
                        {b.label}
                      </Button>
                    ))}
                </div>
              ) : null}
            </>
          ) : (
            <PageRow {...row.page} />
          )}
        </ListItem>
      ))}
    </List>
  );
}

function PageRow(row: PageRowView) {
  return (
    <>
      <p className="mo-block-accordion__row-text">{row.text}</p>
      <div className="mo-block-accordion__row-links">
        <Button kind="text" href={row.href}>
          {row.link}
        </Button>
        {row.more?.map((m) => (
          <Chip key={m.href} href={m.href} label={m.label} />
        ))}
      </div>
    </>
  );
}
