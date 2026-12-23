import { bundledNotes, editionOf, minorOf } from '../../../../lib/releaseNotes.mjs';
import { version } from '../../../../package.json';
import changelog from '../../../../CHANGELOG.md?raw';
import type { ReleasedNotes, ReleaseNote } from '../../../../lib/releaseNotes.mjs';

const files = import.meta.glob<ReleasedNotes>('../../../../release-notes/i18n/*/*.json', { eager: true, import: 'default' });
const pending = import.meta.glob<ReleaseNote>('../../../../release-notes/i18n/*/pending/*.json', { eager: true, import: 'default' });
const images = import.meta.glob<string>('../../../../release-notes/i18n/*/*/*.webp', { eager: true, query: '?url', import: 'default' });

const editions = import.meta.glob<{ name?: string; place?: Record<string, string>; photo?: { by?: string } }>(
  '../../../../release-notes/editions/*.json',
  {
    eager: true,
    import: 'default',
  },
);
const editionImages = import.meta.glob<string>('../../../../release-notes/editions/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
});

export const runningEdition = editionOf(editions, editionImages, version);

export const runningNotes = bundledNotes(files, images, version, pending, changelog).map((entry) => ({
  ...entry,
  edition: editionOf(editions, editionImages, entry.version),
}));

export const editionPhotos: Record<string, string> = Object.fromEntries(
  Object.entries(editionImages).map(([path, url]) => [
    path
      .split('/')
      .pop()!
      .replace(/\.webp$/, ''),
    url,
  ]),
);

export const runningLine = minorOf(version);
