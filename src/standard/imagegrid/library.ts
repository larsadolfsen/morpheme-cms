import { publicPath } from '../../images';
import type { RepoFile } from '../../github';
import type { StoredRecord } from '../../fileRecords.mjs';
import type { ImageItem } from './view';

export function libraryItems(media: RepoFile[], records: StoredRecord[]): ImageItem[] {
  const bySrc = new Map(records.map((stored) => [stored.record.src, stored.record]));
  return media.map((file) => {
    const src = publicPath(file.path);
    const record = bySrc.get(src);
    return {
      src,
      tags: record?.categories ?? [],
      ...(record?.alt ? { alt: record.alt } : {}),
      ...(record?.decorative ? { decorative: true } : {}),
      ...(record?.caption ? { caption: record.caption } : {}),
      ...(record?.credit ? { credit: record.credit.name } : {}),
    };
  });
}
