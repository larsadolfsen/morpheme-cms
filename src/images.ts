import { useState } from 'react';
import { slugify } from './schema';
import { sourceColorsOf } from '../lib/dynamic-colors';
import { config } from '@site/config';
import type { Status } from './FormFrame';
import type { FileCredit } from './fileTags.mjs';
import { t } from './i18n';
import { settings } from '../site/settings';

const MAX = 2000;

export type Upload = { url: string; path: string; bytes: Uint8Array; saved: boolean; credit?: FileCredit };

const fresh = new Map<string, string>();
export const shownAt = (src: string) => fresh.get(src) ?? src;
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

const pickedEnding = (file: File) =>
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

export async function prepareImage(file: File): Promise<Upload> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw new Error(t.app.imageNotOpened);
  });
  const scale = Math.min(1, MAX / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const encode = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82));
  let blob = await encode('image/webp');
  if (blob?.type !== 'image/webp') blob = await encode('image/jpeg');
  if (!blob) throw new Error(t.app.imageNotReady);

  const now = new Date();
  const folder = `${config.folders.media}/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}`;
  const name = `${slugify(file.name.replace(/\.[^.]*$/, '')) || 'image'}-${Math.random().toString(36).slice(2, 6)}`;
  const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
  const upload = {
    url: URL.createObjectURL(blob),
    path: `${folder}/${name}.${ext}`,
    bytes: new Uint8Array(await blob.arrayBuffer()),
    saved: false,
  };
  fresh.set(publicPath(upload.path), upload.url);
  return upload;
}

export const FILE_MAX_MB = 10;

export async function prepareFile(file: File, taken: string[]): Promise<Upload> {
  if (file.size > FILE_MAX_MB * 1024 * 1024) throw new Error(t.media.tooBig(FILE_MAX_MB));
  const folder = settings.filesFolder;
  const stem = slugify(file.name.replace(/\.[^.]*$/, '')) || 'file';
  const ending = pickedEnding(file);
  let path = `${folder}/${stem}.${ending}`;
  for (let n = 2; taken.includes(path); n++) path = `${folder}/${stem}-${n}.${ending}`;
  const upload = { url: URL.createObjectURL(file), path, bytes: new Uint8Array(await file.arrayBuffer()), saved: false };
  fresh.set(publicPath(upload.path), upload.url);
  return upload;
}

export const publicPath = (path: string) => path.replace(/^public/, '');

export function useUploads(notify: (status: Status) => void) {
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [uploading, setUploading] = useState(false);

  async function upload(): Promise<Upload | null> {
    const file = await pickImage();
    if (!file) return null;
    notify({ text: t.app.preparingImage });
    setUploading(true);
    try {
      const prepared = await prepareImage(file);
      setUploads((u) => [...u, prepared]);
      notify(null);
      return prepared;
    } catch (e) {
      notify({ text: (e as Error).message, error: true });
      return null;
    } finally {
      setUploading(false);
    }
  }

  async function addFile(file: File, credit: FileCredit): Promise<Upload> {
    setUploading(true);
    try {
      const prepared = { ...(await prepareImage(file)), credit };
      setUploads((u) => [...u, prepared]);
      return prepared;
    } finally {
      setUploading(false);
    }
  }

  const added = uploads.filter((u) => !u.saved).reverse();
  const usedIn = (text: string) => uploads.filter((u) => !u.saved && text.includes(publicPath(u.path)));
  const markSaved = (images: Upload[]) => setUploads((all) => all.map((u) => (images.includes(u) ? { ...u, saved: true } : u)));

  return { upload, addFile, uploading, added, usedIn, markSaved };
}

export type Uploads = ReturnType<typeof useUploads>;

export const creditedIn = (uploads: Upload[]) => uploads.flatMap((u) => (u.credit ? [{ src: publicPath(u.path), credit: u.credit }] : []));
