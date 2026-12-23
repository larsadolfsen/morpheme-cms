import { t } from '../../../i18n';
import { cleanSvg } from '../../../../lib/svg.mjs';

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

export async function openImage(file: Blob): Promise<Image> {
  let svg: string | null = null;
  let blob = file;
  if (file.type === 'image/svg+xml' || (file instanceof File && /\.svg$/i.test(file.name))) {
    svg = cleanSvg(await file.text(), { style: true })?.svg ?? null;
    if (!svg) throw new Error(t.company.brand.svgUnreadable);
    const root = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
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
  const image = new Image();
  image.src = URL.createObjectURL(blob);
  await image.decode().catch(() => {
    throw new Error(t.company.brand.cannotOpen);
  });
  return { image, svg };
}

function draw({ image }: Image, px: number, share: number, bg?: string, tint?: string): HTMLCanvasElement {
  const scale = (px * share) / Math.max(image.naturalWidth, image.naturalHeight);
  const [w, h] = [image.naturalWidth * scale, image.naturalHeight * scale];
  const square = document.createElement('canvas');
  square.width = square.height = px;
  const ctx = square.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, (px - w) / 2, (px - h) / 2, w, h);
  if (tint) {
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, px, px);
  }
  if (!bg) return square;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = px;
  const out = canvas.getContext('2d')!;
  out.fillStyle = bg;
  out.fillRect(0, 0, px, px);
  out.drawImage(square, 0, 0);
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

export function solid({ image }: Image): boolean {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 32;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0, 32, 32);
  return [
    [0, 0],
    [31, 0],
    [0, 31],
    [31, 31],
  ].every(([x, y]) => ctx.getImageData(x, y, 1, 1).data[3] > 250);
}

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

export async function iconFiles(
  image: Image,
  fromLogo: boolean,
  { bg: BG, accent }: { bg: string; accent: string },
): Promise<{ files: Record<string, string | Uint8Array>; preview: string }> {
  const tint = fromLogo ? accent : undefined;
  const files: Record<string, string | Uint8Array> = {};
  files[FAVICON] =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${BG}"/>` +
    `<svg x="8" y="8" width="48" height="48" viewBox="0 0 256 256"><image href="${dataUrl(draw(image, 256, 1, undefined, tint))}" width="256" height="256"/></svg></svg>\n`;
  files[FAVICON_ICO] = ico(await png(draw(image, 32, 0.75, BG, tint)), 32);
  for (const [path, px, share] of APP_ICONS) files[path] = await png(draw(image, px, share, BG, tint));
  const preview = URL.createObjectURL(new Blob([files[APP_ICONS[0][0]] as BlobPart], { type: 'image/png' }));
  return { files, preview };
}
