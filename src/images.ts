import { sourceColorsOf } from '../lib/dynamic-colors';

const fresh = new Map<string, string>();
export const shownAt = (src: string) => fresh.get(src) ?? src;
export const showAs = (src: string, url: string) => fresh.set(src, url);
export const showMoved = (from: string, to: string) => fresh.set(to, shownAt(from));

export type FileKind = 'pdf' | 'video' | 'zip';

const ENDINGS: Record<string, [FileKind, string]> = {
  pdf: ['pdf', 'application/pdf'],
  mp4: ['video', 'video/mp4'],
  m4v: ['video', 'video/mp4'],
  mov: ['video', 'video/quicktime'],
  webm: ['video', 'video/webm'],
  zip: ['zip', 'application/zip'],
};
const endingOf = (name: string) => /\.([^./]+)$/.exec(name)?.[1].toLowerCase() ?? '';

export const fileKindOf = (name: string): FileKind | null => ENDINGS[endingOf(name)]?.[0] ?? null;

export const typeOf = (name: string) => ENDINGS[endingOf(name)]?.[1] ?? '';

export const pickedEnding = (file: File) =>
  ENDINGS[endingOf(file.name)] ? endingOf(file.name) : (Object.keys(ENDINGS).find((e) => ENDINGS[e][1] === file.type) ?? '');

export const pickedKindOf = (file: File): FileKind | null => ENDINGS[pickedEnding(file)]?.[0] ?? null;

export function pickImage(all = false): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = all
      ? ['image/*', ...new Set(Object.values(ENDINGS).map(([, type]) => type)), ...Object.keys(ENDINGS).map((e) => `.${e}`)].join(',')
      : 'image/*';
    input.addEventListener('change', () => resolve(input.files?.[0] ?? null));
    input.addEventListener('cancel', () => resolve(null));
    input.click();
  });
}

export async function colorsInImage(file: Blob): Promise<string[]> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 128 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d')!;
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return sourceColorsOf(context.getImageData(0, 0, canvas.width, canvas.height).data);
}

export const isSvg = (file: Blob) => file.type === 'image/svg+xml' || (file instanceof File && /\.svg$/i.test(file.name));

export const publicPath = (path: string) => path.replace(/^public/, '');
