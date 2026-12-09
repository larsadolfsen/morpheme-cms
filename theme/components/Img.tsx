// An image with the sizes the site made of it (imageOf, packages/editor/site/images.mjs), so the browser downloads one that fits
// the screen; in the editor the image itself. `sizes` is the width it is shown in; an image fetched first
// (`fetchPriority` 'high') is not lazy. `hero` marks the image of a card whose link opens a page: when that page shows the same image first, the image moves into
// the page and back (`data-mo-hero`, theme/ui/transitions.ts).
import { previewStyle, type Image } from '@morphemecms/cms/src/standard/view';
import { frameOf } from '@morphemecms/cms/lib/imageLoading.mjs';

export default function Img({
  image,
  alt,
  sizes,
  className,
  fetchPriority,
  hero,
}: {
  image: Image;
  alt: string;
  sizes: string;
  className?: string;
  fetchPriority?: 'high' | 'low' | 'auto';
  hero?: boolean;
}) {
  const frame = frameOf({ className, width: image.width, height: image.height, sized: !className });
  const img = (
    <img
      src={image.src}
      srcSet={image.srcset}
      sizes={image.srcset ? sizes : undefined}
      width={image.width}
      height={image.height}
      alt={alt}
      loading={fetchPriority === 'high' ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={fetchPriority}
      className={frame ? undefined : className}
      data-mo-hero={hero ? '' : undefined}
      style={previewStyle(image.placeholder)}
    />
  );
  // The frame takes the image's class and its size (lib/imageLoading.mjs); a part with a class of its own is sized by its rules, an image of no known size has none.
  return frame ? (
    <span className={frame.className} style={{ aspectRatio: frame.aspectRatio }}>
      {img}
    </span>
  ) : (
    img
  );
}
