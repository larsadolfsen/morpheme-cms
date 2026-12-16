const CARD_LAYOUTS = ['uncontained', 'multi-aspect-ratio'];
const LAYOUTS = ['multi-browse', 'uncontained', 'multi-aspect-ratio', 'hero', 'hero-center', 'full-screen'];
const MEDIA = ['none', 'icon', 'image', 'video'];

const object = (v) => v && typeof v === 'object' && !Array.isArray(v);

function itemOf(c, media, card) {
  if (!object(c)) return c;
  const { media: own, icon, iconColor, image, alt, aspect, video, ...rest } = c;
  const kind = MEDIA.includes(own) ? own : media;
  return {
    ...(kind === 'image' ? {} : { media: kind }),
    ...(card ? { card: true } : {}),
    ...(kind === 'icon' && icon ? { icon } : {}),
    ...(kind === 'icon' && iconColor ? { iconColor } : {}),
    ...(kind === 'image' && image ? { image } : {}),
    ...(kind === 'image' && alt ? { alt } : {}),
    ...(kind === 'image' && aspect ? { aspect } : {}),
    ...(kind === 'video' && video ? { video } : {}),
    ...rest,
  };
}

/** A block as `{ type, props }` (what FORMER gives): a Cards block that is a carousel as a Carousel block, any other Cards block without the settings of a carousel, any
 * other block as it is.
 * @param {{ type: string, props: Record<string, any> }} block
 * @returns {{ type: string, props: Record<string, any> }} */
export function carouselOf(block) {
  if (block.type !== 'cards') return block;
  const { phone, layout, header, media: blockMedia, items, ...rest } = block.props;
  if (phone !== 'carousel') {
    if (phone === undefined && layout === undefined && header === undefined) return block;
    return {
      type: 'cards',
      props: { ...rest, ...(blockMedia === undefined ? {} : { media: blockMedia }), ...(items === undefined ? {} : { items }) },
    };
  }
  const now = layout === '' || layout === undefined ? 'uncontained' : LAYOUTS.includes(layout) ? layout : 'uncontained';
  const card = CARD_LAYOUTS.includes(now);
  const layoutProps =
    now === 'multi-aspect-ratio'
      ? { layout: 'uncontained', multiAspectRatio: true }
      : now === 'hero-center'
        ? { layout: 'hero', centerAligned: true }
        : { layout: now };
  const media = MEDIA.includes(blockMedia) ? blockMedia : 'icon';
  return {
    type: 'carousel',
    props: {
      ...layoutProps,
      ...(typeof header === 'string' && header.trim() ? { header } : {}),
      ...rest,
      ...(Array.isArray(items) ? { items: items.map((c) => itemOf(c, media, card)) } : {}),
    },
  };
}
