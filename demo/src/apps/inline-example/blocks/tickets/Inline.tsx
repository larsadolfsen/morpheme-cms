import { InlineItems, type InlineViewProps } from '@morphemecms/cms/src/inline';
import List, { ListItem } from '@theme/ui/List';

export default function Inline({ items, active, focus, onChange }: InlineViewProps) {
  return (
    <InlineItems
      items={items}
      active={active}
      focus={focus}
      fields={['item.name', 'item.description']}
      add="Add ticket"
      onChange={onChange}
      wrap={(rows) => <List className="mo-editor-inline-list">{rows}</List>}
      renderItem={({ index: i, here, next, field }) => (
        <ListItem
          key={i}
          role="group"
          data-row={i}
          aria-current={here ? 'true' : undefined}
          aria-label={next ? 'New ticket' : `Ticket ${i + 1} of ${items.length}`}
          className={['mo-editor-inline-list-row', here && 'mo-editor-inline-list-row-active', next && 'mo-editor-inline-list-row-next']
            .filter(Boolean)
            .join(' ')}
          headline={field('item.name', 'Heading', next ? 'New ticket' : 'Heading')}
          supporting={here || items[i]?.item?.description ? field('item.description', 'Text', 'Text') : undefined}
        />
      )}
    />
  );
}
