import { useId } from 'react';
import PageRow from '@theme/blocks/expand/PageRow';
import { leadingProps } from '@morphemecms/cms/src/standard/list/leading';
import { Svg } from '@morphemecms/cms/src/icon';
import Button from '@theme/ui/Button';
import List, { ListItem } from '@theme/ui/List';
import type { AccordionRow } from '@morphemecms/cms/src/standard/expand/view';

export default function Accordion({
  rows,
  group,
  several,
  cut,
  oneColumn,
  segmented,
}: {
  rows: AccordionRow[];
  group?: string;
  several?: boolean;
  cut?: number;
  oneColumn?: boolean;
  segmented?: boolean;
}) {
  const own = useId();
  return (
    <List
      expand
      className={segmented ? 'mo-block-accordion mo-block-accordion__segmented' : 'mo-block-accordion'}
      data-columns={oneColumn ? 'one' : undefined}
    >
      {rows.map((row, i) => (
        <ListItem
          key={i}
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
