import { type RefObject, useState } from 'react';
import { config } from '@site/config';
import { FILE_MAX_BYTES, IMAGE_WIDTHS } from '../../../../lib/mediaFile.mjs';
import { settings } from '../../../../site/settings';
import type { FileCredit } from '../../../fileTags.mjs';
import { t } from '../../../i18n';
import { isSvg, pickedEnding, pickImage, publicPath, showAs } from '../../../images';
import { slugify } from '../../../schema';
import type { Env } from '../../shell/App';
import { type RepoFile, takesUploads, upload } from '../save/github';

const MAX = 2000;

export type Upload = { url: string; path: string; bytes: Uint8Array; saved: boolean; credit?: FileCredit };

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
  showAs(publicPath(upload.path), upload.url);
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
  showAs(publicPath(upload.path), upload.url);
  return upload;
}

async function send(name: string, file: Blob, sizes?: Blob[]): Promise<RepoFile[]> {
  const files = await upload(name, file, sizes);
  showAs(publicPath(files[0].path), URL.createObjectURL(file));
  return files;
}

export async function uploadImage(file: File): Promise<RepoFile[]> {
  const bitmap = await openImage(file);
  const { blob, width, height } = await encodeImage(bitmap);
  const sizes = [];
  for (const w of IMAGE_WIDTHS.filter((each) => each < width))
    sizes.push(await encode(bitmap, w, Math.max(1, Math.round((w * height) / width)), blob.type));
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

export type Original = { src: string; file: File };

export function useUploads(
  { notify, onUploaded }: Pick<Env, 'notify' | 'onUploaded'>,
  { inGit = false, original }: { inGit?: boolean; original?: RefObject<Original | null> } = {},
) {
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [uploading, setUploading] = useState(false);

  async function uploadPicked(): Promise<{ path: string } | null> {
    const file = await pickImage();
    if (!file) return null;
    const keep = <T extends { path: string }>(image: T) => {
      if (original) original.current = { src: publicPath(image.path), file };
      return image;
    };
    if (original && isSvg(file)) return keep({ path: URL.createObjectURL(file) });
    const sends = !inGit && takesUploads();
    notify({ text: t.app.preparingImage });
    setUploading(true);
    try {
      if (sends) {
        const files = await uploadImage(file);
        onUploaded(files);
        notify(null);
        return keep(files[0]);
      }
      const prepared = await prepareImage(file);
      setUploads((u) => [...u, prepared]);
      notify(null);
      return keep(prepared);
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
