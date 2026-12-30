import { cropStyle, decorativeOf, splitPicture } from '@morphemecms/cms/lib/crop.mjs';
import { frameOf } from '@morphemecms/cms/lib/imageLoading.mjs';
import { encodingFormatOf } from '@morphemecms/cms/lib/mediaFile.mjs';
import { imagesRead } from '@morphemecms/cms/lib/requestOnce.mjs';
import { recordsIn } from '@morphemecms/cms/src/fileRecords.mjs';
import { libraryAltOf, resolveAlt } from '@morphemecms/cms/src/imageAlt.mjs';
import { readImageData } from './imageData.mjs';
import { config } from './siteConfig.mjs';

const ELEMENT = 'el\u0065ment';
let data;
const imageData = () => (data ??= readImageData(config.fileRecords));
const load = () => imageData().manifest;

let records;
const libraryRecords = () => (records ??= recordsIn(imageData().files, imageData().folder));

export const libraryAlt = (src) => {
  const record = imagesRead().get(src?.split('#')[0]);
  return record ? { alt: record.description, decorative: record.decorative } : libraryAltOf(libraryRecords(), src);
};

export function altFor(src, use = {}) {
  const { alt, decorative } = resolveAlt(use, libraryAlt(src));
  return { alt, decorative };
}

const uploaded = (src) => {
  const record = imagesRead().get(src);
  return record && { ...record, variants: (record.encoding ?? []).map(({ contentUrl, width }) => ({ src: contentUrl, w: width })) };
};

export function responsive(src) {
  const info = load()[src] ?? uploaded(src);
  if (!info) return {};
  const srcset = [...info.variants.map((v) => `${v.src} ${v.w}w`), `${src} ${info.width}w`].join(', ');
  return { srcset, width: info.width, height: info.height };
}

export function imageFor(src, { alt, decorative } = {}) {
  const marked = decorativeOf(src);
  return { src, ...responsive(src), alt: altFor(marked.address, { alt, decorative: decorative || marked.decorative }).alt };
}

const scaled = (sizes, scale) =>
  scale === 1
    ? sizes
    : sizes
        .split(',')
        .map((part) =>
          part.trim().replace(/^(\(.*\)\s+)?(.+)$/, (_, when = '', size) => `${when}calc(${size} * ${Math.round(scale * 1000) / 1000})`),
        )
        .join(', ');

export function rehypeResponsiveImages({ sizes, eagerFirst = true }) {
  return (tree, file) => {
    const featured = file?.data?.astro?.frontmatter?.image;
    const sources = [];
    const collect = (node) => {
      if (node.type === ELEMENT && node.tagName === 'img' && typeof node.properties?.src === 'string') sources.push(node.properties.src);
      node.children?.forEach(collect);
    };
    collect(tree);
    let first = eagerFirst && !(featured && !sources.some((src) => samePicture(src, featured)));
    const visit = (node, parent, index) => {
      if (node.type === ELEMENT && node.tagName === 'img' && typeof node.properties?.src === 'string') {
        const { src, format, crop, decorative } = splitPicture(node.properties.src);
        const cut = format ? cropStyle(format, crop) : null;
        node.properties.src = src;
        const text = altFor(src, { alt: typeof node.properties.alt === 'string' ? node.properties.alt : '', decorative });
        if (text.alt || text.decorative) node.properties.alt = text.alt;
        if (text.decorative) delete node.properties.title;
        const { srcset, width, height } = responsive(src);
        if (srcset) {
          node.properties.srcset = srcset;
          node.properties.sizes = scaled(sizes, cut?.scale ?? 1);
          node.properties.width = width;
          node.properties.height = height;
        }
        if (first) {
          node.properties.loading = 'eager';
          node.properties.fetchpriority = 'high';
          node.properties.id = 'mo-hero';
          first = false;
        } else node.properties.loading ??= 'lazy';
        node.properties.decoding ??= 'async';
        node.properties.style = cut?.img || node.properties.style;
        const frame = cut?.box ? frameOf({ className: 'mo-site-picture__crop', sized: false }) : frameOf({ width, height });
        if (frame && parent)
          parent.children[index] = {
            type: ELEMENT,
            tagName: 'span',
            properties: {
              className: frame.className.split(' '),
              style: cut?.box ?? (frame.aspectRatio ? `aspect-ratio: ${frame.aspectRatio}` : undefined),
            },
            children: [node],
          };
      }
      node.children?.forEach((child, i) => visit(child, node, i));
    };
    visit(tree);
  };
}

const imageName = (src) =>
  src
    .split('#')[0]
    .split('/')
    .pop()
    .replace(/\.\w+$/, '')
    .replace(/^cropped-/, '')
    .replace(/([-_](edited|scaled|e\d{9,}|\d))+$/g, '')
    .replace(/([-_](edited|scaled|e\d{9,}|\d))+$/g, '');
const sameAs = config.samePictures;

export function samePicture(a, b) {
  const [x, y] = [a, b].map((s) => sameAs[imageName(s)] ?? imageName(s));
  return x === y;
}

const IMAGE = /!\[[^\]]*\]\(([^)\s]+)\)/g;

const imagesIn = (body) => [...body.replace(/^<div data-block=.*$/gm, '').matchAll(IMAGE)].map((m) => m[1]);

export function heroImage(image, body = '') {
  if (!image) return undefined;
  return imagesIn(body).some((src) => samePicture(src, image)) ? undefined : image;
}

export const firstImage = (body = '') => imagesIn(body)[0];

const PHOTO = /\/images\/uploads\/[^\s"'()\\#&;]+\.(?:webp|jpe?g|png|avif)/gi;
const SMALL = 300;

export function picturesOf(body = '') {
  const text = body.replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  const found = [...new Set(text.match(PHOTO) ?? [])];
  return found.filter((src) => {
    const { width, height } = load()[src] ?? {};
    return !(width && height && Math.max(width, height) < SMALL);
  });
}

export function firstPicture(body = '') {
  const m = body.replace(/^<div data-block=.*$/gm, '').match(/!\[([^\]]*)\]\(([^)\s]+)\)/);
  if (!m) return undefined;
  const { src, decorative } = splitPicture(m[2]);
  return { src, alt: (!decorative && m[1]) || undefined };
}

export function shareImage(address) {
  const { src } = splitPicture(address);
  const share = load()[src]?.share;
  if (share) return { src: share, width: 1200, height: 630, type: 'image/jpeg' };
  const { width, height } = imagesRead().get(src) ?? {};
  return width ? { src, width, height, type: encodingFormatOf(src.split('.').pop()) } : { src };
}
