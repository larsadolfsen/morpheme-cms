import { Svg } from '@morphemecms/cms/src/icon';
import { siteT } from '@morphemecms/cms/src/i18n';
import type { CarouselItem, CarouselView } from '@morphemecms/cms/src/standard/carousel/view';
import { Link, useInText } from '@morphemecms/cms/src/standard/view';
import Buttons from '@theme/blocks/Buttons';
import { loadingOf, sizesOf } from '@theme/blocks/carousel/logic.mjs';
import Video from '@theme/ui/Video';
import Button from '@theme/ui/Button';
import Card, { CardMedia as MediaBox, cardKinds, type CardKind } from '@theme/ui/Card';
import Carousel from '@theme/ui/Carousel';
import { aspectOf } from '@theme/ui/carouselLayout';
import IconButton from '@theme/ui/IconButton';
import AppBar from '@theme/ui/AppBar';
import Lightbox from '@theme/ui/Lightbox';
import ImageFrame from '@theme/ui/ImageFrame';

const cutStyle = ([x, y, w]: number[]) => ({
  width: `${Math.round((100 / w) * 100 * 100) / 100}%`,
  height: 'auto',
  maxWidth: 'none',
  objectFit: 'fill' as const,
  transform: `translate(${-Math.round(x * 10) / 10}%, ${-Math.round(y * 10) / 10}%)`,
});

const widen = (img: HTMLImageElement) => {
  if (!img.naturalWidth || !img.naturalHeight) return;
  const item = img.closest<HTMLElement>('[data-carousel-item]');
  item?.style.setProperty('--mo-comp-carousel-item-aspect', String(aspectOf(img.naturalWidth / img.naturalHeight)));
  const row = item?.closest<HTMLElement>('[data-carousel-items]');
  if (row)
    row.style.setProperty(
      '--mo-comp-carousel-widest',
      String(
        Math.max(
          1,
          ...[...row.querySelectorAll<HTMLElement>('[data-carousel-item]')].map(
            (li) => Number(li.style.getPropertyValue('--mo-comp-carousel-item-aspect')) || 1,
          ),
        ),
      ),
    );
};

function Picture({
  item,
  cut,
  layout,
  rank,
  onSize,
}: {
  item: CarouselItem;
  cut: boolean;
  layout: CarouselView['layout'];
  rank: number;
  onSize?: (img: HTMLImageElement) => void;
}) {
  const image = item.image!;
  const crop = image.crop && cut ? image.crop : undefined;
  return (
    <ImageFrame width={image.width} height={image.height} sized={crop ? false : undefined} style={crop ? { blockSize: '100%' } : undefined}>
      <img
        style={crop ? cutStyle(crop) : undefined}
        src={image.src}
        srcSet={image.srcset}
        sizes={image.srcset ? sizesOf(layout, { crop: crop?.[2] }) : undefined}
        width={image.width}
        height={image.height}
        alt={image.alt ?? ''}
        {...loadingOf(rank)}
        decoding="async"
        data-mo-hero={item.href ? '' : undefined}
        onLoad={onSize ? (e) => onSize(e.currentTarget) : undefined}
      />
    </ImageFrame>
  );
}

