import { Svg } from '@morphemecms/cms/src/icon';
import { siteT } from '@morphemecms/cms/src/i18n';
import type { CarouselItem as Item, CarouselView } from '@morphemecms/cms/src/standard/carousel/view';
import { useInText } from '@morphemecms/cms/src/standard/view';
import Buttons from '@theme/blocks/Buttons';
import { loadingOf, sizesOf } from '@theme/blocks/carousel/logic.mjs';
import Video from '@theme/ui/Video';
import Card, { CardMedia as MediaBox, cardKinds, type CardKind } from '@theme/ui/Card';
import Carousel, { CarouselFrame, CarouselItem } from '@theme/ui/Carousel';
import { aspectOf } from '@theme/ui/carouselLayout';
import Lightbox from '@theme/ui/Lightbox';
import Image from '@theme/ui/Image';

/** Gives a photo's item the shape of the photo. The last argument has the photo's size. */
export const widen = (img: HTMLImageElement, { naturalWidth, naturalHeight } = img) => {
  if (!naturalWidth || !naturalHeight) return;
  const item = img.closest<HTMLElement>('[data-carousel-item]');
  item?.style.setProperty('--mo-comp-carousel-item-aspect', String(aspectOf(naturalWidth / naturalHeight)));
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
  item: Item;
  cut: boolean;
  layout: CarouselView['layout'];
  rank: number;
  onSize?: (img: HTMLImageElement) => void;
}) {
  const image = cut ? item.image! : { ...item.image!, crop: undefined };
  return (
    <Image
      image={image}
      sizes={sizesOf(layout, { crop: image.crop?.[2] })}
      hero={Boolean(item.href)}
      onLoad={onSize && ((e) => onSize(e.currentTarget))}
      {...loadingOf(rank)}
    />
  );
}

export default function CarouselBlock({ view, headingId }: { view: CarouselView; headingId?: string }) {
  const say = siteT.blocks.carousel;
  const { layout, header, items, more, top } = view;
  const rankOf = (i: number) => (top ? items.slice(0, i).filter((item) => item.media === 'image' && item.image).length : -1);
  const type: CardKind = cardKinds.find((k) => k === view.design) ?? 'outlined';
  const colored = type === 'filled' && view.color ? `mo-block-carousel__${view.color} mo-is-colored` : undefined;
  const viewable = items.some(
    (item) => !item.card && !item.href && ((item.media === 'image' && item.image?.src) || (item.media === 'video' && item.video?.player)),
  );

  const cardOf = (item: Item, i: number) => {
    const media =
      item.media === 'image' && item.image ? (
        <MediaBox kind={type} ratio={ratioOf(item.ratio)}>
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
        {more && (
          <span className="mo-block-carousel__card-more">
            {more}
            <Svg name="arrow_forward" size={18} />
          </span>
        )}
      </Card>
    ) : (
      <Card {...parts} actions={item.buttons.length > 0 && <Buttons buttons={item.buttons} />} divider={item.divider} />
    );
  };

  const plainOf = (item: Item, i: number) => {
    const image = item.media === 'image' && item.image;
    const video = item.media === 'video' && item.video;
    const tap =
      !item.href && image && image.src
        ? { 'data-lightbox-image': '', 'data-caption': item.title || undefined }
        : !item.href && video && video.player
          ? { 'data-lightbox-video': video.player, 'data-title': video.title, 'data-aspect': item.aspect }
          : {};
    return (
      <CarouselItem
        href={item.href}
        media={
          image ? (
            <Picture
              item={item}
              cut={false}
              layout={layout}
              rank={rankOf(i)}
              onSize={layout === 'multi-aspect-ratio' && item.aspect === undefined ? widen : undefined}
            />
          ) : (
            video && <Video {...video} titleHidden={Boolean(item.title || item.subhead || item.text || item.href)} />
          )
        }
        icon={item.media === 'icon' && item.icon && <Svg name={item.icon} size={28} iconColor={item.iconColor} />}
        title={item.title}
        subhead={item.subhead}
        text={item.text}
        more={more}
        {...tap}
      />
    );
  };

  return (
    <CarouselFrame
      header={header}
      showAllLabel={header ? say.showAllOf(header) : say.showAll}
      backLabel={siteT.common.back}
      cards={items.some((item) => item.card)}
      className={['mo-block-carousel', colored, useInText()].filter(Boolean).join(' ')}
    >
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
    </CarouselFrame>
  );
}

export function ratioOf(ratio?: string) {
  const [w, h] = ratio ? ratio.split(':').map(Number) : [3, 2];
  return w && h ? w / h : 3 / 2;
}
