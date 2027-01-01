import type { SyntheticEvent } from 'react';
import { cropFill, type Crop } from '@morphemecms/cms/lib/crop.mjs';
import { frameOf } from '@morphemecms/cms/lib/imageLoading.mjs';
import type { Image as ImageFile } from '@morphemecms/cms/src/standard/view';

type ImageEvent = (event: SyntheticEvent<HTMLImageElement>) => void;

export type ImageProps = {
  image: ImageFile & { crop?: number[] };
  /** The part that shows, as the image's use holds it. */
  crop?: Crop;
  alt?: string;
  sizes?: string;
  ratio?: string;
  id?: string;
  className?: string;
  hero?: boolean;
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'low' | 'auto';
  onLoad?: ImageEvent;
  onError?: ImageEvent;
};

const cropStyle = ([x, y, w]: number[]) => ({
  width: `${Math.round((100 / w) * 100 * 100) / 100}%`,
  height: 'auto',
  maxWidth: 'none',
  objectFit: 'fill' as const,
  transform: `translate(${-Math.round(x * 10) / 10}%, ${-Math.round(y * 10) / 10}%)`,
});

export default function Image({
  image,
  crop: part,
  alt = image.alt ?? '',
  sizes,
  ratio,
  id,
  className,
  hero,
  fetchPriority,
  loading = fetchPriority === 'high' ? 'eager' : 'lazy',
  onLoad,
  onError,
}: ImageProps) {
  const { src, srcset, width, height, crop } = image;
  const frame = frameOf({ className, width, height, aspect: ratio, sized: Boolean(ratio) || (!className && !crop) });
  const aspect = Number(width) / Number(height);
  const fills = part && frame && aspect > 0;
  const img = (
    <img
      id={id}
      src={src}
      srcSet={fills ? srcset?.replace(/(\d+)w(?=,|$)/g, (_, pixels) => `${Math.round(pixels * part[2])}w`) : srcset}
      sizes={srcset ? sizes : undefined}
      width={width}
      height={height}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      style={fills ? cropFill(part, aspect) : crop && cropStyle(crop)}
      data-crop={part && frame && !fills ? `${part}` : undefined}
      data-mo-hero={hero ? '' : undefined}
      onLoad={onLoad}
      onError={onError}
    />
  );
  if (!frame) return img;
  return (
    <span
      className={frame.className}
      style={{
        aspectRatio: frame.aspectRatio,
        containerType: fills ? 'size' : undefined,
        objectFit: ratio ? 'cover' : undefined,
        blockSize: crop && !className ? '100%' : undefined,
      }}
    >
      {img}
    </span>
  );
}
