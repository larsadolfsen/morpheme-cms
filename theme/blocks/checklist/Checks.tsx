import List, { ListItem } from '@theme/ui/List';

export default function Checks({ items, className }: { items: string[]; className?: string }) {
  return (
    <List dividers="none" className={className ? `mo-block-checklist ${className}` : 'mo-block-checklist'}>
      {items.map((text, i) => (
        <ListItem key={i} leadingIcon="check" headline={text} />
      ))}
    </List>
  );
}
