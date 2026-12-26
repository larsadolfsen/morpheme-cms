import { config } from '@site/editor';
import { settings } from '../../../../site/settings';
import type { RepoFile } from '../../data/save/github';
import { locale } from '../../../i18n';
import { fileKindOf, publicPath } from '../../../images';
import { isUploadPath } from '../../../../lib/storage/pagePaths.mjs';

export const MEDIA = config.folders.media;

export const FILES: string = settings.filesFolder;

export const mediaOf = (files: RepoFile[]) =>
  files
    .filter((f) => f.path.startsWith(`${MEDIA}/`) || (isUploadPath(f.path) && !fileKindOf(f.path)))
    .sort((a, b) => b.path.localeCompare(a.path, locale));

export const filesOf = (files: RepoFile[]) =>
  files
    .filter((f) => ((FILES && f.path.startsWith(`${FILES}/`)) || isUploadPath(f.path)) && fileKindOf(f.path))
    .sort((a, b) => a.path.localeCompare(b.path, locale));

export const filerAddresses = (files: RepoFile[]): string[] => [...mediaOf(files), ...filesOf(files)].map((f) => publicPath(f.path));

export const fileName = (src: string) => src.split('/').pop() ?? '';

export const stemOf = (src: string) => fileName(src).replace(/\.[^.]*$/, '');

export const endingOf = (src: string) => fileName(src).slice(stemOf(src).length);

export const readdress = (text: string, from: string, to: string) =>
  text.replace(new RegExp(`${from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w.-])`, 'g'), to);

export const nameOfSrc = (src: string) => src.split('/').pop()!;
