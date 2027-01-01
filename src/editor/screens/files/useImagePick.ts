import { config } from '@site/config';
import { isUploadPath } from '../../../../lib/storage/pagePaths.mjs';
import { creditChanges, recordsIn } from '../../../fileRecords.mjs';
import { siteT, t } from '../../../i18n';
import { creditedIn, useUploads } from '../../data/files/uploads';
import { kindAndName } from '../../data/save/deploy';
import { takesUploads } from '../../data/save/github';
import type { Env } from '../../shell/App';
import { useMediaPicker } from './useMediaPicker';

/** The image picker of a screen that saves documents. `keepPicked` puts the new images a document shows in the site's files, before
 * the document itself is saved. */
export function useImagePick(env: Env) {
  const images = useUploads(env);
  const media = takesUploads() ? env.media : env.media.filter(({ path }) => !isUploadPath(path));
  const [pickImage, picker, pickImages] = useMediaPicker(media, images, env.files);
  const keepPicked = async (document: object) => {
    const used = images.usedIn(JSON.stringify(document));
    if (!used.length) return;
    const names = used.map(({ path }) => path.split('/').pop()).join(', ');
    const records = creditChanges([], recordsIn(env.files, config.fileRecords), config.fileRecords, creditedIn(used));
    const oids = await env.commit(
      siteT.media.commit.add(siteT.media.kinds.image.word, names),
      [...used.map(({ path, bytes }) => ({ path, content: bytes, oid: null })), ...records],
      t.app.changes.added(kindAndName(t.media.kinds.image.word, names)),
    );
    for (const { path, content } of records) if (typeof content === 'string') env.onSaved({ path, oid: oids[path], text: content });
    images.markSaved(used);
  };
  return { pickImage, pickImages, picker, keepPicked };
}
