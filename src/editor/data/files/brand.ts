import { t } from '../../../i18n';
import { isSvg } from '../../../images';
import { cleanGif } from '../../../../lib/cleanCopy/gif.mjs';
import { cleanJpeg } from '../../../../lib/cleanCopy/jpeg.mjs';
import { cleanWebp } from '../../../../lib/cleanCopy/webp.mjs';
import { encodingFormatOf, mediaFile } from '../../../../lib/mediaFile.mjs';
import { cleanSvg } from '../../../../lib/svg.mjs';
import { base64 } from '../save/github';

export const LOGO = 'public/logo.svg';
export const FAVICON = 'public/favicon.svg';
const FAVICON_ICO = 'public/favicon.ico';
const APP_ICONS: [string, number, number][] = [
  ['public/editor/icon-192.png', 192, 0.7],
  ['public/editor/icon-512.png', 512, 0.7],
  ['public/editor/icon-maskable-512.png', 512, 0.5],
  ['public/editor/apple-touch-icon.png', 180, 0.66],
  ['public/apple-touch-icon.png', 180, 0.66],
];
export const BRAND_FILES = [LOGO, FAVICON, FAVICON_ICO, ...APP_ICONS.map(([path]) => path)];

export type Image = { image: HTMLImageElement; svg: string | null };

const CLEANERS: Record<string, (bytes: Uint8Array) => Uint8Array> = { jpg: cleanJpeg, webp: cleanWebp, gif: cleanGif };

async function decoded(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

async function cleanImage(href: string): Promise<string> {
  const bytes = Uint8Array.from(atob(href.slice(href.indexOf(',') + 1)), (letter) => letter.charCodeAt(0));
  const extension = mediaFile(bytes)?.extension ?? '';
  if (extension in CLEANERS) return `data:${encodingFormatOf(extension)};base64,${base64(CLEANERS[extension](bytes))}`;
  const image = await decoded(href);
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [image.naturalWidth, image.naturalHeight];
  canvas.getContext('2d')!.drawImage(image, 0, 0);
  const png = dataUrl(canvas);
  if (png === 'data:,') throw new Error('The image is too large to draw');
  return png;
}

export async function openImage(file: Blob): Promise<Image> {
  const cannotOpen = () => {
    throw new Error(t.company.brand.cannotOpen);
  };
  let svg: string | null = null;
  let blob = file;
  if (isSvg(file)) {
    svg = cleanSvg(await file.text(), { style: true })?.svg ?? null;
    if (!svg) throw new Error(t.company.brand.svgUnreadable);
    const root = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
    for (const element of root.querySelectorAll('image[href^="data:" i]'))
      element.setAttribute('href', await cleanImage(element.getAttribute('href')!).catch(cannotOpen));
    svg = `${new XMLSerializer().serializeToString(root)}\n`;
    const box = root
      .getAttribute('viewBox')
      ?.split(/[\s,]+/)
      .map(Number);
    if (box?.length === 4 && !root.getAttribute('width')) {
      const scale = 512 / Math.max(box[2], box[3]);
      root.setAttribute('width', String(box[2] * scale));
      root.setAttribute('height', String(box[3] * scale));
    }
    blob = new Blob([new XMLSerializer().serializeToString(root)], { type: 'image/svg+xml' });
  }
  return { image: await decoded(URL.createObjectURL(blob)).catch(cannotOpen), svg };
}

function draw({ image }: Image, px: number, share: number, bg?: string): HTMLCanvasElement {
  const scale = (px * share) / Math.max(image.naturalWidth, image.naturalHeight);
  const [w, h] = [image.naturalWidth * scale, image.naturalHeight * scale];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = px;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  if (bg) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, px, px);
  }
  ctx.drawImage(image, (px - w) / 2, (px - h) / 2, w, h);
  return canvas;
}

const png = (canvas: HTMLCanvasElement) =>
  new Promise<Uint8Array>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? b.arrayBuffer().then((a) => resolve(new Uint8Array(a))) : reject(new Error(t.company.brand.notReady))),
      'image/png',
    ),
  );

function ico(image: Uint8Array, px: number): Uint8Array {
  const file = new Uint8Array(22 + image.length);
  const head = new DataView(file.buffer);
  head.setUint16(2, 1, true);
  head.setUint16(4, 1, true);
  file[6] = file[7] = px;
  head.setUint16(10, 1, true);
  head.setUint16(12, 32, true);
  head.setUint32(14, image.length, true);
  head.setUint32(18, 22, true);
  file.set(image, 22);
  return file;
}

const dataUrl = (canvas: HTMLCanvasElement) => canvas.toDataURL('image/png');

export function logoFile(image: Image): string {
  if (image.svg) return image.svg;
  const { naturalWidth: w, naturalHeight: h } = image.image;
  const scale = Math.min(1, 600 / Math.max(w, h));
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [Math.round(w * scale), Math.round(h * scale)];
  canvas.getContext('2d')!.drawImage(image.image, 0, 0, canvas.width, canvas.height);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${canvas.width} ${canvas.height}">` +
    `<image href="${dataUrl(canvas)}" width="${canvas.width}" height="${canvas.height}"/></svg>\n`
  );
}

export async function iconFiles(image: Image, bg: string): Promise<{ files: Record<string, string | Uint8Array>; preview: string }> {
  const files: Record<string, string | Uint8Array> = {};
  files[FAVICON] =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${bg}"/>` +
    `<svg x="8" y="8" width="48" height="48" viewBox="0 0 256 256"><image href="${dataUrl(draw(image, 256, 1))}" width="256" height="256"/></svg></svg>\n`;
  files[FAVICON_ICO] = ico(await png(draw(image, 32, 0.75, bg)), 32);
  for (const [path, px, share] of APP_ICONS) files[path] = await png(draw(image, px, share, bg));
  const preview = URL.createObjectURL(new Blob([files[APP_ICONS[0][0]] as BlobPart], { type: 'image/png' }));
  return { files, preview };
}
