import Card, { CardMedia } from '@theme/ui/Card';
import Chip from '@theme/ui/Chip';
import ChipSet from '@theme/ui/ChipSet';
import Lightbox from '@theme/ui/Lightbox';
import type { GridImage, ImageGridView } from '@morphemecms/cms/src/standard/imagegrid/view';
import { previewStyle, useInText } from '@morphemecms/cms/src/standard/view';
import ImageFrame from '@theme/ui/ImageFrame';

const FIRST_ROW = 4;

const sizesOf = (columns?: string) =>
  columns
    ? `(min-width: 37.5rem) ${Math.round(100 / Number(columns))}vw, 50vw`
    : '(min-width: 75rem) 25vw, (min-width: 37.5rem) 33vw, 50vw';

function Picture({ image, index, sizes }: { image: GridImage; index: number; sizes: string }) {
  const first = index < FIRST_ROW;
  return (
    <CardMedia ratio={image.width && image.height ? image.width / image.height : undefined}>
      <ImageFrame width={image.width} height={image.height}>
        <picture>
          <img
            src={image.src}
            srcSet={image.srcset}
            sizes={image.srcset ? sizes : undefined}
            width={image.width}
            height={image.height}
            alt={image.alt}
            style={previewStyle(image.placeholder)}
            loading={first ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={index === 0 ? 'high' : undefined}
          />
        </picture>
      </ImageFrame>
    </CardMedia>
  );
}

function linesOf(image: GridImage, view: ImageGridView) {
  const names = new Map(view.tags.map((tag) => [tag.slug, tag.name]));
  const subhead = [
    view.show.credit ? image.credit : undefined,
    view.show.tags ? image.tags.map((slug) => names.get(slug) ?? slug).join(' · ') : undefined,
  ]
    .filter(Boolean)
    .join(' · ');
  return { subhead: subhead || undefined, supporting: (view.show.caption ? image.caption : undefined) || undefined };
}

export default function ImageGrid({ view }: { view: ImageGridView }) {
  const sizes = sizesOf(view.columns);
  return (
    <>
      <div
        className={['mo-block-imagegrid', useInText()].filter(Boolean).join(' ')}
        data-imagegrid=""
        data-start={view.start.join(',')}
        data-open={view.open ? '' : undefined}
      >
        {view.filter && (
          <div className="mo-block-imagegrid__filter" data-imagegrid-filter="" hidden>
            <ChipSet label={view.texts.filter}>
              {view.tags.map((tag) => (
                <Chip key={tag.slug} kind="filter" label={tag.name} data-tag={tag.slug} selected={view.start.includes(tag.slug)} />
              ))}
            </ChipSet>
            <button type="button" className="mo-block-imagegrid__clear" data-imagegrid-clear="" hidden>
              {view.texts.clear}
            </button>
          </div>
        )}
        <p className="mo-block-imagegrid__count" data-imagegrid-count="" data-template={view.texts.count} aria-live="polite" />
        <ul className="mo-staggered-grid mo-block-imagegrid__grid" data-columns={view.columns}>
          {view.images.map((image, i) => (
            <li key={image.src} data-tags={image.tags.join(',')} data-index={i} data-caption={image.caption}>
              {view.open ? (
                <Card
                  href={image.src}
                  aria-label={image.alt ? undefined : image.caption || view.texts.linkName}
                  kind={view.card}
                  media={<Picture image={image} index={i} sizes={sizes} />}
                  {...linesOf(image, view)}
                  data-image=""
                />
              ) : (
                <Card kind={view.card} media={<Picture image={image} index={i} sizes={sizes} />} {...linesOf(image, view)} data-image="" />
              )}
            </li>
          ))}
        </ul>
        <p className="mo-block-imagegrid__empty" data-imagegrid-empty="" hidden>
          {view.texts.empty}
        </p>
        {view.open && (
          <Lightbox
            label={view.texts.viewer}
            closeLabel={view.texts.close}
            previousLabel={view.texts.previous}
            nextLabel={view.texts.next}
            zoomInLabel={view.texts.zoomIn}
            zoomOutLabel={view.texts.zoomOut}
            data-position={view.texts.position}
          />
        )}
      </div>
    </>
  );
}
