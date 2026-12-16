import { siteT } from '@morphemecms/cms/src/i18n';
import type { TestimonialView } from '@morphemecms/cms/src/standard/testimonials/view';
import { useOnSite } from '@morphemecms/cms/src/standard/view';
import Chip from '@theme/ui/Chip';
import RowList, { ListItem } from '@theme/ui/List';

const say = siteT.blocks.testimonials;

export default function List({
  testimonials,
  filters,
  className,
  oneColumn,
}: {
  testimonials: TestimonialView[];
  filters: { slug: string; name: string }[];
  className?: string;
  oneColumn?: boolean;
}) {
  const onSite = useOnSite();
  if (testimonials.length === 0 && !onSite) return <p className="mo-block-testimonials__empty">{say.none}</p>;
  return (
    <div className={className ? `mo-block-testimonials ${className}` : 'mo-block-testimonials'} data-testimonial-filter="">
      {filters.length > 1 && (
        <div className="mo-block-testimonials__filters" role="group" aria-label={say.filterLabel} hidden={onSite} data-filters="">
          <Chip kind="filter" label={say.filterAll} selected data-tag="" />
          {filters.map((tag) => (
            <Chip key={tag.slug} kind="filter" label={tag.name} data-tag={tag.slug} />
          ))}
        </div>
      )}
      <RowList className="mo-block-testimonials__testimonial-rows" data-columns={oneColumn ? 'one' : undefined}>
        {testimonials.map((t) => (
          <ListItem
            key={t.slug}
            id={t.anchor}
            data-tags={t.categories.join(' ')}
            leadingAvatar={t.image ? { src: t.image.src } : ([...t.name.trim()][0]?.toLocaleUpperCase() ?? '')}
            subhead={t.context || undefined}
            headline={t.name}
            supporting={t.quote.join(' ')}
            lines={t.context ? 3 : 2}
            trailingSupporting={t.tags.length ? t.tags.map((tag) => tag.name).join(', ') : undefined}
          />
        ))}
      </RowList>
    </div>
  );
}
