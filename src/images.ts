import { useState } from 'react';
import { slugify } from './schema';
import { sourceColorsOf } from '../lib/dynamic-colors';
import { config } from '@site/config';
import type { Env } from './editor/shell/App';
import { type RepoFile, takesUploads, upload } from './editor/data/save/github';
import { FILE_MAX_BYTES, IMAGE_WIDTHS } from '../lib/mediaFile.mjs';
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

const openImage = (file: File) =>
  createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw new Error(t.app.imageNotOpened);
  });

async function encode(bitmap: ImageBitmap, width: number, height: number, type: string): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d')!;
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, width, height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82));
  return blob?.type === type ? blob : null;
}

async function encodeImage(bitmap: ImageBitmap): Promise<{ blob: Blob; width: number; height: number }> {
  const scale = Math.min(1, MAX / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const blob = (await encode(bitmap, width, height, 'image/webp')) ?? (await encode(bitmap, width, height, 'image/jpeg'));
  if (!blob) throw new Error(t.app.imageNotReady);
  return { blob, width, height };
}

export async function prepareImage(file: File): Promise<Upload> {
  const bitmap = await openImage(file);
  const { blob } = await encodeImage(bitmap);
  bitmap.close();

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

const stopTooBig = (file: File) => {
  if (file.size > FILE_MAX_BYTES) throw new Error(t.media.tooBig(FILE_MAX_BYTES / 1024 / 1024));
};

export async function prepareFile(file: File, taken: string[]): Promise<Upload> {
  stopTooBig(file);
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

async function send(name: string, file: Blob, sizes?: Blob[]): Promise<RepoFile[]> {
  const files = await upload(name, file, sizes);
  fresh.set(publicPath(files[0].path), URL.createObjectURL(file));
  return files;
}

export async function uploadImage(file: File): Promise<RepoFile[]> {
  const bitmap = await openImage(file);
  const { blob, width, height } = await encodeImage(bitmap);
  const sizes = [];
  if (blob.type === 'image/webp')
    for (const w of IMAGE_WIDTHS.filter((each) => each < width))
      sizes.push(await encode(bitmap, w, Math.max(1, Math.round((w * height) / width)), 'image/webp'));
  bitmap.close();
  return send(
    file.name,
    blob,
    sizes.filter((size) => size !== null),
  );
}

export async function uploadFile(file: File): Promise<RepoFile[]> {
  stopTooBig(file);
  return send(file.name, file);
}

export function useUploads({ notify, onUploaded }: Pick<Env, 'notify' | 'onUploaded'>) {
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [uploading, setUploading] = useState(false);

  async function uploadPicked(): Promise<{ path: string } | null> {
    const file = await pickImage();
    if (!file) return null;
    const sends = takesUploads();
    notify({ text: t.app.preparingImage });
    setUploading(true);
    try {
      if (sends) {
        const files = await uploadImage(file);
        onUploaded(files);
        notify(null);
        return files[0];
      }
      const prepared = await prepareImage(file);
      setUploads((u) => [...u, prepared]);
      notify(null);
      return prepared;
    } catch (e) {
      const { message } = e as Error;
      notify({ text: sends ? t.media.notUploaded(message) : message, error: true });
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

  return { upload: uploadPicked, addFile, uploading, added, usedIn, markSaved };
}

export type Uploads = ReturnType<typeof useUploads>;

export const creditedIn = (uploads: Upload[]) => uploads.flatMap((u) => (u.credit ? [{ src: publicPath(u.path), credit: u.credit }] : []));
