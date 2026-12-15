import List, { ListItem } from '@theme/ui/List';
import { leadingProps } from '@morphemecms/cms/src/standard/list/leading';
import { iconColorOf } from '@morphemecms/cms/src/iconColor';
import type { ListRow } from '@morphemecms/cms/src/standard/list/view';

export default function Rows({
  items,
  segmented,
  className,
  cut,
  oneColumn,
}: {
  items: ListRow[];
  segmented?: boolean;
  className?: string;
  cut?: number;
  oneColumn?: boolean;
}) {
  const withText = items.some((r) => r.text);
  return (
    <List
      kind={segmented ? 'segmented' : 'standard'}
      className={className ? `mo-block-list ${className}` : 'mo-block-list'}
      data-columns={oneColumn ? 'one' : undefined}
    >
      {items.map((r, i) => (
        <ListItem
          key={i}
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
