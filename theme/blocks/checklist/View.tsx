import type { ChecklistView } from '@morphemecms/cms/src/standard/checklist/view';
import { useInText } from '@morphemecms/cms/src/standard/view';
import List, { ListItem } from '@theme/ui/List';

export default function Checklist({ view, headingId }: { view: ChecklistView; headingId?: string }) {
  return (
    <>
      <Checks items={view.items} className={useInText() || 'mo-is-in-text'} headingId={headingId} />
    </>
  );
}

function Checks({ items, className, headingId }: { items: string[]; className?: string; headingId?: string }) {
  return (
    <List dividers="none" aria-labelledby={headingId} className={className ? `mo-block-checklist ${className}` : 'mo-block-checklist'}>
      {items.map((text, i) => (
        <ListItem key={i} leadingIcon="check" headline={text} />
      ))}
    </List>
  );
}
