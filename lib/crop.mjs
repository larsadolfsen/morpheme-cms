export const FORMATS = ['1:1', '4:5', '3:4', '2:3', '3:2', '4:3', '16:9'];

const FORMAT = /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/;

export function ratioOf(format) {
  const m = String(format ?? '').match(FORMAT);
  return m && +m[1] > 0 && +m[2] > 0 ? +m[1] / +m[2] : 0;
}

const DECORATIVE = 'decorative';

export function decorativeOf(address) {
  const text = String(address);
  const at = text.indexOf('#');
  const params = at < 0 ? [] : text.slice(at + 1).split('&');
  const rest = params.filter((p) => p !== DECORATIVE);
  if (rest.length === params.length) return { address: text, decorative: false };
  return { address: text.slice(0, at) + (rest.length ? `#${rest.join('&')}` : ''), decorative: true };
}

export function decorated(address, decorative) {
  const plain = decorativeOf(address).address;
  return decorative ? `${plain}${plain.includes('#') ? '&' : '#'}${DECORATIVE}` : plain;
}

export function splitPicture(address) {
  const { address: own, decorative } = decorativeOf(address);
  const [src, fragment = ''] = own.split('#');
  const params = new URLSearchParams(fragment);
  const format = params.get('format');
  if (!ratioOf(format)) return { src: own, format: '', crop: null, decorative };
  const crop = (params.get('crop') ?? '').split(',').map(Number);
  const fits = crop.length === 4 && crop.every((n) => Number.isFinite(n) && n >= 0 && n <= 100) && crop[2] > 0 && crop[3] > 0;
  return { src, format, crop: fits ? crop : null, decorative };
}

const round = (n) => Math.round(n * 10) / 10;

export function joinPicture(src, format, crop, decorative = false) {
  if (!ratioOf(format)) return decorated(src, decorative);
  return decorated(`${src}#format=${format}${crop ? `&crop=${crop.map(round).join(',')}` : ''}`, decorative);
}

export function middleCrop(aspect, format) {
  const ratio = ratioOf(format);
  if (!ratio || !aspect) return null;
  const [w, h] = aspect > ratio ? [(ratio / aspect) * 100, 100] : [100, (aspect / ratio) * 100];
  return [(100 - w) / 2, (100 - h) / 2, w, h];
}

export function cropStyle(format, crop) {
  const [a, b] = format.split(':');
  const aspect = `aspect-ratio: ${a} / ${b}`;
  if (!crop) return { box: null, img: `${aspect}; object-fit: cover`, scale: 1 };
  const [x, y, w] = crop;
  return {
    box: aspect,
    img: `width: ${Math.round((100 / w) * 100 * 100) / 100}%; transform: translate(${-round(x)}%, ${-round(y)}%)`,
    scale: 100 / w,
  };
}

export const DEFAULT_RATIO = '3:2';

export const ASPECTS = ['9:16', '2:3', '3:4', '4:5', '1:1', '4:3', '3:2', '16:9'];

export const DEFAULT_ASPECT = '1:1';
export const aspectProp = (aspect, fallback = DEFAULT_ASPECT) => (ASPECTS.includes(aspect) ? aspect : fallback);

export const VIDEO_ASPECT = '16:9';

export const ratioProp = (props) => (ratioOf(props.ratio) ? String(props.ratio) : DEFAULT_RATIO);

export function cutOf(address, ratio) {
  const { src, format, crop } = splitPicture(address);
  return { src, ...(crop && format === ratio ? { crop } : {}) };
}

/** @typedef {[left: number, top: number, width: number, height: number]} Crop the part of an image that shows, each 0 to 1 of the image */

/** @type {Crop} */
const WHOLE = [0, 0, 1, 1];
const within = (value, size) => Math.min(Math.max(value, 0), 1 - size);

/** An image use's `crop`, or nothing when it isn't a part of an image. @param {any} value @returns {Crop | undefined} */
export const cropOf = (value) =>
  Array.isArray(value) &&
  value.length === 4 &&
  value.every((n) => typeof n === 'number' && n >= 0 && n <= 1) &&
  value[2] > 0 &&
  value[3] > 0 &&
  value[0] + value[2] < 1.001 &&
  value[1] + value[3] < 1.001
    ? /** @type {Crop} */ (value)
    : undefined;

/** `crop` moved by a part of the image, and made `width` wide around its middle, inside the image.
 * @param {Crop} crop @param {number} right @param {number} down @param {number} [width] @returns {Crop} */
export function movedCrop([left, top, w, h], right, down, width = w) {
  const height = (h * width) / w;
  const moved = [within(left + right + (w - width) / 2, width), within(top + down + (h - height) / 2, height), width, height];
  return /** @type {Crop} */ (moved.map((n) => Math.round(n * 10000) / 10000));
}

/** The part of an image that shows in a shape: as small as holds `crop`, or as large as the image allows.
 * @param {number} ratio the shape's width divided by its height @param {number} aspect the image's @param {Crop} [crop] @returns {Crop} */
export function cropIn(ratio, aspect, crop = WHOLE) {
  const [left, top, w, h] = crop;
  const width = Math.min(1, ratio / aspect, Math.max(w, (h * ratio) / aspect));
  const height = (width * aspect) / ratio;
  return movedCrop([left + (w - width) / 2, top + (h - height) / 2, width, height], 0, 0);
}

/** The style of an image that shows what `cropIn` gives for its frame, whatever shape the frame has. The frame is a size container.
 * @param {Crop} crop @param {number} aspect the image's width divided by its height */
export const cropFill = ([left, top, w, h], aspect) => ({
  width: `max(100cqw, ${aspect * 100}cqh, min(${100 / w}cqw, ${(aspect * 100) / h}cqh))`,
  height: 'auto',
  maxWidth: 'none',
  aspectRatio: `${aspect}`,
  transformOrigin: '50cqw 50cqh',
  transform: `translate(clamp(100cqw - 100%, 50cqw - ${(left + w / 2) * 100}%, 0px), clamp(100cqh - 100%, 50cqh - ${(top + h / 2) * 100}%, 0px))`,
});