export default function CarouselBlock({ view, headingId }: { view: CarouselView; headingId?: string }) {
  const say = siteT.blocks.carousel;
  const { layout, header, items, more, top } = view;
  const rankOf = (i: number) => (top ? items.slice(0, i).filter((item) => item.media === 'image' && item.image).length : -1);
  const type: CardKind = cardKinds.find((k) => k === view.design) ?? 'outlined';
  const colored = type === 'filled' && view.color ? `mo-block-carousel__${view.color} mo-is-colored` : undefined;
  const hasCards = items.some((item) => item.card);
  const viewable = items.some(
    (item) => !item.card && !item.href && ((item.media === 'image' && item.image?.src) || (item.media === 'video' && item.video?.player)),
  );

  const cardOf = (item: CarouselItem, i: number) => {
    const media =
      item.media === 'image' && item.image ? (
        <MediaBox ratio={ratioOf(item.ratio)}>
          <Picture item={item} cut layout={layout} rank={rankOf(i)} />
        </MediaBox>
      ) : item.media === 'video' && item.video ? (
        <Video {...item.video} />
      ) : undefined;
    const parts = {
      kind: type,
      className: 'mo-block-carousel__card',
      media,
      icon:
        item.media === 'icon' && item.icon ? (
          <Svg name={item.icon} size={24} className="mo-block-carousel__card-icon" iconColor={item.iconColor} />
        ) : undefined,
      headline: item.title,
      subhead: item.subhead || undefined,
      supporting: item.text || undefined,
    };
    return item.href ? (
      <Card {...parts} href={item.href}>
        <span className="mo-block-carousel__card-more">
          {more}
          <Svg name="arrow_forward" size={18} />
        </span>
      </Card>
    ) : (
      <Card {...parts} actions={item.buttons.length > 0 ? <Buttons buttons={item.buttons} /> : undefined} divider={item.divider} />
    );
  };

  const plainOf = (item: CarouselItem, i: number) => {
    const image = item.media === 'image' && item.image;
    const video = item.media === 'video' && item.video;
    const labelled = !!(item.title || item.subhead || item.text || item.href);
    const body = (
      <>
        {image && (
          <span className="mo-block-carousel__item-media">
            <Picture
              item={item}
              cut={false}
              layout={layout}
              rank={rankOf(i)}
              onSize={layout === 'multi-aspect-ratio' && item.aspect === undefined ? widen : undefined}
            />
          </span>
        )}
        {video && (
          <span className="mo-block-carousel__item-media">
            <Video {...video} titleHidden={labelled} />
          </span>
        )}
        {item.media === 'icon' && item.icon && (
          <Svg name={item.icon} size={28} className="mo-block-carousel__item-icon" iconColor={item.iconColor} />
        )}
        {labelled && (
          <span className="mo-block-carousel__item-label" data-carousel-fade="0.5 8" data-carousel-inset="1rem">
            <span className="mo-block-carousel__item-title" data-carousel-fade="0.1 10">
              {item.title}
            </span>
            {item.subhead && <span className="mo-block-carousel__item-subhead">{item.subhead}</span>}
            {item.text && <span className="mo-block-carousel__item-text">{item.text}</span>}
            {item.href && <span className="mo-visually-hidden">{more}</span>}
          </span>
        )}
      </>
    );
    const own = ['mo-block-carousel__item', !image && !video && 'mo-has-no-media'].filter(Boolean).join(' ');
    if (item.href)
      return (
        <Link href={item.href} className={own}>
          {body}
        </Link>
      );
    const tap =
      image && image.src
        ? { 'data-carousel-image': '', 'data-caption': item.title || undefined }
        : video && video.player
          ? { 'data-carousel-video': video.player, 'data-title': video.title, 'data-aspect': item.aspect }
          : {};
    return (
      <div className={own} {...tap}>
        {body}
      </div>
    );
  };

  return (
    <div
      className={['mo-block-carousel', header && 'mo-has-header', hasCards && 'mo-has-cards', colored, useInText()]
        .filter(Boolean)
        .join(' ')}
      data-carousel-block=""
    >
      <AppBar
        kind="small"
        className="mo-block-carousel__bar"
        leading={<IconButton icon="arrow_back" label={siteT.common.back} data-carousel-back="" />}
        headline={header || say.showAll}
        data-carousel-bar=""
      />
      {header && (
        <div className="mo-block-carousel__header">
          <span className="mo-block-carousel__heading">{header}</span>
          <IconButton
            icon="arrow_forward"
            label={say.showAllOf(header)}
            className="mo-block-carousel__arrow"
            data-carousel-show-all=""
            data-carousel-arrow=""
          />
        </div>
      )}
      <Carousel
        layout={layout === 'hero-center' ? 'hero' : layout}
        alignment={layout === 'hero-center' ? 'center' : 'start'}
        label={header || say.carousel}
        labelledBy={headingId}
        roleDescription={say.carousel}
        previousLabel={say.previousItems}
        nextLabel={say.nextItems}
        itemsFocusable
        itemRoleDescription={say.slide}
        items={items.map((item, i) => ({
          key: String(i),
          label: say.slideOf(i + 1, items.length),
          content: item.card ? cardOf(item, i) : plainOf(item, i),
          ...(layout === 'multi-aspect-ratio' ? { aspect: item.aspect } : {}),
          focusable: !item.href && item.buttons.length === 0,
        }))}
      />
      {viewable && (
        <Lightbox
          label={say.viewer}
          closeLabel={say.close}
          previousLabel={say.previous}
          nextLabel={say.next}
          zoomInLabel={say.zoomIn}
          zoomOutLabel={say.zoomOut}
          data-position={say.position}
        />
      )}
      {!header && (
        <div className="mo-block-carousel__show-all">
          <Button kind="text" data-carousel-show-all="">
            {say.showAll}
          </Button>
        </div>
      )}
    </div>
  );
}

export function ratioOf(ratio?: string) {
  const [w, h] = ratio ? ratio.split(':').map(Number) : [3, 2];
  return w && h ? w / h : 3 / 2;
}
