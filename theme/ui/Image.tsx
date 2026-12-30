import type { SyntheticEvent } from 'react';
import { frameOf } from '@morphemecms/cms/lib/imageLoading.mjs';
import type { Image as ImageFile } from '@morphemecms/cms/src/standard/view';

type ImageEvent = (event: SyntheticEvent<HTMLImageElement>) => void;

export type ImageProps = {
  image: ImageFile & { crop?: number[] };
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
  const img = (
    <img
      id={id}
      src={src}
      srcSet={srcset}
      sizes={srcset ? sizes : undefined}
      width={width}
      height={height}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      style={crop && cropStyle(crop)}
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
        objectFit: ratio ? 'cover' : undefined,
        blockSize: crop && !className ? '100%' : undefined,
      }}
    >
      {img}
    </span>
  );
}
