import type { PageRowView } from '@morphemecms/cms/src/standard/expand/view';
import Button from '@theme/ui/Button';
import Chip from '@theme/ui/Chip';

export default function PageRow(row: PageRowView) {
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
